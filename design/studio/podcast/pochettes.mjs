#!/usr/bin/env node
/* POCHETTES DU PODCAST — 3 propositions, 3000 × 3000 (Spotify, Apple Podcasts).

       node design/studio/podcast/pochettes.mjs

   Rendu par Chrome sans écran (même lanceur que le studio) : page de 1500 × 1500 px à l'échelle 2.
   Charte DS produit (jetons et polices de design/studio/socle/marque.css), directions retenues par
   Max le 15/12/2026 : A Éditorial et D Carnet. Lisible à 300 px : nom en très grand, contraste AA,
   aucun emoji. Photo : le portrait PUBLIC du kit de marque (déjà sur le site), jamais la sélection
   privée de design/studio/visage/.

   Sorties : _bmad-output/podcast/pochettes/<lettre>.png (3000 × 3000) et .jpg (Spotify accepte JPEG/PNG). */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import { lancerNavigateur } from "../outils.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = resolve(ICI, "../../..");
const SORTIE = join(RACINE, "_bmad-output/podcast/pochettes");
mkdirSync(SORTIE, { recursive: true });
const PORTRAIT = pathToFileURL(join(RACINE, "Max-Morrys_BrandKit_Complet/08_Sources_Reference/Max-Morrys_portrait_original_1086.png")).href;
const LOGO = pathToFileURL(join(RACINE, "public/icone-mm.png")).href;

const base = `
  <link rel="stylesheet" href="../socle/marque.css">
  <style>
    html, body { margin: 0; width: 1500px; height: 1500px; overflow: hidden; }
    body { position: relative; font-family: var(--f-body); color: var(--ink); }
    .mono { font-family: var(--f-mono); letter-spacing: .14em; text-transform: uppercase; }
    .disp { font-family: var(--f-display); font-weight: 900; letter-spacing: -.02em; line-height: .92; }
    .logo { display: flex; align-items: center; gap: 22px; font-family: var(--f-display); font-weight: 700; font-size: 46px; }
    .logo span.p { width: 84px; height: 84px; border-radius: 22px; background: #fff; display: grid; place-items: center; box-shadow: 0 6px 20px rgba(14,17,22,.12); }
    .logo img { width: 70px; height: 70px; }
  </style>`;

const pages = {
  // A — Éditorial, photo : « Ceux qui construisent »
  a: `<!doctype html><html lang="fr"><head><meta charset="utf-8">${base}<style>
    body { background: #FFFFFF; }
    .cadre { position: absolute; inset: 60px; border-top: 10px solid var(--ink); border-bottom: 4px solid var(--ink); }
    .folio { position: absolute; top: 34px; left: 0; right: 0; display: flex; justify-content: space-between; font-size: 34px; }
    .titre { position: absolute; left: 0; top: 130px; font-size: 172px; white-space: nowrap; }
    .titre em { font-style: normal; color: var(--mm-bleu); }
    .photo { position: absolute; right: 0; top: 560px; width: 600px; height: 690px; overflow: hidden; background: #F5F7F9; }
    .photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 28%; }
    .gauche { position: absolute; left: 0; top: 600px; width: 700px; }
    .sous { font-size: 58px; line-height: 1.22; font-weight: 600; }
    .arc { margin-top: 50px; width: 520px; height: 14px; border-radius: 99px; background: linear-gradient(90deg,#0057BC,#6C23DD,#FF6E7F,#F38B0A,#02AC9C); }
    .tag { margin-top: 44px; font-size: 34px; color: var(--mm-bleu); }
    .bas { position: absolute; left: 0; right: 0; bottom: 34px; display: flex; justify-content: space-between; align-items: center; font-size: 32px; }
  </style></head><body><div class="cadre">
    <div class="folio mono"><span>Le podcast</span><span>Marketing · IA · Business</span></div>
    <div class="titre disp">Ceux qui<br><em>construisent</em></div>
    <div class="gauche"><div class="sous">Apprendre de ceux qui bâtissent, en Afrique et ailleurs.</div><div class="arc"></div><div class="tag mono">Le podcast de Max-Morrys</div></div>
    <div class="photo"><img src="${PORTRAIT}" alt=""></div>
    <div class="bas"><div class="logo"><span class="p"><img src="${LOGO}" alt=""></span>Max-Morrys</div><span class="mono">maxmorrys.me</span></div>
  </div></body></html>`,

  // B — Éditorial typographique : « Le Podcast du Marketing »
  b: `<!doctype html><html lang="fr"><head><meta charset="utf-8">${base}<style>
    body { background: #0057BC; color: #fff; }
    .haut { position: absolute; top: 90px; left: 110px; right: 110px; display: flex; justify-content: space-between; font-size: 36px; color: #D2E4FF; border-bottom: 4px solid rgba(255,255,255,.5); padding-bottom: 34px; }
    .titre { position: absolute; left: 110px; top: 300px; font-size: 188px; color: #fff; white-space: nowrap; }
    .titre span { color: #FFB24D; }
    .sous { position: absolute; left: 110px; top: 1030px; width: 1150px; font-size: 58px; line-height: 1.3; color: #EAF2FF; font-weight: 500; }
    .bas { position: absolute; left: 110px; right: 110px; bottom: 90px; display: flex; justify-content: space-between; align-items: center; font-size: 34px; color: #fff; }
    .rond { position: absolute; right: -220px; top: -220px; width: 720px; height: 720px; border-radius: 50%; background: radial-gradient(circle at 40% 40%, rgba(255,110,127,.55), rgba(108,35,221,0) 70%); }
  </style></head><body>
    <div class="rond"></div>
    <div class="haut mono"><span>Podcast</span><span>Max-Morrys</span></div>
    <div class="titre disp">Le Podcast<br>du <span>Marketing</span></div>
    <div class="sous">Marketing digital, IA et business en Afrique francophone. Sans jargon.</div>
    <div class="bas"><div class="logo"><span class="p"><img src="${LOGO}" alt=""></span>Max-Morrys</div><span class="mono">maxmorrys.me</span></div>
  </body></html>`,

  // C — Carnet : « Le Labo Max-Morrys »
  c: `<!doctype html><html lang="fr"><head><meta charset="utf-8">${base}<style>
    body { background-color: #FFFBF4; background-image: linear-gradient(#E9E3D6 2px, transparent 2px), linear-gradient(90deg, #E9E3D6 2px, transparent 2px); background-size: 75px 75px; }
    .liseret { position: absolute; left: 0; right: 0; height: 46px; background: repeating-linear-gradient(90deg, #F38B0A 0 46px, #FFFBF4 46px 60px, #02AC9C 60px 106px, #FFFBF4 106px 120px); }
    .liseret.h { top: 0; } .liseret.b { bottom: 0; }
    .etiq { position: absolute; left: 120px; top: 170px; font-size: 40px; color: #8A4B00; }
    .titre { position: absolute; left: 110px; top: 250px; font-size: 210px; white-space: nowrap; }
    .surl { background: linear-gradient(transparent 58%, rgba(243,139,10,.45) 58%, rgba(243,139,10,.45) 92%, transparent 92%); }
    .polaroid { position: absolute; right: 120px; bottom: 170px; width: 440px; padding: 24px 24px 90px; background: #fff; box-shadow: 0 18px 40px rgba(14,17,22,.18); transform: rotate(4deg); }
    .polaroid img { width: 100%; height: 440px; object-fit: cover; object-position: 50% 28%; display: block; }
    .scotch { position: absolute; top: -26px; left: 160px; width: 160px; height: 52px; background: rgba(108,35,221,.28); transform: rotate(-6deg); }
    .sous { position: absolute; left: 120px; top: 830px; width: 760px; font-size: 58px; line-height: 1.3; font-weight: 600; }
    .fleche { position: absolute; left: 520px; top: 1110px; width: 300px; }
    .bas { position: absolute; left: 120px; bottom: 110px; }
  </style></head><body>
    <div class="liseret h"></div><div class="liseret b"></div>
    <div class="etiq mono">Le podcast · on teste, on apprend</div>
    <div class="titre disp">Le <span class="surl">Labo</span><br>Max-Morrys</div>
    <div class="sous">Outils, IA, méthodes : ce qui marche vraiment pour ton business.</div>
    <svg class="fleche" viewBox="0 0 300 160" fill="none" stroke="#0057BC" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 40 C 90 150, 190 150, 270 70"/><path d="M228 66 L 272 68 L 262 110"/></svg>
    <div class="polaroid"><div class="scotch"></div><img src="${PORTRAIT}" alt=""></div>
    <div class="bas"><div class="logo"><span class="p"><img src="${LOGO}" alt=""></span>Max-Morrys</div></div>
  </body></html>`,
};

const nav = await lancerNavigateur();
try {
  for (const [k, html] of Object.entries(pages)) {
    const f = join(ICI, `pochette-${k}.html`);
    writeFileSync(f, html);
    const page = await nav.newPage();
    await page.setViewport({ width: 1500, height: 1500, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(f).href, { waitUntil: "networkidle0" });
    // Les faces ne se chargent qu'à l'usage : on force celles qu'on vérifie.
    await page.evaluate(async () => {
      await Promise.all(['900 80px "Fraunces"', '600 40px "Schibsted Grotesk"', '400 40px "JetBrains Mono"'].map((f) => document.fonts.load(f)));
      await document.fonts.ready;
    });
    const ok = await page.evaluate(() => document.fonts.check('900 80px "Fraunces"') && document.fonts.check('600 40px "Schibsted Grotesk"'));
    if (!ok) throw new Error(`polices non chargées pour la pochette ${k}`);
    const png = await page.screenshot({ type: "png" });
    await page.close();
    writeFileSync(join(SORTIE, `${k}.png`), png);
    await sharp(png).jpeg({ quality: 92 }).toFile(join(SORTIE, `${k}.jpg`));
    console.log(`✔ ${join("_bmad-output/podcast/pochettes", k)}.png (3000 × 3000)`);
  }
} finally {
  await nav.close();
}
