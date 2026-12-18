# Make targets every book shares. A book's Makefile sets PORT, defines its own `help` first, then: include ../engine/book.mk
ENGINE ?= ../engine
export BOOK_ROOT := $(CURDIR)
PORT ?= 8770
URL := http://127.0.0.1:$(PORT)/

.PHONY: engine-help build verify dev serve stop restart open pdf pdf-ru site publish publish-dry

engine-help:
	@echo "make dev       build, serve at $(URL), rebuild and reload the page on every change (book or engine)"
	@echo "make stop      stop the server on port $(PORT)"
	@echo "make restart   stop, then dev"
	@echo "make open      open the book in the browser"
	@echo "make build     build index.html once (works offline, from file://)"
	@echo "make verify    languages, glossary, blocks, plug-in checks, the book's own checks, pages in Chrome, search-engine pages"
	@echo "make pdf       export build/<name>.pdf; make pdf-ru for the Russian book"
	@echo "make site      prerender one page per chapter and language, sitemap.xml, robots.txt (search engines, link previews)"
	@echo "make publish   site, then push it to the gh-pages branch (books whose site.dir is a separate folder)"

build:
	node $(ENGINE)/tools/build.mjs

verify:
	node $(ENGINE)/tools/verify.mjs

dev: build
	@if curl -s --noproxy '*' -o /dev/null $(URL); then echo "Already running at $(URL)"; exit 0; fi; \
	PORT=$(PORT) node $(ENGINE)/tools/serve.mjs

ifndef OWN_SERVE
serve: dev
endif

stop:
	@pid=$$(lsof -ti tcp:$(PORT) -sTCP:LISTEN | head -1); \
	if [ -n "$$pid" ]; then kill $$pid && echo "Stopped server on port $(PORT)"; else echo "Nothing is running on port $(PORT)"; fi

restart: stop dev

open:
	open $(URL)

pdf: build
	node $(ENGINE)/tools/pdf.mjs

pdf-ru: build
	LANG_BOOK=ru node $(ENGINE)/tools/pdf.mjs

site:
	node $(ENGINE)/tools/site.mjs

publish: site
	node $(ENGINE)/tools/publish.mjs

publish-dry: site
	node $(ENGINE)/tools/publish.mjs --dry-run
