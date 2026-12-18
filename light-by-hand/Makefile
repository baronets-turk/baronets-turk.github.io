.PHONY: serve build site verify test

serve:
	bun course/server/server.ts

build:
	node course/tools/build.mjs

site:
	node course/tools/site.mjs

verify:
	node course/tools/verify.mjs

test:
	bun test course/server
