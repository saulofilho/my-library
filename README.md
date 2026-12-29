# ESTANTE

**Fourteen technical papers, bound in leather, on a dark library shelf.** The gold on each spine is not decoration: it is what the paper measured.

**[Visit the library](https://saulofilho.github.io/my-library/)** · in English and Portuguese, on a computer or a phone

[![The shelf: fourteen leather books between mahogany columns, under a sign that reads ESTANTE](img/readme/shelf.webp)](https://saulofilho.github.io/my-library/)

*Estante* is Portuguese for bookcase. A list of PDFs says little about what is inside them, so here each paper is a book you can recognise from across the room, take down and read.

## Take a book

![A book leaves the shelf, lands on the desk, opens its cover and turns a page](img/readme/open.gif)

Click a spine and the book flies to the desk and opens. Inside the cover, on marbled paper, a bookplate says what the paper is about and what its gold means, with links to the web version, the PDF and the project. After it come the real pages of the paper, all 78 of them across the fourteen books.

| The bookplate | The magnifying glass |
| --- | --- |
| ![The open book: a bookplate on marbled paper at the left, page one at the right](img/readme/desk.webp) | ![A magnifying glass over a page, with the text enlarged](img/readme/glass.webp) |

| Key | On the desk |
| --- | --- |
| ← → | turn the page |
| Home, End | first page, last page |
| M | pick up the magnifying glass, or put it down |
| Esc | put the book back |

With a finger or a mouse, drag the page to turn it. Every book has its own address: add `#caipora` to the link and that one opens.

## What the gold says

![The fourteen covers, each with its own drawing in gold](img/readme/covers.webp)

| Book | Paper | On the leather |
| --- | --- | --- |
| [**ACID ENGINEER**](https://saulofilho.github.io/my-library/#acid-engineer) | One Synthesizer Core, Two Shells, and a Filter With a Face | The face's mouth is the measured curve of filter 1: a lowpass at 1 kHz with 12 dB of resonance |
| [**GERMINATE**](https://saulofilho.github.io/my-library/#germinate) | A Baião That Grows in 252 Bytes | The whole program, 252 bytes. Each gold dot is a bit that is on |
| [**LAGERSTÄTTE**](https://saulofilho.github.io/my-library/#lagerstatte) | A Seeded Cretaceous Valley That Lays Down Its Own Fossil Record | 500 years of rock, the oldest at the foot: red bands are eruptions, pale marks are fossils |
| [**EXPOSURE CANARY**](https://saulofilho.github.io/my-library/#exposure-canary) | A Small Registry for Canaries on Assets You Own, and What Its Alerts Mean | The 24 orders in which four alerts can arrive. Only 6 came out right |
| [**PENTEST-HARNESS**](https://saulofilho.github.io/my-library/#pentest-harness) | A Written Scope as Code, and Where It Is Enforced | 13 spellings of one forbidden path, on three servers. A bright square got past the guard |
| [**CAIPORA**](https://saulofilho.github.io/my-library/#caipora) | Red Teaming de LLMs, Agentes e Servidores MCP com Foco no Brasil (in Portuguese) | 57 leaks of personal data as 57 pairs of eyes: 43 open, caught; 14 shut, missed |
| [**COLD CASE**](https://saulofilho.github.io/my-library/#cold-case) | A Noir Band and the City It Plays, on a Small Synthesizer | The CPU load of ten and a half minutes of night, second by second |
| [**SYNTH-FIRMWARE**](https://saulofilho.github.io/my-library/#synth-firmware) | A Firmware Method Packaged for a Coding Agent, and a Test of Its Rules | 24 functions as the 24 pins of a chip: the compiler refuses the 12 red ones and accepts the 12 green ones |
| [**PROMPT PT-BR**](https://saulofilho.github.io/my-library/#prompt-ptbr) | “Quando” custa menos que “qd”: contagem de tokens de prompts em português brasileiro (in Portuguese) | 20 words and their short forms, one bright bar per token. “Quando” is one piece; “qd” breaks in two |
| [**SPECTRAL RELIEF**](https://saulofilho.github.io/my-library/#spectral-relief) | The Dots Move, the Tone Stays: An Integer Port of a Printed Spectrogram | Ridges of sound from one measured frame, as the integer version drew them, the past behind |
| [**SCOPEHOUND**](https://saulofilho.github.io/my-library/#scopehound) | One Way Out, and the Tools That Go Around It | Four walls, one per client, each tried in eight places. A hole is a request that got out; the fourth wall, scopehound's, is whole |
| [**HOUND.EXE**](https://saulofilho.github.io/my-library/#hound-exe) | No Way Through, Said the Model | 25 doors, one for each place that must stay out of reach. The four orange ones opened by movement alone, the three pale ones with the help of one enemy hit |
| [**PAPER-KIT**](https://saulofilho.github.io/my-library/#paper-kit) | Stating a Number Twice, and What a Source Check Misses | An open ledger with a row for each of 14 kinds of error: the share caught before the repair on the left, after it on the right. Orange means none |
| [**MCP METHOD**](https://saulofilho.github.io/my-library/#mcp-method) | Testing MCP Servers for Broken Access Control and Prompt Injection | A matrix of the read tools against three id forms. Each gold cell is a cross-tenant probe that came back “not found”: ten in all, and not one leak |

The size of a book means something too. The more pages in the paper, the thicker the spine; the more words, the taller the book.

## Turn off the lamp

![The same shelf at night, in blue moonlight, with the gold still showing](img/readme/shelf-night.webp)

Click the lamp and moonlight comes in. The desk goes dark as well, and the next visit remembers how you left it.

On a phone the books move to three shelves, and the desk shows one page at a time.

<p align="center">
<img src="img/readme/phone-shelf.webp" width="260" alt="The shelf on a phone, the books on three shelves"> &nbsp;
<img src="img/readme/phone-desk.webp" width="260" alt="A bookplate on a phone">
</p>

## How it is made

Plain HTML, CSS and JavaScript, with no framework and nothing to build before it runs. The wood, the leather and the gold are pixel art drawn in code on `<canvas>`, and the light falls in dithered steps. The flight and the turning pages are CSS 3D transforms. If your system asks for less motion, the books open without flying.

| File | What it does |
| --- | --- |
| `js/papers.js` | the papers: titles, page counts, and what to say about each |
| `js/data.js` | the measurements the gold is drawn from |
| `js/bindings.js`, `js/covers.js` | the spines; the covers, the marbled paper and the desk |
| `js/bookcase.js`, `js/light.js` | the bookcase; the lamp and the moon |
| `js/reader.js` | the book on the desk |
| `tools/` | the scripts below |

To run it on your computer, from this folder:

```sh
python3 -m http.server 9543
```

Then open <http://localhost:9543>.

## Adding a paper

1. Add an entry to `js/papers.js`. The order there is the order on the shelf. If the paper's page is not at `paper/` on its project's site, say where with `path`.
2. Draw its pages: `tools/pages.sh <id>`. It needs macOS and Chrome, and reads the PDF from the paper's own repository, beside this one.
3. Write the cards and check the files: `node tools/build.mjs`.
4. With the server running, retake the link preview, `tools/share.sh`, and the pictures on this page, `node tools/readme-images.mjs`.
5. If you like, give it its own leather and gold: `SKIN` in `js/bindings.js`, `EMBLEM` and `MARBLE` in `js/covers.js`. Without them it gets a plain binding.

## Credits

The idea of a shelf of pixel-art books comes from [Mekread](https://mekread.com/), by Michael Alexander; none of its code, art or fonts are used here. The MARQUEE and PRECINCT fonts come from [COLD CASE](https://github.com/saulofilho/cold-case-fm1) and are under the SIL Open Font License 1.1 ([fonts/OFL.txt](fonts/OFL.txt)). The studies that led here are in [moodboard/](moodboard/).
