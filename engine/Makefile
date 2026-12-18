.PHONY: help test new-book

help:
	@echo "make new-book DIR=../my-book PLUGINS=math,code TITLE='English|Русский' [URL=https://you.github.io/my-book/]"
	@echo "               create a working bilingual book wired to this engine (git repo, engine as submodule)"
	@echo "make test      build and verify the fixtures in test/ (one with every plug-in, one with none); needs bun install"

new-book:
	node tools/new-book.mjs $(DIR) --plugins "$(PLUGINS)" --title "$(TITLE)" $(if $(URL),--url $(URL),)

test:
	@echo "== test/both (math + code, with a site)"
	BOOK_ROOT=test/both node tools/site.mjs
	BOOK_ROOT=test/both node tools/build.mjs
	BOOK_ROOT=test/both node tools/verify.mjs
	BOOK_ROOT=test/both node tools/publish.mjs --dry-run
	@echo "== test/plain (no plug-ins, no site)"
	BOOK_ROOT=test/plain node tools/build.mjs
	BOOK_ROOT=test/plain node tools/verify.mjs
