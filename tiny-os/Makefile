PORT ?= 8768

.PHONY: help

help:
	@$(MAKE) -s engine-help
	@echo "(make publish does not apply: GitHub Actions builds the site and the PDFs on every push, see the repo root)"

include ../engine/book.mk
