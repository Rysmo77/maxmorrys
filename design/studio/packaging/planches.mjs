#!/usr/bin/env node
// Planches comparatives par domaine : chaque pièce en grand + sa vignette réduite (lisibilité).
import sharp from "sharp";
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../outils.mjs";
const S = join(RACINE, "_bmad-output/packaging");
const lib = (t, w, s = 26) => Buffer.from(`<svg width="${w}" height="${s + 14}"><text x="4" y="${s}" font-size="${s}" font-family="Helvetica" font-weight="bold" fill="#0E1116">${t}</text></svg>`);
async function planche(dom, rangs, larg, sortie) {
  const comps = []; let y = 20, W = 0;
  for (const r of rangs) {
    let x = 20, hmax = 0;
    comps.push({ input: lib(r.titre, 1600, 30), left: 20, top: y }); y += 50;
    for (const f of r.fichiers) {
      const p = join(S, dom, f + ".png"); if (!existsSync(p)) continue;
      const img = await sharp(p).resize({ width: larg }).png().toBuffer(); const m = await sharp(img).metadata();
      comps.push({ input: img, left: x, top: y }); let xx = x + m.width + 12;
      const v = readdirSync(join(S, dom)).find((n) => n.startsWith(f + ".vignette-"));
      if (v) { const vi = await sharp(join(S, dom, v)).resize({ width: Math.round(larg * 0.28) }).png().toBuffer(); comps.push({ input: vi, left: xx, top: y }); comps.push({ input: lib("vignette", 200, 18), left: xx, top: y + (await sharp(vi).metadata()).height + 4 }); xx += Math.round(larg * 0.28) + 20; }
      x = xx + 18; hmax = Math.max(hmax, m.height); W = Math.max(W, x);
    }
    y += hmax + 30;
  }
  await sharp({ create: { width: Math.max(W + 10, 1640), height: y + 10, channels: 3, background: "#FFFFFF" } }).composite(comps).jpeg({ quality: 86 }).toFile(join(S, sortie));
  console.log("✔", sortie);
}
await planche("youtube", [
  { titre: "A · Contre-jour (nuit, halo, liseré lumineux)", fichiers: ["A-contre-jour-c1", "A-contre-jour-c2"] },
  { titre: "B · Aplat pop (couleur pleine, autocollant, flèche)", fichiers: ["B-aplat-c1", "B-aplat-c2"] },
  { titre: "C · Objet + réaction (éditorial clair)", fichiers: ["C-objet-c1", "C-objet-c2"] },
], 640, "planche-youtube.jpg");
await planche("youtube", [{ titre: "Bannières de chaîne (zone sûre au centre)", fichiers: ["banniere-1-nuit", "banniere-2-papier"] }], 900, "planche-bannieres.jpg");
await planche("podcast", [
  { titre: "A · Duotone nuit", fichiers: ["A-duotone-pochette", "A-duotone-episode"] },
  { titre: "B · Typo géante couleur", fichiers: ["B-typo-pochette", "B-typo-episode"] },
  { titre: "C · Arc et papier", fichiers: ["C-arc-pochette", "C-arc-episode"] },
], 520, "planche-podcast.jpg");
await planche("formations", [
  { titre: "A · Studio (cinématographique)", fichiers: ["A-studio-couverture", "A-studio-module", "A-studio-lancement"] },
  { titre: "B · Bento (ce que tu apprends)", fichiers: ["B-bento-couverture", "B-bento-module", "B-bento-lancement"] },
  { titre: "C · Carnet (proximité, wax)", fichiers: ["C-carnet-couverture", "C-carnet-module", "C-carnet-lancement"] },
], 520, "planche-formations.jpg");
