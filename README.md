# Interactive books

Source of https://baronets-turk.github.io/: every book in its own folder, on one shared engine.

| Folder | Book | Address |
|---|---|---|
| `metal-book/` | Metal: from nugget to single crystal | `/metal-book/` |
| `calculus-made-easy/` | Calculus Made Easy | `/calculus-made-easy/` |
| `tiny-os/` | How to write your own OS | `/tiny-os/` |
| `light-by-hand/` | Light by Hand | `/light-by-hand/` |
| `home/` | The catalog page | `/` |
| `engine/` | The shared book engine | — |

Only source is committed. On every push to `main`, GitHub Actions runs `make all` on macOS: each book's site, the PDFs, then `tools/assemble.sh` gathers them into `_site/` and publishes it.

```bash
make install   # bun install in the engine and every book
make all       # sites, PDFs, the whole site in _site/
make serve     # http://127.0.0.1:8771/
make publish-local   # make all here, then publish _site/ at once (branch prebuilt-site, workflow publish-prebuilt.yml); the next push to main replaces it
```

The OS book quotes its code from the tagged commits of [tiny-os](https://github.com/baronets-turk/tiny-os); locally that repo is expected at `../../android/os` (or set `TINY_OS_REPO`).
