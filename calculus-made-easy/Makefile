PORT ?= 8767

.PHONY: help convert publish-pdf

help:
	@$(MAKE) -s engine-help
	@echo "make publish-pdf export both PDFs and upload them to the GitHub release the site links to"
	@echo "make convert   re-convert the downloaded text into text/en/"
	@echo "(make publish does not apply: the site is committed with the book and served from the repository)"

include ../engine/book.mk

convert:
	node tools/convert.mjs

publish-pdf: pdf pdf-ru
	@gh release view pdf >/dev/null 2>&1 || gh release create pdf --title "The book as PDF" --notes "English and Russian PDFs of the book, rebuilt with every update."
	gh release upload pdf build/calculus-made-easy.pdf build/calculus-made-easy.ru.pdf --clobber
