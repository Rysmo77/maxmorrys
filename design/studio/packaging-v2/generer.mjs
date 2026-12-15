#!/usr/bin/env node
// Génère une pièce de packaging (YouTube, podcast, formations) à partir d'un JSON de contenu.
//
//   node design/studio/packaging-v2/generer.mjs <type> <concept> <fichier.json> [--forcer]
//
//   types : youtube (B C D) · banniere (B C) · podcast-pochette (A B C) · podcast-episode (A B C)
//           formation-couverture (A B C) · formation-lancement (A B C) · formation-story (A B C)
//
// Sorties : _bmad-output/packaging-v2/<type>/<slug>-<concept>.png (+ .vignette.png à la taille
// réelle d'affichage : miniature dans le fil YouTube, pochette dans Spotify, carte formation).
// Contrôle bloquant (code 1, sauf --forcer) :
//   - chaque texte marqué titre/sous reste lisible en vignette (taille × échelle ≥ seuil) ;
//   - aucun texte n'en chevauche un autre ; aucun ne sort du cadre (ni de la zone sûre de la bannière) ;
//   - les polices sont bien chargées.
// Le JSON décrit le contenu ; voir exemples/ pour chaque type.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { lancerNavigateur, RACINE } from "../outils.mjs";
import { GABARITS, MIN_VIGNETTE } from "./gabarits.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const forcer = process.argv.includes("--forcer");
const [type, concept, fichier] = args;
const g = GABARITS[type];
if (!g || !fichier) {
  console.error("usage : generer.mjs <type> <concept> <fichier.json> [--forcer]\ntypes : " +
    Object.entries(GABARITS).map(([k, v]) => `${k} (${v.concepts.join(" ")})`).join(" · "));
  process.exit(2);
}
if (!g.concepts.includes(concept)) { console.error(`concept ${concept} inconnu pour ${type} (${g.concepts.join(", ")})`); process.exit(2); }

const d = JSON.parse(readFileSync(fichier, "utf8"));
const slug = d.slug || basename(fichier, ".json");
const html = g.rendu(concept, d);
const dossierPiece = join(ICI, "pieces", type);
mkdirSync(dossierPiece, { recursive: true });
const cheminHtml = join(dossierPiece, `${slug}-${concept}.html`);
writeFileSync(cheminHtml, html);

const sortie = join(RACINE, "_bmad-output", "packaging-v2", type);
mkdirSync(sortie, { recursive: true });
const png = join(sortie, `${slug}-${concept}.png`);

const nav = await lancerNavigateur();
let defauts = [];
try {
  const p = await nav.newPage();
  await p.setViewport({ width: g.w, height: g.h, deviceScaleFactor: g.echelle });
  await p.goto("file://" + cheminHtml, { waitUntil: "networkidle0" });
  await p.evaluate(() => Promise.all([...document.fonts].map((f) => f.load().catch(() => null))));
  await p.evaluate(() => document.fonts.ready);
  const polices = await p.evaluate(() => ['400 40px "Anton"', '400 40px "Bebas"', '900 40px "Inter"', '700 40px "Caveat"', 'italic 400 40px "Instrument"']
    .map((f) => [f, document.fonts.check(f)]));
  for (const [f, ok] of polices) if (!ok) defauts.push(`police non chargée : ${f}`);
  const imgs = await p.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src));
  for (const s of imgs) defauts.push(`photo introuvable : ${decodeURIComponent(s).split("/").pop()} (design/studio/visage/detoure/)`);

  defauts.push(...await p.evaluate(({ W, H, vignette, min, zone }) => {
    const k = vignette / W, out = [];
    // Rectangle d'ENCRE du texte (pas la boîte CSS, ni la hauteur de ligne de la police) :
    // ligne par ligne, la ligne de base est placée grâce aux métriques de la police, puis on garde
    // seulement la hauteur réellement occupée par les glyphes (canvas measureText).
    const ctx = document.createElement("canvas").getContext("2d");
    const boite = (el) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, acc = null;
      while ((n = w.nextNode())) {
        if (!n.textContent.trim()) continue;
        const cs = getComputedStyle(n.parentElement);
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = ctx.measureText(n.textContent.trim());
        const r = document.createRange(); r.selectNodeContents(n);
        for (const q of r.getClientRects()) {
          if (q.width < 1 || q.height < 1) continue;
          const k = q.height / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent); // échelle (transform)
          const base = q.top + m.fontBoundingBoxAscent * k;
          const t = base - m.actualBoundingBoxAscent * k, bas = base + m.actualBoundingBoxDescent * k;
          acc = acc ? { l: Math.min(acc.l, q.left), t: Math.min(acc.t, t), r: Math.max(acc.r, q.right), b: Math.max(acc.b, bas) } : { l: q.left, t, r: q.right, b: bas };
        }
      }
      return acc;
    };
    const els = [...document.querySelectorAll(".t")].map((el) => ({ el, role: el.dataset.role, b: boite(el), nom: el.textContent.trim().slice(0, 30) })).filter((x) => x.b);
    for (const x of els) {
      const fs = parseFloat(getComputedStyle(x.el).fontSize);
      const seuil = min[x.role] ?? 0;
      if (fs * k < seuil) out.push(`trop petit en vignette : « ${x.nom} » ${fs}px → ${(fs * k).toFixed(1)}px (min ${seuil})`);
      if (x.b.l < -1 || x.b.t < -1 || x.b.r > W + 1 || x.b.b > H + 1) out.push(`sort du cadre : « ${x.nom} »`);
      if (zone && x.el.dataset.zone === "sure" && (x.b.l < zone.x || x.b.t < zone.y || x.b.r > zone.x + zone.w || x.b.b > zone.y + zone.h))
        out.push(`hors zone sûre (bannière) : « ${x.nom} »`);
    }
    const m = 2;
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
      const a = els[i].b, b = els[j].b;
      if (els[i].el.contains(els[j].el) || els[j].el.contains(els[i].el)) continue;
      if (a.l < b.r - m && b.l < a.r - m && a.t < b.b - m && b.t < a.b - m) out.push(`chevauchement : « ${els[i].nom} » / « ${els[j].nom} »`);
    }
    return out;
  }, { W: g.w, H: g.h, vignette: g.vignette, min: MIN_VIGNETTE, zone: g.zone || null }));

  await p.screenshot({ path: png, type: "png" });
} finally { await nav.close(); }

const vignette = png.replace(/\.png$/, ".vignette.png");
await sharp(png).resize({ width: g.vignette }).png().toFile(vignette);

const rel = (f) => f.replace(RACINE + "/", "");
if (defauts.length) {
  console.error(`✗ ${type} ${concept} « ${slug} » : ${defauts.length} défaut(s)\n  - ${defauts.join("\n  - ")}`);
  console.error(`  rendu laissé pour inspection : ${rel(png)}`);
  if (!forcer) process.exit(1);
}
console.log(`✓ ${rel(png)} (${g.w * g.echelle}×${g.h * g.echelle})  ·  vignette ${rel(vignette)}`);
