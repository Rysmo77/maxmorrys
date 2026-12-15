#!/usr/bin/env python3
"""Mesure le tempo d'une piste du studio et écrit musique/<nom>.json (BPM, phase, boucle).

    python3 design/studio/tempo.py design/studio/musique/<nom>.mp3 [--titre … --auteur … --licence CC0]

Autocorrélation de l'enveloppe d'attaque (fenêtres de 10 ms), BPM cherché entre 70 et 180 ;
phase = décalage du premier temps ; boucle = nombre entier de temps (multiple de 4) qui tient
dans la piste. scene.mjs cale les coupes de scène sur ces temps, rendre.mjs démarre la piste
sur le premier temps et boucle sur un multiple exact. Bibliothèque standard seulement."""
import array, json, math, subprocess, sys
from pathlib import Path

args = sys.argv[1:]
f = Path(args[0]); meta = {}
for k in ("--titre", "--auteur", "--licence", "--source"):
    if k in args: meta[k[2:]] = args[args.index(k) + 1]
pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
a = array.array("h"); a.frombytes(pcm)
hop = 80
env = [math.sqrt(sum(v * v for v in a[i:i + hop]) / hop) for i in range(0, len(a) - hop, hop)]
on = [max(0.0, env[i] - env[i - 1]) for i in range(1, len(env))]
m = sum(on) / len(on); on = [x - m for x in on]
def corr(lag): return sum(on[i] * on[i + lag] for i in range(len(on) - lag)) / (len(on) - lag)
lag = max(range(34, 86), key=corr)            # 70..176 BPM
bpm = round(6000 / lag, 1)
phase = max(range(lag), key=lambda p: sum(on[i] for i in range(p, len(on), lag))) / 100
duree = len(a) / 8000
temps = 60 / bpm
boucle = int(((duree - phase) / temps) // 4 * 4)
out = {**meta, "bpm": bpm, "phase": round(phase, 3), "boucleTemps": boucle,
       "mesure": "tempo mesuré par design/studio/tempo.py (autocorrélation de l'enveloppe d'attaque)"}
f.with_suffix(".json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
print(f"{f.name} : {bpm} BPM, phase {phase:.2f} s, boucle {boucle} temps ({boucle * temps:.1f} s sur {duree:.1f} s)")
