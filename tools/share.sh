#!/bin/sh
# Photograph the library for link previews: img/share.png, 1200 x 630. Needs Chrome and the local server on port 9543.
cd "$(dirname "$0")/.." && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --enable-unsafe-swiftshader --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=6000 --user-data-dir="$(mktemp -d)" --screenshot="$PWD/img/share.png" http://localhost:9543/tools/share.html
