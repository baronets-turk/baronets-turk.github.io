#!/bin/sh
set -eu

out=${1:-_site}
url=https://baronets-turk.github.io/

if [ -e "$out" ]; then trash "$out"; fi
mkdir -p "$out"

copy() {
  book=$1
  shift
  mkdir -p "$out/$book"
  for p in "$@"; do cp -R "$book/$p" "$out/$book/"; done
}

pdf() {
  book=$1
  shift
  for f in "$@"; do
    if [ -f "$book/build/$f" ]; then cp "$book/build/$f" "$out/$book/"; else echo "no $book/build/$f (run make pdfs)"; fi
  done
}

copy metal-book index.html assets en ru ch1.html ch2.html ch3.html ch4.html sitemap.xml
copy calculus-made-easy index.html assets en ru sitemap.xml
pdf calculus-made-easy calculus-made-easy.pdf calculus-made-easy.ru.pdf
mkdir -p "$out/tiny-os"
cp -R tiny-os/build/site/. "$out/tiny-os/"
pdf tiny-os os-book.pdf os-book.ru.pdf
mkdir -p "$out/light-by-hand"
cp -R light-by-hand/build/site/. "$out/light-by-hand/"
cp light-by-hand/demo.html "$out/light-by-hand/"

cp home/index.html "$out/index.html"
mkdir -p "$out/books"
cat > "$out/books/index.html" <<EOF
<!doctype html>
<html><head><meta charset="utf-8"><title>Redirect</title>
<link rel="canonical" href="$url">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=../">
</head><body><a href="../">$url</a></body></html>
EOF

{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  for b in metal-book calculus-made-easy tiny-os light-by-hand; do echo "<sitemap><loc>$url$b/sitemap.xml</loc></sitemap>"; done
  echo '</sitemapindex>'
} > "$out/sitemap.xml"

printf 'User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n' "$url" > "$out/robots.txt"

echo "Site gathered in $out"
