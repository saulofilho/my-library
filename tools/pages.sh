#!/bin/bash
# Draws every page of the papers as WebP: PDFKit draws, headless Chrome encodes. Usage: tools/pages.sh [id...]
set -euo pipefail
cd "$(dirname "$0")/.."; ROOT=$(cd .. && pwd); TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
src() { case $1 in cold-case) echo cold-case-fm1;; germinate) echo germinate-c64;; prompt-ptbr) echo prompt-engineering-ptbr;; *) echo "$1";; esac; }
[ $# -gt 0 ] || set -- acid-engineer germinate lagerstatte exposure-canary pentest-harness caipora cold-case synth-firmware prompt-ptbr spectral-relief scopehound hound-exe paper-kit
for id in "$@"; do   # a paper kept in this repository, in papers/, comes first
  pdf=$(ls "papers/$id"/*.pdf "$ROOT/$(src "$id")"/docs/paper/*.pdf 2>/dev/null | head -1 || true); echo "$id: $(osascript -l JavaScript tools/pdf-pages.js "$pdf" "$TMP/$id" 1500)"
  rm -f img/pages/"$id"-*.webp
  for png in "$TMP/$id"-*.png; do
    n=$(basename "$png" .png)
    echo "<body><script>const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);document.body.textContent=c.toDataURL('image/webp',.72)};i.src='$n.png'</script>" > "$TMP/$n.html"
    "$CHROME" --headless=new --user-data-dir="$TMP/profile" --allow-file-access-from-files --virtual-time-budget=5000 --dump-dom "file://$TMP/$n.html" 2>/dev/null | grep -o 'data:image/webp;base64,[A-Za-z0-9+/=]*' | cut -d, -f2 | base64 -d > "img/pages/$n.webp"
    [ -s "img/pages/$n.webp" ] || { echo "failed: $n"; exit 1; }
  done
done
