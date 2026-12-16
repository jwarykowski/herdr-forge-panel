MOD ?= gh-status
DEST := $(HOME)/.config/herdr-app/mods/$(MOD)

.PHONY: test coverage check install

test:
	node --test test/

coverage:
	node --test --experimental-test-coverage --test-coverage-include='mod/**' test/

check:
	herdr-app check mod

# real files, not links: herdr-app refuses a mod's relative imports through a symlink
install: test
	mkdir -p "$(DEST)"
	cp mod/*.js mod/mod.json mod/*.svg "$(DEST)/"
	herdr-app check "$(DEST)"
