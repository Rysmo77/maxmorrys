#!/usr/bin/env node
/* CARROUSELS PANORAMIQUES — un carrousel conçu comme UNE bande, découpée en slides.

     node design/studio/directions/carrousel-panorama.mjs <script.json>            # écrit les HTML
     node design/studio/directions/carrousel-panorama.mjs <script.json> --rendre   # … PNG + bande entière

   Demande de Max (15/12/2026) : « des carrousels plus immersifs, où on sent qu'on passe d'une
   slide à l'autre » et « plus de couleurs, en restant sobre ». Directions retenues : A editorial
   (« le Journal ») et D carnet (« l'Atelier ») — règles : directions-artistiques.md (Salimata).

   Le principe : la bande fait N × 1080 px. Chaque slide est une page 1080 × 1350 qui montre sa
   fenêtre de la bande (translateX). Ce qui court sur toute la bande est donc parfaitement continu :
     - des champs de couleur pâle dont les frontières tombent AU MILIEU des slides (on voit
       toujours arriver la couleur suivante sur le bord droit) ;
     - un fil conducteur (filet éditorial ou trait de crayon) qui traverse tout, avec un repère
       numéroté par slide, et qui se referme sur la dernière ;
     - à chaque coupure, un élément À CHEVAL (photo, pastille, glyphe du DS) : la moitié sur une
       slide, la moitié sur la suivante.
   Les TEXTES, eux, n'appartiennent qu'à leur slide (zone 110-860 px de haut, marges 80 px) :
   un texte qui déborderait de sa slide est refusé par le vérificateur (« déborde du canevas »).

   Palette (DS produit uniquement) : 1 teinte dominante = le territoire, 1 ou 2 accents qui
   alternent de slide en slide ; fonds clairs ou papier ; 3 teintes au plus par slide.

   Script JSON :
   { "slug", "direction": "editorial"|"carnet", "territoire", "accents": ["informe","digitalise"],
     "rubrique", "sources": [...],
     "slides": [ { "type": "couverture"|"etape"|"chiffre"|"liste"|"barres"|"lecon"|"fin", … } ],
     "story": { "titre", "chapo", "points": [...] }, "reel": { "titre", "sur" } }
   Un mot entre [crochets] prend la teinte (surligneur en carnet). */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { MM_ICONS } from "../../../src/design-system/icons.ts";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = resolve(ICI, "../../..");
const W = 1080, H = 1350;

// ── Palette du DS produit (tokens.generated.ts) : fort, texte AA sur clair, pâle 1 et 2 ──────
const P = {
  forme: { fort: "#0057BC", texte: "#0057BC", pale: "#D6E8FF", pale2: "#E4D8FF" },
  informe: { fort: "#F38B0A", texte: "#A35400", pale: "#FFE6BC", pale2: "#FFD2D6" },
  transforme: { fort: "#6C23DD", texte: "#5B1BC0", pale: "#E5D8FF", pale2: "#D2E4FF" },
  digitalise: { fort: "#02AC9C", texte: "#00756A", pale: "#BEF2EA", pale2: "#D8ECFF" },
  corail: { fort: "#FF6E7F", texte: "#B4243A", pale: "#FFD2D6", pale2: "#FFE6BC" },
};

const fr = (t) => String(t ?? "").replace(/ ([:?;!»])/g, " $1").replace(/« /g, "« ")
  .replace(/(\d) (?=\d{3}\b)/g, "$1 ").replace(/(\d) (F|%|M\$|Md\$|\$)/g, "$1 $2");
const esc = (t) => fr(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const marquer = (t, dir) => esc(t).replace(/\[([^\]]+)\]/g, (_, m) =>
  dir === "carnet" ? `<span class="ca-surligne">${m}</span>` : `<span class="pa-accent">${m}</span>`);

const glyphe = (nom, taille, trait) => {
  const g = MM_ICONS[nom]; if (!g) throw new Error(`glyphe inconnu : ${nom}`);
  const w = g.w ?? 2.2;
  const parts = [
    ...(g.p || []).map((d) => `<path d="${d}"/>`),
    ...(g.c || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`),
    ...(g.r || []).map(([x, y, ww, h, rx]) => `<rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="${rx}"/>`),
  ].join("");
  return `<svg width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="${trait}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${parts}</svg>`;
};

// ── Lecture du script ───────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const fichierScript = args.find((a) => !a.startsWith("--"));
if (!fichierScript) { console.error("usage : node design/studio/directions/carrousel-panorama.mjs <script.json> [--rendre]"); process.exit(2); }
const S = JSON.parse(readFileSync(fichierScript, "utf8"));
const DIR = S.direction;
if (!["editorial", "carnet"].includes(DIR)) throw new Error(`direction « ${DIR} » : seules editorial et carnet sont retenues (Max, 15/12/2026)`);
const DOM = P[S.territoire];
if (!DOM) throw new Error(`territoire inconnu : ${S.territoire}`);
const ACC = (S.accents || []).map((a) => { if (!P[a]) throw new Error(`accent inconnu : ${a}`); return P[a]; });
if (ACC.length < 1 || ACC.length > 2) throw new Error("1 ou 2 teintes d'accent (sobriété : 3 teintes au plus par slide)");
const N = S.slides.length;
if (N < 3 || N > 10) throw new Error("3 à 10 slides");
// Couleur de chaque slide : dominante, accent 1, dominante, accent 2…
const couleurDe = (i) => (i % 2 === 0 ? DOM : ACC[(i >> 1) % ACC.length]);
const DOSSIER = join(ICI, "panoramas", S.slug);
const SORTIE = join(RACINE, "_bmad-output/growth/panoramas", S.slug);
// Pages dans directions/panoramas/<slug>/<pièce>/ : quatre niveaux sous design/studio.
const SOCLE = "../../../../socle/marque.css";
const LOGO = "../../../../../../public/icone-mm.png";
const media = (id) => (id ? `../../../../medias/${id}.jpg` : "");

// ── La bande : ce qui court sur toutes les slides ─────────────────────────────────────────
const BANDE = N * W;
const yFil = 1150;
function champs() {
  // Frontières des champs au milieu des slides (x = k·1080 + 700) : la couleur suivante arrive.
  let h = "";
  for (let i = 0; i < N; i++) {
    const x0 = i === 0 ? 0 : (i - 1) * W + 700, x1 = i === N - 1 ? BANDE : i * W + 700;
    const c = couleurDe(i);
    const fond = DIR === "carnet"
      ? `linear-gradient(180deg, color-mix(in srgb, ${c.pale} 55%, #fff) 0%, color-mix(in srgb, ${c.pale} 35%, #fff) 100%)`
      : `linear-gradient(180deg, #fff 0 64%, ${c.pale} 64% 100%)`;
    h += `<div class="pa-champ" style="left:${x0}px; width:${x1 - x0}px; background:${fond}"></div>`;
  }
  if (DIR === "carnet") h += `<div class="pa-quadrillage" style="width:${BANDE}px"></div>`;
  return h;
}
function fil() {
  // Le fil : une courbe douce d'un bout à l'autre, en dégradé des teintes du carrousel.
  const stops = S.slides.map((_, i) => `<stop offset="${(i / Math.max(1, N - 1)).toFixed(3)}" stop-color="${couleurDe(i).fort}"/>`).join("");
  let d = `M 60 ${yFil}`;
  for (let i = 0; i < N; i++) {
    const xm = i * W + 540, amp = DIR === "carnet" ? (i % 2 ? 46 : -46) : 0;
    d += ` C ${xm - 300} ${yFil + amp}, ${xm - 200} ${yFil + amp}, ${xm} ${yFil}`;
  }
  const fin = (N - 1) * W + 860;
  d += ` S ${fin - 120} ${yFil}, ${fin} ${yFil}`;
  const trait = DIR === "carnet"
    ? `stroke-width="9" stroke-dasharray="2 22" stroke-linecap="round"`
    : `stroke-width="6"`;
  let reperes = "";
  for (let i = 0; i < N; i++) {
    const x = i * W + 540, c = couleurDe(i);
    reperes += DIR === "carnet"
      ? `<circle cx="${x}" cy="${yFil}" r="40" fill="#fff" stroke="${c.fort}" stroke-width="7"/>`
      : `<rect x="${x - 38}" y="${yFil - 38}" width="76" height="76" fill="${c.fort}"/>`;
  }
  // Fermeture du fil sur la dernière slide : un sceau plein et une coche.
  const sceau = `<circle cx="${fin + 48}" cy="${yFil}" r="48" fill="${DOM.fort}"/>`;
  return `<svg class="pa-fil" width="${BANDE}" height="${H}" viewBox="0 0 ${BANDE} ${H}" aria-hidden="true" data-recouvre>
<defs><linearGradient id="fil" x1="0" x2="${BANDE}" y1="0" y2="0" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
<path d="${d}" fill="none" stroke="url(#fil)" ${trait}/>${reperes}${sceau}</svg>
<div class="pa-coche" style="left:${fin + 24}px; top:${yFil - 24}px">${glyphe("check", 48, "#fff")}</div>`;
}
function aCheval() {
  // Un élément à cheval sur chaque coupure, dans la bande basse (880-1290 px) : la moitié de
  // chaque côté. Photo si le script en donne une pour cette coupure, sinon pastille + glyphe.
  let h = "";
  for (let k = 1; k < N; k++) {
    const x = k * W, cut = (S.coupures || {})[k] || {};
    const c = couleurDe(k);
    if (cut.photo) {
      const larg = 500, haut = 330, rot = DIR === "carnet" ? (k % 2 ? -4 : 3) : 0;
      h += DIR === "carnet"
        ? `<figure class="pa-polaroid" data-recouvre style="left:${x - larg / 2}px; top:900px; width:${larg}px; transform:rotate(${rot}deg)"><img src="${media(cut.photo)}" alt="" style="height:${haut}px; object-position:${cut.cadre || "50% 50%"}"><span class="ca-scotch"></span></figure>`
        : `<figure class="pa-photo" data-recouvre style="left:${x - larg / 2}px; top:890px; width:${larg}px; height:${haut + 40}px; border-color:${c.fort}"><img src="${media(cut.photo)}" alt="" style="object-position:${cut.cadre || "50% 50%"}"></figure>`;
    } else {
      const g = cut.glyphe || ["send", "target", "zap", "bars", "globe", "store", "sparkles", "route"][k % 8];
      h += DIR === "carnet"
        ? `<div class="pa-pastille pa-pastille--carnet" style="left:${x - 110}px; top:930px; border-color:${c.fort}; transform:rotate(${k % 2 ? -8 : 6}deg)">${glyphe(g, 96, c.fort)}</div>`
        : `<div class="pa-pastille" style="left:${x - 120}px; top:920px; background:${c.pale}; border-color:${c.fort}">${glyphe(g, 104, c.texte)}</div>`;
    }
  }
  return h;
}

// ── Le texte de chaque slide (n'appartient qu'à elle) ─────────────────────────────────────
function entete(i, s) {
  const c = couleurDe(i);
  const num = `${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
  if (DIR === "editorial") {
    return `<header class="calque pa-tete"><span class="pa-folio">${esc(i === 0 ? S.rubrique : s.folio || S.rubrique)}</span><span class="pa-folio" style="color:${c.texte}">${num}</span></header>`;
  }
  return `<header class="calque pa-tete pa-tete--carnet"><span class="sourcil" style="color:${c.texte}">${esc(i === 0 ? S.rubrique : s.folio || S.rubrique)} · ${num}</span></header>`;
}
function corpsSlide(i, s) {
  const c = couleurDe(i);
  const t = (x, cls = "") => `<p class="pa-corps ${cls}">${marquer(x, DIR)}</p>`;
  const titre = (x, cls = "") => `<h2 class="pa-titre ${cls}">${marquer(x, DIR)}</h2>`;
  const src = s.source ? `<p class="pa-source">Source · ${esc(s.source)}</p>` : "";
  switch (s.type) {
    case "couverture":
      return `<section class="calque pa-zone" style="--c:${c.texte}">
  <h1 class="pa-titre pa-titre--une">${marquer(s.titre, DIR)}</h1>
  ${s.chapo ? t(s.chapo, "pa-chapo") : ""}
  ${s.glisse !== false ? `<p class="pa-glisse" style="color:${c.texte}">Glisse →</p>` : ""}
</section>`;
    case "etape":
      return `<section class="calque pa-zone" style="--c:${c.texte}">
  <p class="pa-numero" style="color:${c.texte}">${esc(s.numero)}</p>
  ${titre(s.titre)}
  ${t(s.corps)}
  ${s.note ? `<p class="pa-note" style="color:${c.texte}">${esc(s.note)}</p>` : ""}
</section>`;
    case "chiffre":
      return `<section class="calque pa-zone" style="--c:${c.texte}">
  <p class="pa-chiffre" style="color:${c.texte}; font-size:${String(s.chiffre).length > 5 ? 168 : 210}px">${esc(s.chiffre)}</p>
  ${titre(s.titre, "pa-titre--sous")}
  ${s.corps ? t(s.corps) : ""}
  ${src}
</section>`;
    case "liste":
      return `<section class="calque pa-zone" style="--c:${c.texte}">
  ${titre(s.titre)}
  <ol class="pa-liste">${s.items.map(([a, b], j) => `<li><span class="pa-puce" style="color:${c.texte}">${j + 1}</span><div><p class="pa-item">${marquer(a, DIR)}</p><p class="pa-corps pa-corps--petit">${esc(b)}</p></div></li>`).join("")}</ol>
  ${src}
</section>`;
    case "barres": {
      const max = Math.max(...s.barres.map((b) => b.valeur));
      return `<section class="calque pa-zone" style="--c:${c.texte}">
  ${titre(s.titre)}
  <div class="pa-barres">${s.barres.map((b, j) => `<div class="pa-barre-ligne"><p class="pa-item">${esc(b.label)}</p><div class="pa-barre-piste"><div class="pa-barre" style="width:${Math.round((b.valeur / max) * 100)}%; background:${j === 0 ? c.fort : `color-mix(in srgb, ${c.fort} ${70 - j * 18}%, #fff)`}"></div></div><p class="pa-valeur" style="color:${c.texte}">${esc(b.affiche)}</p></div>`).join("")}</div>
  ${src}
</section>`;
    }
    case "lecon":
      return `<section class="calque pa-zone" style="--c:${c.texte}">
  ${s.etiquette && s.etiquette !== s.folio ? `<p class="pa-etiquette" style="color:${c.texte}">${esc(s.etiquette)}</p>` : ""}
  <p class="pa-citation">${marquer(s.texte, DIR)}</p>
  ${s.corps ? t(s.corps) : ""}
</section>`;
    case "fin":
      return `<section class="calque pa-zone" style="--c:${c.texte}">
  ${titre(s.titre, "pa-titre--une")}
  ${s.corps ? t(s.corps) : ""}
  ${s.cta ? `<p class="pa-cta" style="border-color:${DOM.fort}">${esc(s.cta)}</p>` : ""}
</section>
<footer class="calque pa-marque"><span class="pastille"><img src="${LOGO}" alt=""></span><span class="nom-marque">Max-Morrys</span></footer>`;
    default: throw new Error(`type de slide inconnu : ${s.type}`);
  }
}

const STYLE = `
.pa-bande { position: absolute; left: 0; top: 0; height: ${H}px; width: ${BANDE}px; }
.pa-champ { position: absolute; top: 0; height: ${H}px; }
.pa-quadrillage { position: absolute; left: 0; top: 0; height: ${H}px;
  background: repeating-linear-gradient(0deg, transparent 0 53px, rgba(14,17,22,.06) 53px 55px),
              repeating-linear-gradient(90deg, transparent 0 53px, rgba(14,17,22,.06) 53px 55px); }
.pa-fil { position: absolute; left: 0; top: 0; }
.pa-coche { position: absolute; width: 48px; height: 48px; }
.pa-photo { position: absolute; border: 6px solid; overflow: hidden; box-shadow: 0 14px 40px rgba(14,17,22,.18); }
.pa-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pa-polaroid { position: absolute; background: #fff; padding: 20px 20px 64px; box-shadow: 0 12px 32px rgba(14,17,22,.18); }
.pa-polaroid img { width: 100%; object-fit: cover; display: block; }
.pa-pastille { position: absolute; width: 240px; height: 240px; display: grid; place-items: center; border: 6px solid; }
.pa-pastille--carnet { width: 220px; height: 220px; border-radius: 50%; background: #fff; border: 7px dashed; }
.pa-tete { left: 80px; right: 80px; top: 70px; display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 16px; border-bottom: 5px solid var(--ink); }
.pa-tete--carnet { border-bottom: 0; }
.pa-folio { font-family: var(--f-mono); font-weight: 700; font-size: 36px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink); }
.pa-zone { left: 80px; top: 180px; width: 920px; max-height: 680px; }
.pa-titre { font-family: var(--f-display); font-weight: 900; font-size: 84px; line-height: 1.02; letter-spacing: -0.025em; color: var(--ink); text-wrap: balance; }
.pa-titre--une { font-size: 112px; }
.pa-titre--sous { font-size: 64px; margin-top: 28px; }
.pa-accent { color: var(--c); }
.pa-chapo { margin-top: 34px; font-size: 44px; }
.pa-corps { font-family: var(--f-body); font-size: 42px; line-height: 1.32; color: var(--ink-2); margin-top: 26px; text-wrap: pretty; }
.pa-corps--petit { font-size: 36px; margin-top: 6px; }
.pa-glisse { margin-top: 40px; font-family: var(--f-mono); font-weight: 700; font-size: 38px; letter-spacing: .12em; text-transform: uppercase; }
.pa-numero { font-family: var(--f-display); font-weight: 900; font-size: 168px; line-height: .9; letter-spacing: -0.04em; }
.pa-note { margin-top: 26px; font-family: var(--f-mono); font-weight: 700; font-size: 36px; letter-spacing: .1em; text-transform: uppercase; }
.pa-chiffre { font-family: var(--f-display); font-weight: 900; font-size: 210px; line-height: 1; letter-spacing: -0.04em; white-space: nowrap; }
.pa-source { margin-top: 22px; font-family: var(--f-mono); font-size: 36px; letter-spacing: .04em; color: var(--ink-2); }
.pa-liste { list-style: none; margin-top: 24px; display: grid; gap: 22px; }
.pa-liste li { display: grid; grid-template-columns: 84px 1fr; gap: 18px; padding-top: 18px; border-top: 2px solid var(--line); }
.pa-puce { font-family: var(--f-display); font-weight: 900; font-size: 72px; line-height: .9; }
.pa-item { font-family: var(--f-display); font-weight: 700; font-size: 48px; line-height: 1.08; color: var(--ink); }
.pa-barres { margin-top: 22px; display: grid; gap: 18px; }
.pa-barre-ligne { display: grid; grid-template-columns: 1fr 200px; grid-template-areas: 'nom valeur' 'piste piste'; gap: 8px 16px; align-items: baseline; }
.pa-barre-ligne .pa-item { grid-area: nom; } .pa-barre-ligne .pa-valeur { grid-area: valeur; text-align: right; } .pa-barre-ligne .pa-barre-piste { grid-area: piste; }
.pa-barre-piste { height: 36px; background: rgba(14,17,22,.06); }
.pa-barre { height: 100%; }
.pa-valeur { font-family: var(--f-mono); font-weight: 700; font-size: 36px; }
.pa-etiquette { font-family: var(--f-mono); font-weight: 700; font-size: 36px; letter-spacing: .14em; text-transform: uppercase; }
.pa-citation { margin-top: 0; font-family: var(--f-display); font-weight: 700; font-size: 76px; line-height: 1.1; letter-spacing: -0.02em; color: var(--ink); text-wrap: balance; }
.pa-cta { margin-top: 36px; font-family: var(--f-body); font-weight: 700; font-size: 44px; color: var(--ink); padding-top: 22px; border-top: 6px solid; }
.pa-marque { left: 80px; top: 790px; display: flex; gap: 18px; align-items: center; }
.pa-marque .pastille { width: 64px; height: 64px; border-radius: 18px; }
.pa-marque .pastille img { width: 54px; height: 54px; }
.pa-marque .nom-marque { font-size: 38px; }
.dir-carnet .pa-titre { font-size: 90px; }
.dir-carnet .pa-titre--une { font-size: 108px; }
.dir-carnet .pa-numero { transform: rotate(-4deg); transform-origin: left bottom; }
.nom-marque, .ca-surligne, .pa-accent { white-space: nowrap; }
`;

const page = (fmt, classe, corps) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${esc(S.slug)} — ${fmt}</title>
<link rel="stylesheet" href="${SOCLE}">
<link rel="stylesheet" href="../../../${DIR}/direction.css">
<style>${STYLE}</style>
</head>
<body class="format-${fmt} t-${S.territoire} dir-${DIR} ${classe}" data-duree="1" data-affiche="0.50" data-standard="libre" data-direction="${DIR}" data-cible="${fmt === "story" ? "reel" : "marges"}">
${corps}
</body>
</html>
`;

function slideHtml(i) {
  return page("feed", "", `<div class="pa-bande" data-recouvre style="transform:translateX(-${i * W}px)">
${champs()}
${fil()}
${aCheval()}
</div>
${entete(i, S.slides[i])}
${corpsSlide(i, S.slides[i])}`);
}

// Story et couverture de Reel assorties (1080 × 1920) : même palette, même fil, une seule vue.
const photoSujet = () => { const c = Object.values(S.coupures || {}).find((x) => x.photo); return c ? c : null; };
const filVue = (y) => { const cs = [DOM, ...ACC]; const stops = cs.map((c, i) => `<stop offset="${(i / Math.max(1, cs.length - 1)).toFixed(2)}" stop-color="${c.fort}"/>`).join("");
  return `<svg style="position:absolute; left:0; top:${y - 60}px" width="1080" height="120" viewBox="0 0 1080 120" aria-hidden="true" data-recouvre><defs><linearGradient id="fv" x1="0" x2="1" y1="0" y2="0">${stops}</linearGradient></defs><path d="M 0 60 C 260 ${DIR === "carnet" ? 10 : 60}, 520 ${DIR === "carnet" ? 110 : 60}, 1080 60" fill="none" stroke="url(#fv)" ${DIR === "carnet" ? 'stroke-width="9" stroke-dasharray="2 22" stroke-linecap="round"' : 'stroke-width="6"'}/>${cs.map((c, i) => DIR === "carnet" ? `<circle cx="${200 + i * 340}" cy="60" r="30" fill="#fff" stroke="${c.fort}" stroke-width="7"/>` : `<rect x="${172 + i * 340}" y="32" width="56" height="56" fill="${c.fort}"/>`).join("")}</svg>`; };
const photoVue = (y, h) => { const ph = photoSujet(); if (!ph) return ""; return DIR === "carnet"
  ? `<figure class="pa-polaroid" data-recouvre style="left:120px; top:${y}px; width:840px; transform:rotate(-2deg)"><img src="${media(ph.photo)}" alt="" style="height:${h}px; object-position:${ph.cadre || "50% 50%"}"><span class="ca-scotch"></span></figure>`
  : `<figure class="pa-photo" data-recouvre style="left:80px; top:${y}px; width:920px; height:${h}px; border-color:${DOM.fort}"><img src="${media(ph.photo)}" alt="" style="object-position:${ph.cadre || "50% 50%"}"></figure>`; };
function storyHtml() {
  const st = S.story; if (!st) return null;
  const cs = [DOM, ...ACC];
  const bandes = cs.map((c, i) => `<div style="position:absolute; left:0; right:0; top:${960 + i * 140}px; height:140px; background:${DIR === "carnet" ? `color-mix(in srgb, ${c.pale} 70%, #fff)` : c.pale}"></div>`).join("");
  return page("story", "", `<div class="pa-champ" style="left:0; width:1080px; height:1920px; background:#fff"></div>${DIR === "carnet" ? `<div class="pa-quadrillage" style="width:1080px; height:1920px"></div>` : ""}
${bandes}
<header class="calque pa-tete" style="top:250px; right:260px"><span class="pa-folio">${esc(S.rubrique)}</span></header>
<section class="calque" style="left:80px; top:360px; width:780px; --c:${DOM.texte}">
  <h1 class="pa-titre pa-titre--une" style="font-size:104px">${marquer(st.titre, DIR)}</h1>
  ${st.chapo ? `<p class="pa-corps pa-chapo">${esc(st.chapo)}</p>` : ""}
</section>
${filVue(900)}
${photoVue(1450, 330)}
<ol class="calque pa-liste" style="left:80px; top:975px; width:780px; gap:22px">${(st.points || []).map((p, j) => `<li style="border:0; padding-top:0; min-height:118px; align-items:center; margin:0"><span class="pa-puce" style="color:${cs[j % cs.length].texte}">${j + 1}</span><p class="pa-item" style="font-size:46px">${esc(p)}</p></li>`).join("")}</ol>`);
}
function reelHtml() {
  const r = S.reel; if (!r) return null;
  return page("story", "", `<div class="pa-champ" style="left:0; width:1080px; height:1920px; background:${DIR === "carnet" ? "#fff" : `linear-gradient(180deg, #fff 0 50%, ${DOM.pale} 50% 100%)`}"></div>${DIR === "carnet" ? `<div class="pa-quadrillage" style="width:1080px; height:1920px"></div>` : ""}
<header class="calque pa-tete" style="top:250px; right:260px"><span class="pa-marque" style="position:static"><span class="pastille"><img src="${LOGO}" alt=""></span><span class="pa-folio">${esc(r.sur || S.rubrique)}</span></span><span class="pa-folio" style="color:${DOM.texte}">Reel</span></header>
<section class="calque" style="left:80px; top:400px; width:780px; --c:${DOM.texte}">
  <h1 class="pa-titre pa-titre--une" style="font-size:116px">${marquer(r.titre, DIR)}</h1>
</section>
${filVue(1010)}
${photoVue(1100, 560)}`);
}

// ── Écriture, rendu, bande entière ────────────────────────────────────────────────────────
mkdirSync(join(DOSSIER, "carrousel"), { recursive: true });
const fichiers = [];
for (let i = 0; i < N; i++) {
  const f = join(DOSSIER, "carrousel", `feed-${i + 1}.html`);
  writeFileSync(f, slideHtml(i)); fichiers.push(["carrousel", f]);
}
for (const [piece, html] of [["story", storyHtml()], ["reel", reelHtml()]]) {
  if (!html) continue;
  mkdirSync(join(DOSSIER, piece), { recursive: true });
  const f = join(DOSSIER, piece, "story.html"); writeFileSync(f, html); fichiers.push([piece, f]);
}
console.log(`${fichiers.length} pages écrites dans ${DOSSIER}`);

if (args.includes("--rendre")) {
  let echecs = 0;
  for (const [piece, f] of fichiers) {
    try {
      execFileSync("node", [join(ICI, "..", "rendre.mjs"), f, "--fixe", "--sortie", join(SORTIE, piece)], { stdio: "pipe" });
      console.log(`✔ ${piece}/${basename(f)}`);
    } catch (e) {
      echecs++;
      console.error(`✖ ${piece}/${basename(f)}\n${String(e.stdout || "")}${String(e.stderr || "")}`.slice(0, 2500));
    }
  }
  if (!echecs) {
    const slides = Array.from({ length: N }, (_, i) => join(SORTIE, "carrousel", `feed-${i + 1}.png`));
    const composites = await Promise.all(slides.map(async (p, i) => ({ input: await sharp(p).png().toBuffer(), left: i * W, top: 0 })));
    await sharp({ create: { width: BANDE, height: H, channels: 3, background: "#ffffff" } }).composite(composites).png().toFile(join(SORTIE, "bande.png"));
    // Version allégée pour Telegram (largeur ≤ 4000 px).
    await sharp(join(SORTIE, "bande.png")).resize({ width: Math.min(BANDE, 3800) }).jpeg({ quality: 88 }).toFile(join(SORTIE, "bande.jpg"));
    console.log(`bande entière : ${join(SORTIE, "bande.png")}`);
  } else process.exit(1);
}
