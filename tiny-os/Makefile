PORT ?= 8768

.PHONY: help

help:
	@$(MAKE) -s engine-help
	@echo "(make publish needs a committed book: it pushes build/site to the gh-pages branch)"

include ../engine/book.mk
