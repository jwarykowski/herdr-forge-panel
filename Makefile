MOD ?= gh-status
DEST := $(HOME)/.config/herdr-app/mods/$(MOD)
ifeq ($(shell uname),Darwin)
CHROME ?= /Applications/Google Chrome.app/Contents/MacOS/Google Chrome
else
CHROME ?= google-chrome
endif

UVX ?= uvx

.PHONY: test spec coverage check install preview

test:
	node --test

# the spec against the tests: every scenario bound to a passing test (needs uv)
spec:
	mkdir -p reports
	node --test --test-reporter=junit --test-reporter-destination=reports/junit.xml
	$(UVX) provenspec==0.3.0 prd spec
	$(UVX) provenspec==0.3.0 bdd spec
	$(UVX) provenspec==0.3.0 trace spec --project .

coverage:
	node --test --experimental-test-coverage --test-coverage-include='mods/**'

check:
	herdr-app check mods/gh-status

# real files, not links: herdr-app refuses a mod's relative imports through a symlink
install:
	mkdir -p "$(DEST)"
	cp mods/gh-status/*.js mods/gh-status/mod.json mods/gh-status/*.svg "$(DEST)/"
	herdr-app check "$(DEST)"

# preview.png for herdr.dev, from preview/card.html (made-up data)
preview:
	node preview/render.mjs "$(CHROME)" preview/card.html preview.png
