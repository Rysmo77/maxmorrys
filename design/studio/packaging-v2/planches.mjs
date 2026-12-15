#!/usr/bin/env node
// Planches de choix (packaging v2) : chaque concept en grand + sa vignette réduite.
//   node design/studio/packaging-v2/planches.mjs  → _bmad-output/packaging-v2/planche-<domaine>.jpg
import sharp from "sharp";
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const R = "_bmad-output/packaging-v2/";
const D = {
  youtube: { W: 560, V: 160, titre: "Miniatures YouTube — 4 concepts (capsule 1 · capsule 2 · vignette 160 px)" },
  podcast: { W: 380, V: 150, titre: "Pochettes « Le Labo » — 4 concepts (pochette · épisode 1 · vignette)" },
  formations: { W: 520, V: 0, titre: "Formations « Community Manager Freelance » — 4 concepts (couverture · post de lancement)" },
};
const nomsC = { A: "A", B: "B", C: "C", D: "D" };
for (const [dom, o] of Object.entries(D)) {
  const fs = readdirSync(R + dom).filter((f) => f.endsWith(".png") && !f.includes("vignette")).sort();
  const groupes = {};
  for (const f of fs) (groupes[f[0]] ||= []).push(f);
  const lignes = []; let y = 70, largeur = 0;
  const comps = [{ input: Buffer.from(`<svg width="1600" height="50"><text x="20" y="36" font-size="30" font-weight="bold" font-family="Helvetica">${o.titre}</text></svg>`), left: 0, top: 10 }];
  for (const [lettre, liste] of Object.entries(groupes)) {
    let x = 70, hMax = 0;
    comps.push({ input: Buffer.from(`<svg width="60" height="60"><text x="10" y="44" font-size="44" font-weight="bold" font-family="Helvetica">${lettre}</text></svg>`), left: 0, top: y });
    for (const f of liste) {
      const img = await sharp(join(R, dom, f)).resize({ width: o.W }).png().toBuffer(); const m = await sharp(img).metadata();
      comps.push({ input: img, left: x, top: y }); x += o.W + 12; hMax = Math.max(hMax, m.height);
    }
    if (o.V) { const v = await sharp(join(R, dom, liste[0])).resize({ width: o.V }).png().toBuffer(); comps.push({ input: v, left: x, top: y }); x += o.V + 12; }
    largeur = Math.max(largeur, x); y += hMax + 24;
  }
  await sharp({ create: { width: Math.max(largeur + 10, 1600), height: y + 10, channels: 3, background: "#ffffff" } }).composite(comps).jpeg({ quality: 86 }).toFile(`${R}planche-${dom}.jpg`);
  console.log(`${R}planche-${dom}.jpg`);
}
