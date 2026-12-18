PORT ?= 8766

.PHONY: help check

help:
	@$(MAKE) -s engine-help
	@echo "make check     verify, then the search-engine pages; run before each push"
	@echo "(make publish does not apply: GitHub Actions builds the site on every push, see the repo root)"

include ../engine/book.mk

check: verify
