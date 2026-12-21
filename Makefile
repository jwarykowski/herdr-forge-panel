MOD ?= gh-status
DEST := $(HOME)/.config/herdr-app/mods/$(MOD)
ifeq ($(shell uname),Darwin)
CHROME ?= /Applications/Google Chrome.app/Contents/MacOS/Google Chrome
else
CHROME ?= google-chrome
endif

.PHONY: test coverage check install preview

test:
	node --test test/

coverage:
	node --test --experimental-test-coverage --test-coverage-include='mods/**' test/

check:
	herdr-app check mods/gh-status

# real files, not links: herdr-app refuses a mod's relative imports through a symlink
install: test
	mkdir -p "$(DEST)"
	cp mods/gh-status/*.js mods/gh-status/mod.json mods/gh-status/*.svg "$(DEST)/"
	herdr-app check "$(DEST)"

# preview.png for herdr.dev, from preview/card.html (made-up data)
preview:
	node preview/render.mjs "$(CHROME)" preview/card.html preview.png
