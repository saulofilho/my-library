#!/usr/bin/env python3
"""Reads the eight papers' own data from the sibling repositories and writes data.js and img/ for the mood board.
Run from anywhere on the Mac:  python3 estante/moodboard/build.py"""
import json, re, shutil, subprocess, itertools
from pathlib import Path
HERE = Path(__file__).resolve().parent
R = HERE.parent.parent
D = {}

# GERMINATE: the whole program, bit by bit
D["prg"] = list((R/"germinate-c64/docs/prg/germinate.prg").read_bytes())
assert len(D["prg"]) == 252

# LAGERSTATTE: seed 4 (the one the paper draws), 500 years, one letter a year, and the fossils in each layer
s = json.loads((R/"lagerstatte/docs/paper/data/series/on-4.json").read_text())
D["layers"] = "".join({"dry": "d", "wet": "w", "flood": "f", "ash": "a"}[x] for x in s["layer"])
D["fossils"] = s["fossils"]

# COLD CASE: CPU load per second over the unattended run (the figure's own points: y 11.8..104 is 100..0 %)
svg = (R/"cold-case-fm1/docs/paper/fig/stakeout.svg").read_text()
D["cpu"] = [float(p.split(",")[1]) for p in re.search(r"<polyline points='([^']+)", svg).group(1).split()]

# ACID ENGINEER: filter 1, two-pole lowpass, cutoff 1 kHz, resonance 12 dB (first curve of the figure)
svg = (R/"acid-engineer/docs/paper/fig/responses.svg").read_text()
D["filter"] = [float(p.split(",")[1]) for p in re.search(r"<path d='M([^']+)", svg).group(1).replace("L", "").split()]

# MARQUEE, the pixel letters of COLD CASE (SIL OFL 1.1), as rows of dots
glyphs, cur = {}, None
for line in (R/"cold-case-fm1/assets/fonts/marquee.txt").read_text().split("\n:SP", 1)[1].splitlines():
    if line.startswith(":"):
        cur = line[1:]; glyphs[cur] = {}
    elif cur and (m := re.match(r"(\d+)(?:-(\d+))? ([.#]+)$", line)):
        for y in range(int(m[1]), int(m[2] or m[1]) + 1): glyphs[cur][y] = m[3]
D["glyphs"] = {k: v for k, v in glyphs.items() if len(k) == 1}
(HERE/"data.js").write_text("export default " + json.dumps(D, separators=(",", ":")) + ";\n")

for f in ("marquee.woff", "precinct.woff", "OFL.txt"): shutil.copy(R/"cold-case-fm1/docs/type/fonts"/f, HERE/"fonts"/f)
IMG = {"acid-engineer": "acid-engineer/docs/paper/fig/play.png", "cold-case": "cold-case-fm1/docs/img/screens/alley.png",
       "germinate": "germinate-c64/docs/paper/fig/screen-leaf.png", "lagerstatte": "lagerstatte/docs/img/view-side.png",
       "caipora": "caipora/docs/img/banner.png", "pentest-harness": "pentest-harness/docs/paper/fig/simulator.png",
       "exposure-canary": "exposure-canary/docs/paper/fig/order.svg", "synth-firmware": "synth-firmware/docs/paper/fig/probes.svg"}
for name, src in IMG.items(): shutil.copy(R/src, HERE/"img"/(name + Path(src).suffix))
REPO = {"cold-case": "cold-case-fm1", "germinate": "germinate-c64"}
for name in IMG:
    pdf = next((R/REPO.get(name, name)/"docs/paper").glob("*.pdf"))
    subprocess.run(["sips", "-s", "format", "png", "-Z", "1000", str(pdf), "--out", str(HERE/"img"/f"p1-{name}.png")], check=True, capture_output=True)
print({k: len(v) for k, v in D.items()}, sorted(D["glyphs"]), min(D["cpu"]), max(D["cpu"]))
