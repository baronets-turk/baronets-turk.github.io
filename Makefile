SITE := _site
ENGINE_BOOKS := metal-book calculus-made-easy tiny-os
PDF_BOOKS := calculus-made-easy tiny-os

.PHONY: help install all sites pdfs site serve publish-local

help:
	@echo "make install   bun install in the engine and every book"
	@echo "make all       every book's site and PDFs, then the whole site in $(SITE)/ (what GitHub Actions runs on each push)"
	@echo "make sites     every book's site only"
	@echo "make pdfs      the PDFs of $(PDF_BOOKS)"
	@echo "make site      gather what was built into $(SITE)/"
	@echo "make serve     serve $(SITE)/ at http://127.0.0.1:8771/"
	@echo "make publish-local  make all here, then publish $(SITE)/ at once (no build on GitHub); the next push to main replaces it"

install:
	@for d in engine $(ENGINE_BOOKS) light-by-hand; do (cd $$d && bun install --frozen-lockfile) || exit 1; done

all: sites pdfs site

sites:
	@for d in $(ENGINE_BOOKS) light-by-hand; do $(MAKE) -C $$d site || exit 1; done

pdfs:
	@for d in $(PDF_BOOKS); do $(MAKE) -C $$d pdf pdf-ru || exit 1; done

site:
	sh tools/assemble.sh $(SITE)

serve:
	cd $(SITE) && python3 -m http.server 8771 --bind 127.0.0.1

publish-local: all
	sh tools/publish-local.sh $(SITE)
