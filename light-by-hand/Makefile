PORT ?= 8772
OWN_SERVE := 1

.PHONY: help serve test

help:
	@echo "Light by Hand, on the shared engine (../engine). GitHub Actions builds and publishes the site on every push."
	@echo "make serve     progress server at http://127.0.0.1:4173/ (progress also saved to ~/.light-by-hand/progress.json)"
	@echo "make test      bun test server (mergeProgress and the HTTP API)"
	@$(MAKE) --no-print-directory engine-help

serve: build
	bun server/server.ts

test:
	bun test server

include ../engine/book.mk
