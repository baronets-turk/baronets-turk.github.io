# book-engine

A shared engine for interactive bilingual books (English and Russian): chapters with figures you can move, quizzes, typed answers, a glossary with tooltips, margin notes, light and dark themes, a phone layout, a print view and a PDF export. Each book builds to **one offline `index.html`** (works from `file://`) and to a **static site for search engines** (one page per chapter and language, sitemap, robots.txt).

Plain JavaScript, no framework. A small subject-neutral core plus optional plug-ins: `math` (KaTeX formulas, typed maths answers) and `code` (code listings, syntax highlighting, quotes from git tags). Any book can turn on any plug-in.

Used by *Calculus Made Easy* (`math`), *How to write your own OS* (`code`), *Metal* and *Light by Hand* (English only; its book plug-in adds coding exercises, a unicode formula block and a progress server).

## How a book uses it

```
my-book/
  engine/            this repository, as a git submodule
  book.config.mjs    the book's settings (below)
  lessons/*.js       chapters, glossary, autoterms (run in file-name order)
  src/book.css       the book's style overrides (optional), src/*.js its own plug-ins (optional)
  img/               pictures embedded in the book (optional)
  Makefile           PORT ?= …, a `help` target, then `include engine/book.mk`
  package.json       playwright-core (and katex for `math`), installed with bun
```

New book in one command (creates the folder, a git repo, the engine submodule, a sample chapter):

```bash
make -C engine new-book DIR=../my-book PLUGINS=math,code TITLE='My book|Моя книга' URL=https://me.github.io/my-book/
cd ../my-book && bun install && make build && make verify && make dev
```

Commands (from `book.mk`): `make build` (index.html), `make verify`, `make dev` (server with live reload, also on engine changes), `make stop`/`restart`/`open`, `make pdf`/`pdf-ru` (`build/<name>.pdf`, needs Google Chrome and poppler's `pdftotext`), `make site` (prerendered pages into `site.dir`), `make publish` (site, then a commit of `site.dir` pushed to `gh-pages`; refuses with uncommitted changes), `make publish-dry`.

Engine development: `bun install`, then `make test` builds and verifies two fixtures (`test/both` with every plug-in and a site, `test/plain` with none).

## book.config.mjs

| field | meaning |
|---|---|
| `name` | file name of the PDF (`build/<name>.pdf`) |
| `port` | dev server port |
| `plugins` | engine plug-ins to load: `['math']`, `['code']`, both, or none |
| `scripts`, `styles` | the book's own runtime files, loaded after the plug-ins (`src/orig.js`, `src/book.css`) |
| `watch` | folders the dev server watches (default `src`, `lessons`, `img`) |
| `runtime` | settings the page reads (JSON): `storageKey` (localStorage key; keep it stable), `langs` (`['en','ru']`), `mark` (the sidebar logo text), `pdf` (`{ en, ru }` links of the "Book as PDF" button), `paths` (on `*.github.io` use the static pages), `glossaryJump` (tooltip shows the first sentence; a click opens the glossary entry), `sidebarToc` (the current chapter's headings in the sidebar), `figureNumbers` ("Figure 2.3" on every widget), `touchHover` (touch moves `f.ptr`; default true), `autotermBlocks` (autoterms link in all blocks; default true), `ui` (`{ en: {…}, ru: {…} }` strings: `book`, `author`, `fullTitle`, `homeTitle` (the home page's `<title>`, default `book`), `epigraph`, `epigraphSrc`, any engine string). `langs: ['en']` makes a one-language book: no language button, plain strings allowed everywhere, glossary entries may be plain strings |
| `site` | `url` (base URL, required for the site), `dir` (`'.'` = commit the site with the book, or `'build/site'` = publish it with `make publish`), `description` and `glossaryDescription` (`{ en, ru }`), `icon`, `author`, `published`, `locale`, `analytics` (Google tag id `G-…`, or a Tag Manager container `GTM-…`), `verification` (Google site verification), `structured` (fields merged into the home page's schema.org data, e.g. `{ '@type': 'Course' }`), `branch`, `remote` |
| `code` | `repo`: the git repository for `from: 'tag:path'` quotes, relative to the book (default `.`) |
| `verify` | `browser` (open every page in Chrome; default true), `types` (block types the book's own plug-in adds), `raw` (block fields that hold code, not text: not scanned for `[[term]]` links) |
| `build(ctx)` | returns extra script text injected before the lessons (data such as texts); `ctx = { lessons, root, langs }` |
| `check(ctx)` | the book's own verify rules; `ctx = { lessons, selected, glossary, files, err(where, msg), warn(msg), walkStrings, allBlocks, plugins, langs, root }` |

## Lessons

`Course.lesson({ id: 'ch1', num: 1, label: '1', part: { en, ru }, title: { en, ru }, summary: { en, ru }, minutes, passport?, blocks: [...] })`. `Course.glossary({ key: { term: { en, ru }, en, ru } })`; the first sentence of a definition is its tooltip. `Course.autoterm([[{ en: /\bword\b/i, ru: /слов\p{L}*/iu }, 'key']])` links the first use of a phrase in a chapter. `Course.hero = (el, api) => …` draws the home-page figure. Every reader-visible string is `{ en, ru }`; `[[term]]` / `[[term|shown words]]` link a glossary entry; `<a href="?ch=ch2#s-ch2-id">` links another chapter (checked by verify; rewritten to static paths on the site).

## Block catalogue

Core (every book):

| block | fields |
|---|---|
| `text` | `html` |
| `h` | `text`, `id` (anchor `#s-<chapter>-<id>`, sidebar contents) |
| `lead` | chapter opening: `image` + `alt`, or `log` + `logTitle` (needs `code`), or `media` (any block), and `html` |
| `key` | `label`, `html`: a key-result panel |
| `note` | `html`: a margin note beside the next block on wide screens |
| `callout` | `title`, `html`, `kind` (`tip`, `deeper`) |
| `details` | spoiler, collapsed on screen, open in print: `kind` (CSS class `k-<kind>`), `title`, `blocks` |
| `table` | `head`, `rows`, `caption` |
| `recap` | `title`, `items` |
| `steps` | `title`, `items: [{ title, html }]` (a stepper; all steps in print) |
| `words` | `keys`: a "New words" box with those glossary definitions |
| `image` | `src` (file in `img/`), `alt`, `caption`, `wide`; tap to zoom |
| `widget` | `title`, `caption`, `setup(el, api)`, `print: false`, `figs: ['f1']` (figure numbers it stands for), `colors: false` (no maths colouring) |
| `quiz` | `id`, `q`, `options` (strings or `{ text, why }`), `answer` (index), `explain`; not printed |
| `check` | `id`, `q`, `answer`: a whole number (typed as `0x…`, `…h`, decimal, `0b…`) or text / list of texts; `hint`, `explain`, `placeholder`, `accept`, `reject`, `printAnswer`; answers go to the PDF's Answers section |

Plug-in `math`: `check` (replaced: `answer` is an expression like `'13x^12'` or a number; a structured maths field with keys; `check: { tol, rel, range, constant }`, `keys`, `answerText`), `build` (the same, titled "Build it"). All text renders `$…$`, `\[…\]`, `align*` with KaTeX; numbers stay with their units. Widget API gains `api.tex(src, display)` and `api.math(html)`. Exports `answerRow`, `mathEditor`, `tex`, `math` for book plug-ins (`E.plugins.math`).

Plug-in `code`: `code` — `from: 'tag:path'` (quoted with `git show` at build time) with `lines: '1-13,40-52'`, or `code: '…'` + `lang`; `lang` (`rust`, `asm`, `ld`, `dts`, `toml`, `c`, `sh`, `console`, `txt`; guessed from the extension), `title`, `notes: { '20-23': { en, ru } }` (beside the lines on wide screens and in the PDF, under them on phones), `numbers`, `caption`. Also styles `<code>` in text.

## Widget API (`setup(el, api)`)

`api.fig(el, draw, { height, aspect, onTap, hover })` (`hover: false`: no pointer tracking, no redraw on pointer moves) → `f` with `W`, `H`, `redraw()`, `ptr` (pointer), `tap` (last tap), `at` (pointer, else last tap), `anim(key, target)` (eased 240 ms), `box`, `left(w)`. `api.readout(el)` (made before the figure, it goes under it), `api.controls(el)` → `slider`, `seg`, `check`, `select({ label, options: [[value, text]], value, onChange })`, `button`, `text`; `api.toggle(f, { options: [[value, svgIcon, title]], value, onChange })`; `api.drag(f, () => handles, { radius, onEmpty })`; `api.plot(f, { x, y, pad })` → `X`, `Y`, `iX`, `iY`, `grid`, `curve`, `clip`, `inside`. Drawing: `line`, `arrow(g, a, b, color, w, dash)`, `circle`, `rect`, `knob`, `span`, `dim`, `text(g, s, x, y, color, align, size, weight, halo)`, `mono(…)`, `label` (italic serif, maths letters), `measure`, `alpha`, `mix`, `inRect`, `near`, `segDist`, `hex(n, digits)`, `dec(n)`, `css('--accent')`, `L({ en, ru })`, `esc`, `rich`, `lang`, `print`, `loop(fn)`, `onDispose`, `showFig(n)`, `onFig(fn)`, `kit`. Colours: `--accent` (structure), `--hot` (what to look at), `--ink`, `--mute`, `--line`, `--bg`, `--card`; `math` adds `--x`, `--dx`, `--y`, `--dy`.

## Component kit (`api.kit`, also `Course.kit`)

| component | what it draws |
|---|---|
| `kit.addressMap(el, api, rows, { kinds, hint })` | a memory/address map: `rows [{ a, z, name, kind, what, isNew } \| { gap: true, name }]`, low addresses on top; pointing at a region shows name, range, size and `what` beside the map (under it when narrow); `kinds: api => ({ kind: { color, alpha } })` |
| `kit.depMap(el, api, nodes, edges, info, { hint, height })` | a dependency map: `nodes [{ k, x, y (0..1), name, muted, isNew }]`, `edges [[from, to, dashed]]`; pointing at a node lights what it depends on; `info(k)` is the readout HTML |
| `kit.chain(el, api, steps)` | stages handing over to each other, left to right (top to bottom on phones): `steps [{ name, note, what, ours, off }]` |
| `kit.bits(v, n = 32)`, `kit.groups(v, n = 32)` | binary digits of a number, plain or in groups of four |

A book adds its own helpers to `Course.kit` in a lesson file; move one into the engine when a second book could use it unchanged.

## Plug-in API

A plug-in is a folder `plugins/<name>/` with `<name>.js` (runtime), optionally `<name>.css` and `tools.mjs` (build time). A book's own plug-in is a file in its `scripts`.

Runtime: `Course.plugin(E => ({ name, ui, blocks, rich, protect, progress, widget, popover, init, saved, lessonTop, rendered, sidebar, home, course, …exports }))`:

- `E` (engine toolbox): `lang`, `config`, `store`, `t`, `L`, `h`, `esc`, `rich`, `richT`, `terms`, `autoterm(html, seen)`, `save`, `markDone(key, lesson)`, `PRINT()`, `css`, `reduceMotion`, `onDispose`, `toast`, `images`, `glossary`, `lessons`, `plugins`, `renderBlock`, `revealer`, `widgetAPI`, `termName`.
- `ui`: `{ en: {…}, ru: {…} }` strings for `t()`. `blocks`: `{ type: (b, ctx, i) => element }` (overrides a core type of the same name; `ctx = { lesson, seenTerms, answers, count, cursor }`). `rich(html, { paint })`: a text transform applied to every string. `protect`: a regexp of spans autoterm must skip. `progress(b, lesson, i)` → progress keys a block adds. `widget(api, { paint })`: extend the widget API. `popover(btn)` → `{ html, width }` for custom tooltips. `init()`: runs at boot after the saved progress is loaded, before the first page is drawn; a returned promise is awaited (e.g. merging progress from a server). `saved(store)`: after every save of the progress. `lessonTop(l)` → element(s) put under a chapter's header (screen and print). `rendered(el, l)`: after a chapter's blocks are drawn. `sidebar(el)`: after the sidebar is drawn. `home(main)`: after the home page is drawn. `course`: methods added to `Course` (e.g. `Course.source`).

Build time, `tools.mjs`: `export default ({ root, config, engineDir }) => ({ types, preScripts(), preStyles(), data(lessons), strip(s), plain(s), verify(ctx) })` — scripts and styles inlined before the core, data injected before the lessons, words to ignore in the translation check, plain text for page descriptions, checks.

A physics or biology plug-in (units, molecule viewer, …) is a new folder with the same shape; the core does not change.

## Search engines

`make site` renders every page (home, each chapter, glossary; every language) in headless Chrome and saves it as `<lang>/<id>/index.html` with its own title, description, canonical address, `hreflang` alternates, Open Graph and Twitter tags and schema.org data (Book, Chapter, DefinedTermSet); the text is in the HTML, then `assets/book.js` turns the page into the live book. It also writes `sitemap.xml`, `robots.txt`, `assets/og.png` (link preview) and the home snapshot in `index.html`. `make verify` checks all of it once the site is built.
