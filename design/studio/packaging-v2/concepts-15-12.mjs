#!/usr/bin/env node
// Packaging v2 (15/12/2026) : miniatures YouTube, pochettes podcast, visuels formations.
// Hors charte réseaux, sur décision de Max : principes tirés d'un moodboard Pinterest local
// (portrait détouré N&B, aplat saturé, typographie énorme, un seul élément d'interface).
//   node design/studio/packaging-v2/concepts-15-12.mjs → pieces/** (planche de choix du 15/12, archivée)
//   node design/studio/packaging-v2/rendre.mjs    → _bmad-output/packaging-v2/**.png
// Photos : design/studio/visage/detoure/ (privées, jamais versionnées).
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = join(ICI, "pieces");
const PH = (f) => `../../../visage/detoure/${f}`;

// Photos détourées : largeur/hauteur naturelles (pour les tailles).
const PHOTOS = {
  bras: { f: "01_portrait_site_original.png", r: 1400 / 1159 }, // bras croisés, chemise kaki
  sourire: { f: "IMG_4626.png", r: 1030 / 1041 },              // blazer, sourire
  boubou: { f: "IMG_0081.png", r: 1052 / 900 },                 // boubou brodé, sérieux
  blazer: { f: "IMG_4628.png", r: 1014 / 1095 },                // blazer, neutre
};

/** Un portrait détouré, positionné (left/right/top/bottom en px) et large de `w` px. */
function perso(nom, { w, left, right, top, bottom, cls = "", style = "" }) {
  const p = PHOTOS[nom];
  const pos = [left != null && `left:${left}px`, right != null && `right:${right}px`, top != null && `top:${top}px`, bottom != null && `bottom:${bottom}px`].filter(Boolean).join(";");
  return `<div class="perso ${cls}" style="${pos};width:${w}px;height:${Math.round(w * p.r)}px;--src:url('${PH(p.f)}');${style}"><img src="${PH(p.f)}"></div>`;
}

/** Ellipse tracée à la main autour d'un mot : la boîte (left/top/w/h) ENTOURE le mot avec de
 *  la marge ; deux passages légèrement décalés pour l'effet feutre. */
function ellipse({ left, top, w, h, couleur, epaisseur = 8, rot = -4 }) {
  const cx = w / 2, cy = h / 2, rx = w / 2 - epaisseur, ry = h / 2 - epaisseur;
  return `<svg class="abs" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg);overflow:visible" viewBox="0 0 ${w} ${h}">
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-dasharray="${(Math.PI * (rx + ry)) * 0.93} 9999"/>
    <ellipse cx="${cx + 6}" cy="${cy - 4}" rx="${rx - 4}" ry="${ry + 2}" fill="none" stroke="${couleur}" stroke-width="${epaisseur * 0.6}" stroke-linecap="round" stroke-dasharray="${(Math.PI * (rx + ry)) * 0.35} 9999" stroke-dashoffset="${-(Math.PI * (rx + ry)) * 0.8}"/>
  </svg>`;
}

/** Flèche dessinée à la main. */
function fleche({ left, top, w, couleur, rot = 0, ep = 6 }) {
  return `<svg class="abs" style="left:${left}px;top:${top}px;width:${w}px;transform:rotate(${rot}deg);overflow:visible" viewBox="0 0 120 60">
    <path d="M4 50 C 30 10, 70 4, 108 22" fill="none" stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round"/>
    <path d="M92 8 L110 22 L90 34" fill="none" stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/** Étoile éclatée (starburst). */
function eclat({ cx, cy, r, r2, n = 18, couleur }) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n, rr = i % 2 ? r2 * (0.8 + ((i * 37) % 7) / 20) : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<svg class="abs" style="left:0;top:0;width:100%;height:100%" viewBox="0 0 ${cx * 2} ${cy * 2}" preserveAspectRatio="none"><polygon points="${pts.join(" ")}" fill="${couleur}"/></svg>`;
}

const ICONE_CLOCHE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/></svg>`;
const ICONE_OK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 7"/></svg>`;

function page(w, h, vignette, corps, style, zoom = 1) {
  return `<!doctype html><html data-w="${w}" data-h="${h}" data-vignette="${vignette}"><head><meta charset="utf-8">
<link rel="stylesheet" href="../../base.css"><style>
body{width:${w / zoom}px;height:${h / zoom}px;zoom:${zoom}}
${style}
</style></head><body class="grain">${corps}</body></html>`;
}

const pieces = {};

// ─────────────────────────── YouTube (1280 × 720) ───────────────────────────
const CAPS = {
  c1: { haut: "LES 7 TENDANCES", gros: "2027", bas: "MARKETING · AFRIQUE", serifPetit: "LES 7 TENDANCES", serif: "marketing", script: "Afrique 2027", pill: "Tendance n°1 repérée", pillIcone: ICONE_CLOCHE, inter: ["7 TENDANCES", "2027"], fond: "SITE" },
  c2: { haut: "TON SITE PRO", gros: "1 SOIRÉE", bas: "AVEC L'IA · SANS CODER", serifPetit: "CRÉE TON", serif: "site web", script: "en une soirée", pill: "Ton site est en ligne", pillIcone: ICONE_OK, inter: ["TON SITE", "EN 1 SOIRÉE"], fond: "SITE" },
};

for (const [k, c] of Object.entries(CAPS)) {
  // A — Monochrome + titre condensé cerclé (principe : « Employee to Entrepreneur »).
  pieces[`youtube/A-mono-${k}`] = page(1280, 720, 160, `
    <div class="abs" style="inset:0;background:radial-gradient(ellipse 60% 90% at 78% 55%, #3a3a3a 0%, #151515 55%, #0b0b0b 100%)"></div>
    ${perso(k === "c1" ? "boubou" : "blazer", k === "c1" ? { w: 700, right: -40, bottom: -150, cls: "nb trame" } : { w: 780, right: -70, bottom: -230, cls: "nb trame" })}
    <div class="abs bebas" style="left:70px;top:120px;font-size:72px;color:#fff;letter-spacing:2px">${c.haut}</div>
    <div class="abs anton" style="left:62px;top:190px;font-size:${k === "c1" ? 270 : 210}px;line-height:1;color:#fff;letter-spacing:-2px">${c.gros}</div>
    ${ellipse(k === "c1" ? { left: 30, top: 190, w: 600, h: 285, couleur: "#FF6A1A", epaisseur: 9, rot: -4 } : { left: 22, top: 172, w: 700, h: 262, couleur: "#FF6A1A", epaisseur: 9, rot: -3 })}
    <div class="abs signe" style="left:72px;bottom:70px;font-size:22px;color:#bdbdbd">${c.bas}</div>
    <div class="abs signe" style="left:72px;bottom:34px;font-size:16px;color:#7a7a7a">Max-Morrys</div>`, "");

  // B — Portrait couleur + pastille d'interface (principe : notification, « Focus »).
  const fondB = k === "c1"
    ? "radial-gradient(ellipse 80% 100% at 75% 40%, #2FA35C 0%, #146B39 45%, #08351C 100%)"
    : "radial-gradient(ellipse 70% 90% at 72% 45%, #1F6BFF 0%, #0B2E8C 50%, #040B2A 100%)";
  pieces[`youtube/B-notif-${k}`] = page(1280, 720, 160, `
    <div class="abs" style="inset:0;background:${fondB}"></div>
    ${perso("sourire", { w: 690, right: -30, bottom: -60 })}
    <div class="abs" style="left:66px;top:86px">
      ${c.inter.map((l, i) => `<div style="font-family:Inter;font-weight:900;font-size:${i ? 112 : 96}px;line-height:.98;letter-spacing:-3px;color:${i ? (k === "c1" ? "#C9FF4A" : "#7FD8FF") : "#fff"}">${l}</div>`).join("")}
    </div>
    <div class="abs" style="left:70px;top:420px;display:flex;align-items:center;gap:18px;padding:20px 30px 20px 20px;border-radius:999px;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.45);backdrop-filter:blur(14px);box-shadow:0 20px 50px rgba(0,0,0,.35)">
      <div style="width:58px;height:58px;border-radius:50%;background:${k === "c1" ? "#C9FF4A" : "#7FD8FF"};color:#0B1A10;display:grid;place-items:center"><div style="width:30px;height:30px">${c.pillIcone}</div></div>
      <div style="font-family:Inter;font-weight:700;font-size:34px;color:#fff">${c.pill}</div></div>
    <div class="abs signe" style="left:72px;bottom:40px;font-size:16px;color:rgba(255,255,255,.6)">Max-Morrys</div>`, "");

  // C — Éditorial : serif géante + écriture manuscrite (principe : « Design for growth »).
  pieces[`youtube/C-editorial-${k}`] = page(1280, 720, 160, `
    <div class="abs" style="inset:0;background:radial-gradient(ellipse 80% 100% at 30% 30%, #F4F1EC 0%, #DCD6CC 60%, #C7C0B4 100%)"></div>
    ${perso("bras", { w: 610, right: -20, bottom: -190, cls: "nb-doux" })}
    <div class="abs signe" style="left:72px;top:120px;font-size:26px;color:#1a1a1a">${c.serifPetit}</div>
    <div class="abs serif" style="left:58px;top:150px;font-size:${k === "c1" ? 210 : 230}px;line-height:1;font-style:italic;color:#111;letter-spacing:-6px">${c.serif}</div>
    <div class="abs script" style="left:120px;top:395px;font-size:118px;color:${k === "c1" ? "#FF5A1F" : "#1F4BFF"};transform:rotate(-6deg)">${c.script}</div>
    <div class="abs signe" style="left:72px;bottom:40px;font-size:16px;color:#6d665c">Max-Morrys</div>`, "");

  // D — Typographie géante derrière le portrait (principe : « Fonts »).
  const fondD = k === "c1" ? "linear-gradient(160deg,#FF8A1F 0%,#F2470E 55%,#9E1F03 100%)" : "linear-gradient(160deg,#3D6BFF 0%,#1631C9 55%,#08155E 100%)";
  pieces[`youtube/D-geante-${k}`] = page(1280, 720, 160, `
    <div class="abs" style="inset:0;background:${fondD}"></div>
    <div class="abs anton" style="left:0;right:0;top:-70px;text-align:center;font-size:${k === "c1" ? 600 : 560}px;line-height:1;color:rgba(255,240,225,.94);letter-spacing:-6px">${k === "c1" ? "2027" : "SITE"}</div>
    ${perso("blazer", { w: 640, left: 320, bottom: -190, cls: "nb trame", style: "filter:drop-shadow(0 25px 40px rgba(0,0,0,.45))" })}
    <div class="abs bebas" style="left:56px;bottom:40px;font-size:64px;color:#fff;line-height:.95">${k === "c1" ? "7 TENDANCES<br>MARKETING" : "EN 1 SOIRÉE<br>AVEC L'IA"}</div>
    <div class="abs signe" style="right:56px;bottom:46px;font-size:18px;color:rgba(255,255,255,.8);text-align:right">${k === "c1" ? "Afrique" : "Sans coder"}<br><span style="opacity:.7">Max-Morrys</span></div>`, "");
}

// ─────────────────────────── Podcast (3000 × 3000, dessiné en 1000 × 1000) ───────────────────────────
const EP = { num: "ÉPISODE 01", titre: "Ton business en 2027 : 5 décisions à prendre" };
for (const ep of [false, true]) {
  const suf = ep ? "episode" : "pochette";
  // A — Aplat bleu électrique + N&B + condensé (principe : « Finding Mastery »).
  pieces[`podcast/A-bleu-${suf}`] = page(3000, 3000, 300, `
    <div class="abs" style="inset:0;background:#1E4DFF"></div>
    ${perso("bras", { w: 900, left: 60, bottom: -260, cls: "nb trame" })}
    ${ep ? `<div class="abs bebas" style="left:60px;top:56px;font-size:64px;color:#fff">${EP.num}</div><div class="abs" style="left:60px;top:126px;width:560px;font-family:Inter;font-weight:800;font-size:46px;line-height:1.08;color:#fff">${EP.titre}</div>` : ""}
    <div class="abs anton" style="left:52px;bottom:150px;font-size:250px;line-height:.9;color:#fff;letter-spacing:-3px">LE LABO</div>
    <div class="abs bebas" style="left:60px;bottom:82px;font-size:74px;color:#1E4DFF;background:#fff;padding:0 16px;line-height:1.05">CEUX QUI CONSTRUISENT</div>
    <div class="abs signe" style="right:56px;bottom:100px;font-size:22px;color:#fff;writing-mode:vertical-rl;transform:rotate(180deg)">avec Max-Morrys</div>`, "", 3);

  // B — Papier + portrait N&B + nom orange (principe : « Gregg Renfrew »).
  pieces[`podcast/B-papier-${suf}`] = page(3000, 3000, 300, `
    <div class="abs" style="inset:0;background:#F2EDE4"></div>
    <div class="abs" style="left:250px;top:150px;width:640px;height:640px;border-radius:50%;background:#E3DCD0"></div>
    ${perso("sourire", { w: 800, left: 200, top: 230, cls: "nb-doux" })}
    <div class="abs signe" style="right:60px;top:60px;font-size:24px;color:#FF5B14;text-align:right">Ceux qui construisent<br><span style="color:#8a8174">avec Max-Morrys</span></div>
    ${ep ? `<div class="abs" style="left:60px;top:60px"><div class="signe" style="font-size:24px;color:#1a1a1a">${EP.num}</div><div class="serif" style="width:440px;font-size:54px;line-height:1.02;color:#1a1a1a;margin-top:8px;font-style:italic">${EP.titre}</div></div>` : ""}
    <div class="abs anton" style="left:50px;bottom:40px;font-size:300px;line-height:.86;color:#FF5B14;letter-spacing:-4px">LE<br>LABO</div>`, "", 3);

  // C — Titre fluo posé sur le visage (principe : « Build Human Brands »).
  pieces[`podcast/C-fluo-${suf}`] = page(3000, 3000, 300, `
    <div class="abs" style="inset:0;background:#E6E6E3"></div>
    ${perso("boubou", { w: 1000, left: 0, top: 40, cls: "nb trame" })}
    <div class="abs" style="left:0;right:0;top:${ep ? 300 : 270}px;text-align:center">
      <div class="anton" style="font-size:330px;line-height:.86;color:#E2FF1A;letter-spacing:-4px;text-shadow:0 0 1px #E2FF1A">LE LABO</div>
      <div class="bebas" style="font-size:96px;color:#E2FF1A;margin-top:14px;letter-spacing:2px">CEUX QUI CONSTRUISENT</div></div>
    ${ep ? `<div class="abs" style="left:50px;top:50px;background:#E2FF1A;padding:10px 20px"><span class="bebas" style="font-size:54px;color:#111">${EP.num}</span></div><div class="abs" style="left:50px;right:50px;bottom:60px;font-family:Inter;font-weight:800;font-size:50px;line-height:1.05;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.6)">${EP.titre}</div>` : `<div class="abs signe" style="left:0;right:0;bottom:56px;text-align:center;font-size:24px;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.6)">avec Max-Morrys</div>`}`, "", 3);

  // D — Aplat vert + typographie géante répétée (principe : « Rayo »).
  pieces[`podcast/D-repete-${suf}`] = page(3000, 3000, 300, `
    <div class="abs" style="inset:0;background:#1BAF4B"></div>
    <div class="abs anton" style="left:-20px;top:-120px;font-size:430px;line-height:1;color:#F4F4EF;letter-spacing:-6px">LABO</div>
    <div class="abs anton" style="left:-20px;bottom:-150px;font-size:430px;line-height:1;color:#F4F4EF;letter-spacing:-6px">LABO</div>
    ${perso("blazer", { w: 780, left: 280, top: 300, cls: "nb", style: "filter:drop-shadow(0 20px 30px rgba(0,0,0,.35))" })}
    <div class="abs bebas" style="left:56px;top:360px;font-size:60px;line-height:1;color:#0E1A12">LE LABO<br><span style="font-size:40px">CEUX QUI<br>CONSTRUISENT</span><br><span style="font-size:30px;opacity:.75">AVEC MAX-MORRYS</span>${ep ? `<div style="margin-top:34px;font-size:46px;background:#0E1A12;color:#1BAF4B;display:inline-block;padding:2px 12px">${EP.num}</div><div style="width:230px;font-family:Inter;font-weight:800;font-size:30px;line-height:1.08;color:#0E1A12;margin-top:10px">${EP.titre}</div>` : ""}</div>`, "", 3);
}

// ─────────────────────────── Formations (couverture 1600 × 900, lancement 1080 × 1350) ───────────────────────────
const F = { titre1: "COMMUNITY MANAGER", titre2: "FREELANCE", info: ["Formation en ligne", "23 leçons", "Certificat", "2027"], url: "edu.maxmorrys.me" };
const fmt = { couverture: [1600, 900, 400], lancement: [1080, 1350, 300] };
for (const [nom, [W, H, V]] of Object.entries(fmt)) {
  const lanc = nom === "lancement";
  // A — Masterclass N&B éditoriale (principe : « Master Class »).
  pieces[`formations/A-masterclass-${nom}`] = page(W, H, V, `
    <div class="abs" style="inset:0;background:radial-gradient(ellipse 70% 90% at ${lanc ? "50% 30%" : "68% 40%"}, #9c9c9c 0%, #4a4a4a 55%, #1a1a1a 100%)"></div>
    ${perso("bras", lanc ? { w: 900, left: 90, top: 60, cls: "nb" } : { w: 760, right: 60, top: 40, cls: "nb" })}
    <div class="abs" style="${lanc ? "left:0;right:0;bottom:0;height:560px" : "left:0;top:0;bottom:0;width:900px"};background:linear-gradient(${lanc ? "0deg" : "90deg"},rgba(0,0,0,.85) 0%,rgba(0,0,0,.55) 55%,transparent 100%)"></div>
    <div class="abs" style="left:${lanc ? 70 : 80}px;${lanc ? "bottom:150px" : "top:210px"}">
      <div class="signe" style="font-size:${lanc ? 26 : 24}px;color:#d9d9d9;margin-bottom:14px">${lanc ? "Bientôt" : "Masterclass en ligne"}</div>
      <div class="anton" style="font-size:${lanc ? 120 : 150}px;line-height:.92;color:#fff;letter-spacing:-1px">${F.titre1}<br>${F.titre2}</div>
    </div>
    <div class="abs" style="${lanc ? "left:70px;bottom:60px;display:flex;gap:26px" : "left:84px;bottom:90px;display:flex;gap:30px"}">${F.info.map((x) => `<div style="font-family:Inter;font-weight:600;font-size:${lanc ? 24 : 22}px;color:#fff;border-left:2px solid #fff;padding-left:12px">${x}</div>`).join("")}</div>
    <div class="abs signe" style="right:${lanc ? 70 : 80}px;top:${lanc ? 60 : 70}px;font-size:18px;color:#fff">Max-Morrys · ${F.url}</div>`, "");

  // B — Aplat orange + portrait souriant + condensé + manuscrit (principe : « Workshop », « Learn Graphic Design »).
  pieces[`formations/B-orange-${nom}`] = page(W, H, V, `
    <div class="abs" style="inset:0;background:#FF8A00"></div>
    <div class="abs" style="${lanc ? "left:140px;top:430px;width:820px;height:820px" : "right:60px;top:80px;width:780px;height:780px"};border-radius:50%;background:#FFE1B3"></div>
    ${perso("sourire", lanc ? { w: 900, left: 90, bottom: -10 } : { w: 820, right: 40, bottom: -40 })}
    <div class="abs" style="left:${lanc ? 70 : 80}px;top:${lanc ? 80 : 110}px">
      <div class="anton" style="font-size:${lanc ? 104 : 108}px;line-height:.92;color:#111;letter-spacing:-1px">DEVIENS<br>COMMUNITY<br>MANAGER</div>
      <div class="script" style="font-size:${lanc ? 150 : 150}px;line-height:.8;color:#fff;margin-top:${lanc ? 6 : 4}px;transform:rotate(-5deg);transform-origin:left">freelance</div>
    </div>
    ${lanc ? "" : `<div class="abs" style="left:84px;bottom:80px;background:#111;color:#fff;border-radius:999px;padding:14px 28px;font-family:Inter;font-weight:700;font-size:26px">Formation en ligne · 2027</div>`}
    ${fleche({ left: lanc ? 760 : 620, top: lanc ? 300 : 470, w: 170, couleur: "#111", rot: lanc ? 40 : 10 })}
    <div class="abs signe" style="right:${lanc ? 60 : 80}px;top:${lanc ? 40 : 44}px;font-size:18px;color:#111">${lanc ? "Bientôt · " : ""}Max-Morrys · ${F.url}</div>`, "");

  // C — Cinématique nuit + écriture néon (principe : « Dia do professor »).
  pieces[`formations/C-cinema-${nom}`] = page(W, H, V, `
    <div class="abs" style="inset:0;background:radial-gradient(ellipse 70% 80% at ${lanc ? "50% 35%" : "70% 40%"}, #1F5BD6 0%, #0B1F5C 45%, #030817 100%)"></div>
    <div class="abs" style="inset:0;background:repeating-linear-gradient(90deg, rgba(120,180,255,.06) 0 2px, transparent 2px 90px)"></div>
    ${perso("bras", lanc ? { w: 860, left: 110, top: 80, style: "filter:saturate(.6) brightness(.9) drop-shadow(0 0 40px rgba(60,160,255,.35))" } : { w: 720, right: 80, top: 40, style: "filter:saturate(.6) brightness(.9) drop-shadow(0 0 40px rgba(60,160,255,.35))" })}
    <div class="abs bebas" style="left:${lanc ? 70 : 80}px;${lanc ? "bottom:330px" : "top:240px"};font-size:${lanc ? 120 : 118}px;line-height:.9;color:#fff">${F.titre1.replace(" ", "<br>")}</div>
    <div class="abs script" style="left:${lanc ? 120 : 140}px;${lanc ? "bottom:130px" : "top:440px"};font-size:${lanc ? 230 : 230}px;line-height:.8;color:#4FE3FF;text-shadow:0 0 18px rgba(79,227,255,.75), 0 0 2px #fff;transform:rotate(-7deg)">freelance</div>
    <div class="abs signe" style="${lanc ? "left:70px;bottom:56px" : "left:84px;bottom:60px"};font-size:18px;color:#9fc4ff">${lanc ? "Bientôt · " : "Formation en ligne · "}Max-Morrys · ${F.url}</div>`, "");

  // D — Éclat + N&B + mot cerclé (principe : « We don't do clients »).
  pieces[`formations/D-eclat-${nom}`] = page(W, H, V, `
    <div class="abs" style="inset:0;background:#0C0C0C"></div>
    <div class="abs" style="${lanc ? "left:-40px;right:-40px;bottom:-200px;height:900px" : "right:-60px;top:-40px;width:900px;bottom:-60px"}">${eclat({ cx: 450, cy: 450, r: 450, r2: 300, n: 16, couleur: "#F5F2EA" })}</div>
    ${perso("boubou", lanc ? { w: 800, left: 140, bottom: -40, cls: "nb trame" } : { w: 640, right: 120, bottom: -60, cls: "nb trame" })}
    <div class="abs archivo" style="left:${lanc ? 70 : 80}px;top:${lanc ? 80 : 110}px;font-size:${lanc ? 86 : 84}px;line-height:1;color:#fff;letter-spacing:-1px">TROUVE TES<br>PREMIERS<br><span style="position:relative">CLIENTS</span></div>
    ${ellipse(lanc ? { left: 42, top: 236, w: 470, h: 124, couleur: "#E6FF3A", epaisseur: 7, rot: -3 } : { left: 52, top: 258, w: 465, h: 124, couleur: "#E6FF3A", epaisseur: 7, rot: -3 })}
    <div class="abs script" style="left:${lanc ? 560 : 560}px;top:${lanc ? 300 : 320}px;font-size:64px;color:#fff;transform:rotate(-6deg)">deviens CM<br>freelance</div>
    ${fleche({ left: lanc ? 470 : 470, top: lanc ? 380 : 400, w: 110, couleur: "#fff", rot: 160, ep: 5 })}
    <div class="abs signe" style="left:${lanc ? 70 : 80}px;bottom:${lanc ? 56 : 60}px;font-size:18px;color:${lanc ? "#111" : "#9a9a9a"};${lanc ? "background:#E6FF3A;padding:8px 14px" : ""}">${lanc ? "Bientôt · " : "Formation en ligne · "}Max-Morrys · ${F.url}</div>`, "");
}

for (const [chemin, html] of Object.entries(pieces)) {
  const f = join(OUT, chemin + ".html");
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
}
console.log(`${Object.keys(pieces).length} pièces → ${OUT}`);
