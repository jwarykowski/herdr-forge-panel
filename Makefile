MOD ?= gh-status
DEST := $(HOME)/.config/herdr-app/mods/$(MOD)

.PHONY: test coverage check install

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
