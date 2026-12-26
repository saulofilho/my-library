# ESTANTE

Eight technical papers as leather books on a dark library shelf. Each spine is tooled in gold with what its paper measured. Take a book and it flies to the desk, the cover opens, and every page turns. English and Portuguese, plain HTML, CSS and JavaScript, no build step to run it.

    python3 -m http.server 9543

Keys on the desk: arrows turn pages, Home and End jump, M picks up the magnifying glass, Esc puts the book back. `#caipora` in the address opens that book.

## Adding a paper

1. Add an entry to `js/papers.js` (its order is the shelf's order).
2. Draw its pages: `tools/pages.sh <id>` (macOS and Chrome; reads the PDF from the sibling repository).
3. Write the cards and check the files: `node tools/build.mjs`.
4. Retake the link preview with the server running: `tools/share.sh`.
5. Optional: its own leather and tooling, in `SKIN` (`js/bindings.js`), `EMBLEM` and `MARBLE` (`js/covers.js`). Without them it gets a plain binding.

`moodboard/` keeps the studies. Inspired by [Mekread](https://mekread.com/); no code, art or fonts come from it. MARQUEE and PRECINCT are under the SIL OFL 1.1 (`fonts/OFL.txt`).
