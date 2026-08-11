#!/usr/bin/env bash
#
# Flatten index.html + assets/* into one portable file: dist/kitchen-ledger.html
#
# There is no compilation here and nothing is minified — the output is the same
# code with <link> and <script src> replaced by their file contents, so it stays
# readable and debuggable. Run it after any edit; the source is unchanged.
#
# Usage:  ./build.sh

set -euo pipefail

cd "$(dirname "$0")"

SRC="index.html"
OUT="dist/kitchen-ledger.html"

for f in "$SRC" assets/styles.css assets/data.js assets/art.js assets/music.js assets/app.js; do
  [ -f "$f" ] || { echo "build: missing $f" >&2; exit 1; }
done

mkdir -p dist

# Read each asset into a shell variable, then splice it in with awk so the
# file contents are never re-interpreted as a replacement pattern (recipes
# contain & and \ characters that sed would mangle).
export CSS_FILE="assets/styles.css"
export DATA_FILE="assets/data.js"
export ART_FILE="assets/art.js"
export MUSIC_FILE="assets/music.js"
export APP_FILE="assets/app.js"

awk '
  function dump(path,   line) { while ((getline line < path) > 0) print line; close(path) }

  /<link rel="stylesheet" href="assets\/styles.css">/ {
    print "<style>"; dump(ENVIRON["CSS_FILE"]); print "</style>"; next
  }
  /<script src="assets\/data.js"><\/script>/ {
    print "<script>"; dump(ENVIRON["DATA_FILE"]); print "<" "/script>"; next
  }
  /<script src="assets\/art.js"><\/script>/ {
    print "<script>"; dump(ENVIRON["ART_FILE"]); print "<" "/script>"; next
  }
  /<script src="assets\/music.js"><\/script>/ {
    print "<script>"; dump(ENVIRON["MUSIC_FILE"]); print "<" "/script>"; next
  }
  /<script src="assets\/app.js"><\/script>/ {
    print "<script>"; dump(ENVIRON["APP_FILE"]); print "<" "/script>"; next
  }
  { print }
' "$SRC" > "$OUT"

# Fail loudly rather than shipping a file with dangling references.
if grep -q 'href="assets/\|src="assets/' "$OUT"; then
  echo "build: an asset reference was not inlined — check the markers in $SRC" >&2
  exit 1
fi

printf 'built %s (%s KB)\n' "$OUT" "$(( $(wc -c < "$OUT") / 1024 ))"
