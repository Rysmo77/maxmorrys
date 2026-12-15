#!/usr/bin/env node
// Rend les visuels de packaging v2 (hors charte, 15/12/2026) (miniatures YouTube, bannière, pochettes podcast, couvertures
// de formations) : HTML à taille fixe → PNG + vignette réduite pour juger la lisibilité.
//   node design/studio/packaging/rendre-packaging.mjs [filtre]
// Taille lue sur <html data-w data-h data-vignette>. Sortie : _bmad-output/packaging/<domaine>/.
// Les photos détourées de Max (design/studio/visage/detoure/) sont privées et jamais versionnées.
import { readdirSync, mkdirSync, statSync } from "node:fs";
import { join, relative, dirname, basename } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { lancerNavigateur, RACINE } from "../outils.mjs";

const ICI = join(RACINE, "design/studio/packaging-v2/pieces");
const SORTIE = join(RACINE, "_bmad-output/packaging-v2");
const filtre = process.argv[2] || "";
const fichiers = [];
(function parcourir(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) parcourir(p); else if (f.endsWith(".html")) fichiers.push(p); } })(ICI);
const nav = await lancerNavigateur();
for (const f of fichiers.filter((x) => x.includes(filtre)).sort()) {
  const page = await nav.newPage();
  await page.goto(pathToFileURL(f).href, { waitUntil: "networkidle0" });
  const { w, h, v } = await page.evaluate(() => ({ w: +document.documentElement.dataset.w, h: +document.documentElement.dataset.h, v: +(document.documentElement.dataset.vignette || 0) }));
  const echelle = w >= 2500 ? 1 : 2;
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.evaluate(async () => { await Promise.all(['80px "Anton"', '80px "Bebas"', '80px "Archivo Black"', '80px "Instrument"', 'italic 80px "Instrument"', '700 80px "Caveat"', '800 40px "Inter"'].map((x) => document.fonts.load(x))); await document.fonts.ready; });
  const ok = await page.evaluate(() => ['80px "Anton"', '80px "Bebas"', '800 40px "Inter"', '700 80px "Caveat"'].every((x) => document.fonts.check(x)));
  if (!ok) throw new Error("polices non chargées : " + f);
  const rel = relative(ICI, f).replace(/\.html$/, "");
  const dest = join(SORTIE, rel + ".png"); mkdirSync(dirname(dest), { recursive: true });
  const png = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: w, height: h } });
  await sharp(png).png().toFile(dest);
  if (v) await sharp(png).resize({ width: v }).png().toFile(dest.replace(/\.png$/, `.vignette-${v}.png`));
  console.log("✔", relative(RACINE, dest), `${w}×${h}`);
  await page.close();
}
await nav.close();
