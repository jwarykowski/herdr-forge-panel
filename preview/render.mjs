// Renders preview/card.html to preview.png at an exact 1200x760 viewport, 2x.
// `--screenshot` alone can't: headless Chrome's viewport is shorter than --window-size.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [chrome, card, out] = process.argv.slice(2);
const profile = mkdtempSync(join(tmpdir(), "card-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });

try {
  const wsUrl = await new Promise((ok, fail) => {
    let buf = "";
    proc.stderr.on("data", (d) => { buf += d; const m = buf.match(/ws:\/\/\S+\/devtools\/browser\/\S+/); if (m) ok(m[0]); });
    proc.on("exit", () => fail(new Error("chrome exited before DevTools was ready")));
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((ok) => ws.addEventListener("open", ok, { once: true }));
  let id = 0;
  const waiting = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); });
  const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
    waiting.set(++id, (m) => (m.error ? fail(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 760, deviceScaleFactor: 2, mobile: false }, sessionId);
  await send("Page.enable", {}, sessionId);
  await send("Page.navigate", { url: pathToFileURL(resolve(card)).href }, sessionId);
  await send("Runtime.evaluate", { expression: "new Promise((r) => (document.readyState === \"complete\" ? r() : addEventListener(\"load\", r))).then(() => document.fonts.ready).then(() => true)", awaitPromise: true }, sessionId);
  const { data } = await send("Page.captureScreenshot", { format: "png" }, sessionId);
  writeFileSync(out, Buffer.from(data, "base64"));
  ws.close();
} finally {
  const exited = proc.exitCode === null ? new Promise((ok) => proc.once("exit", ok)) : null;
  proc.kill();
  await exited;
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
}
