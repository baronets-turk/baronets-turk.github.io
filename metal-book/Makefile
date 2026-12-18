PORT ?= 8766

.PHONY: help check

help:
	@$(MAKE) -s engine-help
	@echo "make check     verify, then the search-engine pages; run before each push"
	@echo "(make publish does not apply: the site is committed with the book and served from the repository)"

include ../engine/book.mk

check: verify
