#!/bin/sh
set -eu

site=${1:-_site}
branch=prebuilt-site

if [ ! -f "$site/index.html" ]; then echo "no $site/index.html: run make all first"; exit 1; fi

tmp=$(mktemp -d)
idx="$tmp/index"
GIT_INDEX_FILE="$idx" git --work-tree="$site" add -A .
tree=$(GIT_INDEX_FILE="$idx" git write-tree)
rm "$idx"
rmdir "$tmp"

note="Prebuilt site from $(git rev-parse --short HEAD)"
if [ -n "$(git status --porcelain)" ]; then note="$note with uncommitted changes"; fi
commit=$(git commit-tree "$tree" -m "$note")

git push -f origin "$commit:refs/heads/$branch"
gh workflow run publish-prebuilt.yml --ref main
echo "Started the deploy of $branch; watch it with: gh run watch \$(gh run list --workflow publish-prebuilt.yml --limit 1 --json databaseId -q '.[0].databaseId')"
