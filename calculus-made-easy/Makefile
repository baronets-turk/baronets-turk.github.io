PORT ?= 8767

.PHONY: help convert

help:
	@$(MAKE) -s engine-help
	@echo "make convert   re-convert the downloaded text into text/en/"
	@echo "(make publish does not apply: GitHub Actions builds the site and the PDFs on every push, see the repo root)"

include ../engine/book.mk

convert:
	node tools/convert.mjs
