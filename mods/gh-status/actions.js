// Quick actions for a pull request or run. host: { exec, run, openOverlay } from herdr, so tests can pass fakes.
// AI actions take an agent from herdr's knownAgents(): its run argv starts it, task is its first message.
import { markdown } from "./util.js";

export const failingList = (checks) => (checks ?? []).filter((c) => c.status === "fail")
  .map((c) => `- ${c.name}${c.detail ? `: ${c.detail}` : ""}${c.url ? ` (${c.url})` : ""}`).join("\n");

const withFailing = (checks) => {
  const failed = failingList(checks);
  return failed ? `\n\nFailing checks:\n${failed}` : "";
};

// ctx: { forge, root, name } of the repo the item came from. Each action: { key, name, label, hint?, keep?,
// go(cx, task?, agent?) }; ones with prompt(checks) open an editable first message for an AI tool.
// keep: nothing else takes the keyboard after it, so the panel gets it back.
export function actions(item, ctx, host) {
  const gh = ctx.forge === "github", pr = item.kind === "pr", failing = item.status === "fail";
  const ref = pr ? `pull request #${item.id} (${item.url})` : `${gh ? "GitHub" : "Forgejo"} Actions run ${item.title} (${item.url})`;
  const tag = pr ? `#${item.id}` : item.id;
  // a tab in the repo that runs cmd, keeps its output and leaves a shell behind
  const tab = (name, cmd) => ({ name, folder: ctx.root, focus: true,
    argv: ["sh", "-c", `${cmd}; printf '\\n[exit %s]\\n' "$?"; exec "\${SHELL:-sh}" -l`] });
  const terminal = (name, cmd) => () => host.run("tab.new", tab(name, cmd));
  // writes to the forge: ask first, through the confirm mod, which runs the command on Enter
  const confirm = (title, detail, name, cmd) => () => host.openOverlay({ mod: "confirm", kind: "dialog", width: 420, height: 200,
    props: { title, detail, command: { name: "tab.new", args: tab(name, cmd) } } });
  const ai = (name) => (_cx, task, agent) => host.run("tab.new", { name: `${name} ${tag}`, folder: ctx.root, focus: true, argv: agent.run, task });

  const list = [
    { key: "o", name: "open", keep: true, label: "Open in browser", go: (cx) => cx.open_url(item.url) },
    { key: "y", name: "copy", keep: true, label: "Copy as markdown", go: (cx) => cx.write_to_clipboard(markdown(item)) },
  ];
  if (pr) {
    list.push({ key: "c", name: "checkout", label: "Check out branch", hint: "new tab", go: terminal(tag, `${gh ? "gh" : "fj"} pr checkout ${item.id}`) });
    if (gh) list.push({ key: "d", name: "diff", label: "Show diff", hint: "new tab", go: terminal(`diff ${tag}`, `gh pr diff ${item.id} | less -R`) });
    if (gh && failing) list.push({ key: "l", name: "checks", label: "Show failing checks", hint: "new tab", go: terminal(`checks ${tag}`, `gh pr checks ${item.id}`) });
    list.push({ key: "v", name: "review", label: "Review with AI", hint: "edit prompt", go: ai("review"),
      prompt: () => `Review ${ref} in ${ctx.name}. Summarise the change, then list problems by severity.` });
  } else if (gh) {
    if (failing) list.push({ key: "l", name: "log", label: "Show failed log", hint: "new tab", go: terminal(`log ${tag}`, `gh run view ${item.id} --log-failed | less -R`) });
    if (item.status === "pending") list.push({ key: "w", name: "watch", label: "Watch run", hint: "new tab", go: terminal(`watch ${tag}`, `gh run watch ${item.id}`) });
    if (failing) list.push({ key: "R", name: "rerun", label: "Re-run failed jobs", hint: "asks first",
      go: confirm("Re-run failed jobs?", `${item.title} in ${ctx.name}: GitHub starts its failed jobs again.`, `rerun ${tag}`, `gh run rerun ${item.id} --failed`) });
  }
  list.push({ key: "a", name: "ask", label: "Ask AI", hint: "edit prompt", go: ai("ask"),
    prompt: (checks) => `About ${ref} in ${ctx.name}.${withFailing(checks)}\n\n` });
  if (failing) list.push({ key: "f", name: "fix", label: "Fix with AI", hint: "edit prompt", go: ai("fix"),
    prompt: (checks) => `CI is failing on ${ref} in ${ctx.name}.${withFailing(checks)}\n\nFind out why${gh ? " (use the gh cli)" : ""}, fix it and tell me what you changed.` });
  return list;
}
