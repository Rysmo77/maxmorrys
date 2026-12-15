#!/usr/bin/env node
// Génère les pièces HTML de packaging (3 concepts × domaine). Retour de Max du 15/12/2026 :
// « je n'aime pas les designs vidéo et podcast ; quelque chose de vraiment bien ».
//   node design/studio/packaging/generer.mjs && node design/studio/packaging/rendre-packaging.mjs
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ICI = dirname(fileURLToPath(import.meta.url));
const P = join(ICI, "pieces");
rmSync(P, { recursive: true, force: true });
const photo = (n) => `../../../visage/detoure/${n}.png`;
const page = (w, h, vign, css, body, zoom = 1) => `<!doctype html><html data-w="${w}" data-h="${h}" data-vignette="${vign}"><head><meta charset="utf-8"><link rel="stylesheet" href="../../base.css"><style>
body{width:${w / zoom}px;height:${h / zoom}px;position:relative;zoom:${zoom}}${css}</style></head><body>${body}</body></html>`;
const ecrire = (chemin, html) => { const f = join(P, chemin); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
// contour blanc « sticker » et liseré lumineux autour d'un détourage
const STICKER = "filter:drop-shadow(0 0 0 #fff) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(14px 16px 0 rgba(14,17,22,.9));";
const RIM = (c) => `filter:drop-shadow(0 0 2px rgba(255,255,255,.95)) drop-shadow(0 0 18px ${c}) drop-shadow(0 30px 40px rgba(0,0,0,.55));`;
const FLECHE = (c, w = 160, rot = 0) => `<svg width="${w}" height="${w * 0.6}" viewBox="0 0 160 96" style="transform:rotate(${rot}deg)"><path d="M6 70 C 50 10, 100 6, 146 40" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M118 30 L148 42 L130 70" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ───────────────────────── YouTube : 2 capsules × 3 concepts (1280×720) ─────────────────────────
const CAPS = [
  { id: "c1", teinte: "#F38B0A", fonce: "#7a3f00", gros: "7", mots: ["TENDANCES", "2027"], label: "MARKETING · AFRIQUE", photo: "IMG_4626", objet: "classement" },
  { id: "c2", teinte: "#02AC9C", fonce: "#014f48", gros: "1", mots: ["SOIRÉE", "= TON SITE"], label: "IA · SANS CODER", photo: "IMG_0081", photoB: "01_portrait_site_original", objet: "site" },
];
const navigateur = (t) => `<div class="win"><div class="bar"><i></i><i></i><i></i><span class="m">ta-boutique.com</span></div>
  <div class="site"><div class="hero" style="background:${t}"><b class="f">Atelier Ndèye</b><span>Tissus · Dakar</span></div><div class="row"><div></div><div></div><div></div></div><div class="cta" style="background:${t}">Commander sur WhatsApp</div></div></div>`;
const WIN_CSS = `.win{background:#fff;border-radius:18px;box-shadow:0 30px 60px rgba(0,0,0,.35);overflow:hidden}.win .bar{height:38px;background:#EDF0F4;display:flex;align-items:center;gap:8px;padding:0 14px}.win .bar i{width:12px;height:12px;border-radius:50%;background:#c9ced6}.win .bar span{margin-left:14px;font-size:15px;color:#5A6472;background:#fff;padding:4px 14px;border-radius:20px}
.site .hero{height:150px;color:#fff;padding:26px 28px;display:flex;flex-direction:column;justify-content:flex-end}.site .hero b{font-size:40px;font-weight:900}.site .hero span{font-size:18px;opacity:.9}.site .row{display:flex;gap:14px;padding:18px 28px}.site .row div{flex:1;height:86px;border-radius:12px;background:#F5F7F9}.site .cta{margin:4px 28px 26px;color:#fff;font-weight:700;font-size:20px;padding:14px 18px;border-radius:40px;text-align:center}`;
const classement = (t) => `<div class="rank">${["IA générative", "Commerce WhatsApp", "Vidéo courte", "Paiement instantané"].map((x, i) => `<div class="r"><b class="m" style="color:${t}">0${i + 1}</b><span>${x}</span></div>`).join("")}<div class="r fade"><b class="m">05</b><span>…</span></div></div>`;
const RANK_CSS = `.rank{background:#fff;border-radius:20px;padding:18px 22px;box-shadow:0 30px 60px rgba(0,0,0,.3);width:430px}.rank .r{display:flex;align-items:center;gap:16px;padding:12px 6px;border-bottom:2px solid #EDF0F4;font-weight:700;font-size:26px}.rank .r b{font-size:24px}.rank .fade{opacity:.35;border:0}`;

for (const c of CAPS) {
  // A — Contre-jour : nuit, halo de la teinte, visage plein cadre avec liseré lumineux, chiffre géant.
  ecrire(`youtube/A-contre-jour-${c.id}.html`, page(1280, 720, 320, `
    body{background:#07090C}.halo{left:520px;top:-120px;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle, ${c.teinte} 0%, ${c.teinte}55 35%, transparent 68%)}
    .max{right:-40px;bottom:-40px;height:790px;${RIM(c.teinte)}}
    .gros{left:56px;top:40px;font-size:470px;line-height:.82;font-weight:900;color:${c.teinte};letter-spacing:-12px;text-shadow:0 12px 0 rgba(0,0,0,.35)}
    .mots{left:66px;bottom:70px}.mots div{font-weight:700;font-size:92px;line-height:.95;color:#fff;letter-spacing:-2px}.mots div+div{color:${c.teinte}}
    .lab{left:66px;bottom:36px;color:#9aa3ad;font-size:22px;letter-spacing:4px}`,
    `<div class="abs halo"></div><img class="abs max" src="${photo(c.photo)}"><div class="abs gros f">${c.gros}</div><div class="abs mots">${c.mots.map((m) => `<div>${m}</div>`).join("")}</div><div class="abs lab m">${c.label}</div>`));
  // B — Aplat pop : couleur pleine, détourage en autocollant, étiquettes noires, flèche dessinée.
  ecrire(`youtube/B-aplat-${c.id}.html`, page(1280, 720, 320, `
    body{background:${c.teinte}}.dots{inset:0;background-image:radial-gradient(${c.fonce}33 2.5px, transparent 3px);background-size:26px 26px}
    .max{right:30px;bottom:-20px;height:700px;${STICKER}transform:rotate(-2deg)}
    .t{left:56px;top:70px}.t span{display:inline-block;background:#0E1116;color:#fff;font-weight:900;font-size:118px;line-height:1;padding:12px 26px 22px;margin-bottom:16px;transform:rotate(-2deg)}.t span.b{background:#fff;color:#0E1116;transform:rotate(1.5deg);font-size:104px}
    .chip{left:64px;bottom:54px;background:#fff;color:#0E1116;font-size:26px;font-weight:700;padding:10px 20px;border-radius:30px;letter-spacing:2px}
    .fl{left:560px;top:380px}`,
    `<div class="abs dots"></div><img class="abs max" src="${photo(c.photoB || c.photo)}"><div class="abs t f"><span>${c.gros} ${c.mots[0]}</span><br><span class="b">${c.mots[1]}</span></div><div class="abs fl">${FLECHE("#0E1116", 170, 10)}</div><div class="abs chip m">${c.label}</div>`));
  // C — Éditorial clair : papier, l'objet au centre (classement / site), Max en réaction en bas à droite.
  ecrire(`youtube/C-objet-${c.id}.html`, page(1280, 720, 320, `
    body{background:#FBF6EE}${WIN_CSS}${RANK_CSS}.band{left:0;right:0;bottom:0;height:16px;background:var(--arc)}
    .obj{left:70px;top:120px;transform:rotate(-3deg)}.obj .win{width:560px}
    .max{right:10px;bottom:0;height:430px;filter:drop-shadow(0 24px 30px rgba(0,0,0,.25))}
    .t{left:690px;top:50px;width:560px;font-weight:900;font-size:${c.id === "c1" ? 92 : 110}px;line-height:.92;color:#0E1116;letter-spacing:-2px}.t em{font-style:normal;color:${c.teinte}}
    .u{left:694px;top:300px;width:300px;height:14px;background:${c.teinte};border-radius:8px;transform:rotate(-1.5deg)}`,
    `<div class="abs obj">${c.objet === "site" ? navigateur(c.teinte) : classement(c.teinte)}</div><div class="abs t f">${c.id === "c1" ? "Ce qui<br>arrive en<br><em>2027</em>" : "Ton site<br>ce <em>soir</em>"}</div><img class="abs max" src="${photo(c.id === "c1" ? "IMG_0083" : "01_portrait_site_original")}"><div class="abs band"></div>`));
}
// Bannière de chaîne 2560×1440 (zone sûre centrale 1546×423 : x 507→2053, y 508→931)
ecrire(`youtube/banniere-1-nuit.html`, page(2560, 1440, 0, `
  body{background:#07090C}.arc{left:0;right:0;top:500px;height:440px;background:var(--arc);opacity:.18;filter:blur(60px)}
  .max{left:1580px;top:470px;height:470px;${RIM("#6C23DD")}}
  .t{left:560px;top:560px}.t b{display:block;font-size:120px;font-weight:900;color:#fff;letter-spacing:-2px;line-height:1}.t span{display:block;margin-top:22px;font-size:44px;color:#c5ccd6;font-weight:500}.t i{display:block;margin-top:26px;height:10px;width:520px;background:var(--arc);border-radius:6px}
  .rythme{left:560px;top:870px;color:#8a94a0;font-size:28px;letter-spacing:5px}`,
  `<div class="abs arc"></div><div class="abs t"><b class="f">Max-Morrys</b><span>Marketing digital, IA et business en Afrique</span><i></i></div><div class="abs rythme m">NOUVELLE VIDÉO DEUX JEUDIS PAR MOIS</div><img class="abs max" src="${photo("IMG_4626")}">`));
ecrire(`youtube/banniere-2-papier.html`, page(2560, 1440, 0, `
  body{background:#FBF6EE}.b{top:0;bottom:0;width:120px}.max{left:1650px;top:452px;height:490px;filter:drop-shadow(0 20px 30px rgba(0,0,0,.25))}
  .rond{left:1610px;top:560px;width:380px;height:380px;border-radius:50%;background:#F38B0A}
  .t{left:560px;top:540px}.t b{display:block;font-size:132px;font-weight:900;line-height:.95;letter-spacing:-3px}.t b em{font-style:normal;color:#0057BC}.t span{display:block;margin-top:24px;font-size:40px;color:#3a424d;font-weight:500}
  .tags{left:560px;top:860px;display:flex;gap:14px}.tags span{font-size:24px;font-weight:700;padding:8px 18px;border-radius:30px;color:#fff;letter-spacing:2px}`,
  `${["#0057BC", "#6C23DD", "#FF6E7F", "#F38B0A", "#02AC9C"].map((c, i) => `<div class="abs b" style="left:${i * 120}px;background:${c}"></div>`).join("")}<div class="abs rond"></div><img class="abs max" src="${photo("01_portrait_site_original")}"><div class="abs t"><b class="f">Apprendre le<br><em>digital</em>, en vrai.</b><span>Marketing, IA et business en Afrique · par Max-Morrys</span></div><div class="abs tags m"><span style="background:#0057BC">IA</span><span style="background:#F38B0A">MARKETING</span><span style="background:#02AC9C">BUSINESS</span></div>`));

// ───────────────────────── Podcast : 3 concepts × (pochette 3000² + épisode 1080²) ─────────────────────────
const NOM = { grand: "LE LABO", sous: "Ceux qui construisent", par: "avec Max-Morrys" }; // mélange A + C demandé par Max (carte 135)
const EP = { n: "01", titre: "Ton business en 2027 : 5 décisions à prendre en janvier" };
const podcast = {
  "A-duotone": (ep) => [`
    body{background:#07090C}.g{inset:0;background:radial-gradient(circle at 50% 38%, #6C23DD 0%, #2a0f5c 38%, #07090C 70%)}
    .max{left:50%;transform:translateX(-50%);top:${ep ? 190 : 90}px;height:${ep ? 560 : 1050}px;filter:grayscale(1) contrast(1.15) brightness(1.05);mix-blend-mode:luminosity}
    .tint{inset:0;background:linear-gradient(180deg, transparent 30%, #07090C 78%)}
    .n{left:0;right:0;text-align:center;bottom:${ep ? 150 : 210}px;font-size:${ep ? 150 : 270}px;font-weight:900;color:#fff;letter-spacing:${ep ? -3 : -6}px;line-height:.9}
    .n span{background:linear-gradient(90deg,#FF6E7F,#F38B0A);-webkit-background-clip:text;color:transparent}
    .s{left:0;right:0;text-align:center;bottom:${ep ? 100 : 140}px;color:#fff;font-size:${ep ? 40 : 62}px;font-weight:600}
    .p{left:0;right:0;text-align:center;bottom:${ep ? 56 : 80}px;color:#9aa3ad;font-size:${ep ? 24 : 34}px;letter-spacing:6px}
    .ep{left:44px;top:40px;color:#fff;font-size:30px;letter-spacing:4px}.ept{left:44px;right:44px;top:86px;color:#fff;font-size:44px;font-weight:700;line-height:1.1}`,
    `<div class="abs g grain"></div><img class="abs max" src="${photo("01_portrait_site_original")}"><div class="abs tint"></div>${ep ? `<div class="abs ep m">ÉPISODE ${EP.n}</div><div class="abs ept">${EP.titre}</div>` : ""}<div class="abs n f">LE <span>LABO</span></div><div class="abs s">${NOM.sous}</div><div class="abs p m">${NOM.par.toUpperCase()}</div>`],
  "B-typo": (ep) => [`
    body{background:#FF6E7F}.bg{inset:0;background:linear-gradient(160deg,#FF6E7F 0%,#F38B0A 100%)}
    .t{left:${ep ? 40 : 60}px;top:${ep ? 30 : 40}px;font-weight:900;color:#0E1116;font-size:${ep ? 230 : 380}px;line-height:.8;letter-spacing:${ep ? -8 : -14}px}
    .rond{right:${ep ? 40 : 60}px;bottom:${ep ? 40 : 60}px;width:${ep ? 420 : 720}px;height:${ep ? 420 : 720}px;border-radius:50%;background:#0057BC;overflow:hidden}
    .rond img{position:absolute;left:50%;transform:translateX(-50%);bottom:-6%;height:118%}
    .s{left:${ep ? 46 : 70}px;bottom:${ep ? 140 : 250}px;font-size:${ep ? 40 : 64}px;font-weight:700;color:#0E1116;width:${ep ? 520 : 640}px;line-height:1.05}
    .p{left:${ep ? 46 : 70}px;bottom:${ep ? 60 : 90}px;font-size:${ep ? 24 : 34}px;letter-spacing:5px;color:#0E1116}
    .ep{left:46px;top:auto;bottom:330px;background:#0E1116;color:#fff;font-size:28px;padding:8px 16px;letter-spacing:3px}`,
    `<div class="abs bg grain"></div><div class="abs t f">LE<br>LABO</div><div class="abs rond"><img src="${photo("IMG_0083")}"></div><div class="abs s">${ep ? EP.titre : NOM.sous}</div>${ep ? `<div class="abs ep m">ÉPISODE ${EP.n}</div>` : ""}<div class="abs p m">${NOM.par.toUpperCase()}</div>`],
  "C-arc": (ep) => [`
    body{background:#FBF6EE}.c{left:50%;transform:translateX(-50%);top:${ep ? 120 : 160}px;width:${ep ? 560 : 900}px;height:${ep ? 560 : 900}px;border-radius:50%;background:linear-gradient(150deg,#0057BC 0%,#6C23DD 100%)}.ring{left:50%;transform:translateX(-50%);top:${ep ? 80 : 100}px;width:${ep ? 640 : 1020}px;height:${ep ? 640 : 1020}px;border-radius:50%;background:var(--arc);-webkit-mask:radial-gradient(circle, transparent 66%, #000 66.5%, #000 70%, transparent 70.5%)}
    .max{left:50%;transform:translateX(-50%);top:${ep ? 40 : 40}px;height:${ep ? 640 : 1020}px;clip-path:inset(0 0 ${ep ? 0 : 0}px 0);filter:drop-shadow(0 20px 30px rgba(0,0,0,.25))}
    .mask{left:0;right:0;top:${ep ? 680 : 1060}px;bottom:0;background:#FBF6EE}
    .n{left:0;right:0;text-align:center;top:${ep ? 700 : 1090}px;font-size:${ep ? 120 : 200}px;font-weight:900;letter-spacing:-4px;line-height:.9;color:#0E1116}
    .s{left:0;right:0;text-align:center;top:${ep ? 830 : 1300}px;font-size:${ep ? 36 : 56}px;font-weight:600;color:#3a424d}
    .p{left:0;right:0;text-align:center;top:${ep ? 885 : 1385}px;font-size:${ep ? 22 : 30}px;letter-spacing:6px;color:#6C23DD}
    .ep{left:40px;top:36px;font-size:26px;letter-spacing:4px;color:#0E1116}.ept{left:40px;right:40px;top:960px;text-align:center;font-size:34px;font-weight:700}`,
    `<div class="abs ring"></div><div class="abs c"></div><img class="abs max" src="${photo("IMG_4626")}"><div class="abs mask"></div><div class="abs n f">Le Labo</div><div class="abs s">${ep ? EP.titre : NOM.sous}</div><div class="abs p m">${NOM.par.toUpperCase()}</div>${ep ? `<div class="abs ep m">ÉPISODE ${EP.n}</div>` : ""}`],
};
for (const [k, f] of Object.entries(podcast)) {
  const [css, body] = f(false); ecrire(`podcast/${k}-pochette.html`, page(3000, 3000, 300, css, body, 2));
  const [c2, b2] = f(true); ecrire(`podcast/${k}-episode.html`, page(1080, 1080, 300, c2, b2));
}

// ───────────────────────── Formations : 3 concepts × (couverture 1600×900, module 1280×720, lancement 1080×1350) ─────────────────────────
const F = { titre: "Community Manager Freelance", ed: "Édition 2027", promesse: "Trouve tes premiers clients et facture ton travail", module: { n: "03", t: "Ta première offre et ton prix" } };
const formation = {
  "A-studio": (fmt) => [`
    body{background:#07090C}.lum{right:${fmt === "lancement" ? -200 : -120}px;top:-160px;width:1000px;height:1000px;border-radius:50%;background:radial-gradient(circle,#F38B0A88 0%,#F38B0A22 40%,transparent 70%)}
    .max{right:${fmt === "lancement" ? -170 : fmt === "module" ? -60 : 30}px;bottom:0;height:${fmt === "couverture" ? 860 : fmt === "module" ? 600 : 780}px;${RIM("#F38B0A")}}
    .k{left:70px;top:${fmt === "lancement" ? 90 : 70}px;color:#F38B0A;font-size:24px;letter-spacing:5px}
    .t{left:66px;top:${fmt === "lancement" ? 140 : 120}px;width:${fmt === "lancement" ? 900 : 780}px;color:#fff;font-weight:900;font-size:${fmt === "module" ? 88 : fmt === "lancement" ? 116 : 104}px;line-height:.95;letter-spacing:-2px}
    .t em{font-style:normal;color:#F38B0A}.p{left:70px;bottom:${fmt === "lancement" ? 300 : 80}px;width:${fmt === "lancement" ? 470 : 620}px;color:#c5ccd6;font-size:${fmt === "module" ? 30 : 34}px;font-weight:500;line-height:1.3}
    .cta{left:70px;bottom:160px;background:#F38B0A;color:#0E1116;font-weight:700;font-size:34px;padding:20px 34px;border-radius:50px}.liste{left:70px;bottom:520px;color:#fff;font-size:30px;line-height:1.7}`,
    fmt === "module" ? `<div class="abs lum"></div><img class="abs max" src="${photo("IMG_4628")}"><div class="abs k m">MODULE ${F.module.n} · CM FREELANCE 2027</div><div class="abs t f">${F.module.t.replace("prix", "<em>prix</em>")}</div><div class="abs p">Ce que tu factures, et comment le dire sans trembler.</div>`
    : `<div class="abs lum"></div><img class="abs max" src="${photo("IMG_4628")}"><div class="abs k m">FORMATION · ${F.ed.toUpperCase()}</div><div class="abs t f">Community<br>Manager<br><em>Freelance</em></div><div class="abs p">${F.promesse}.</div>${fmt === "lancement" ? `<div class="abs cta">Liste d'attente ouverte</div>` : ""}`],
  "B-bento": (fmt) => [`
    body{background:#F5F7F9}.grid{inset:28px;display:grid;gap:18px;grid-template-columns:${fmt === "lancement" ? "1fr 1fr" : "1.25fr 1fr 1fr"};grid-template-rows:${fmt === "lancement" ? "1.3fr 1fr 1fr 0.42fr" : "1fr 1fr"}}.wide{grid-column:span 2}
    .c{border-radius:28px;position:relative;overflow:hidden;padding:30px}.titre{grid-row:span 2;background:#0057BC;color:#fff}${fmt === "lancement" ? ".titre{grid-column:span 2;grid-row:auto}" : ""}
    .titre b{display:block;font-weight:900;font-size:${fmt === "module" ? 70 : 84}px;line-height:.95;letter-spacing:-2px}.titre span{display:block;margin-top:18px;font-size:26px;opacity:.9}.titre .k{font-size:20px;letter-spacing:4px;opacity:.8;margin-bottom:18px}
    .ph{background:#F38B0A}.ph img{position:absolute;bottom:0;left:50%;transform:translateX(-50%);height:112%}
    .ic{background:#fff;display:flex;flex-direction:column;justify-content:space-between}.ic b{font-size:30px;font-weight:700;line-height:1.1}.ic .m{font-size:20px;letter-spacing:3px}
    .v{background:#6C23DD;color:#fff}.t{background:#02AC9C;color:#fff}.co{background:#FF6E7F;color:#0E1116}`,
    fmt === "module" ? `<div class="abs grid"><div class="c titre"><div class="k m">MODULE ${F.module.n}</div><b class="f">${F.module.t}</b><span>CM Freelance · ${F.ed}</span></div><div class="c ph"><img src="${photo("IMG_4626")}"></div><div class="c ic v"><span class="m">À LA FIN</span><b>Ton tarif écrit noir sur blanc</b></div><div class="c ic"><span class="m">DURÉE</span><b>4 leçons courtes</b></div><div class="c ic t"><span class="m">BONUS</span><b>Modèle de devis</b></div></div>`
    : `<div class="abs grid"><div class="c titre"><div class="k m">FORMATION · ${F.ed.toUpperCase()}</div><b class="f">Community Manager Freelance</b><span>${F.promesse}.</span></div><div class="c ph"><img src="${photo("IMG_4626")}"></div><div class="c ic v"><span class="m">01</span><b>Ton offre et ton prix</b></div><div class="c ic co"><span class="m">02</span><b>Tes premiers clients</b></div><div class="c ic t"><span class="m">03</span><b>L'IA dans ton quotidien</b></div>${fmt === "lancement" ? `<div class="c ic wide" style="background:#0E1116;color:#fff;flex-direction:row;align-items:center"><span class="m">BIENTÔT</span><b>Liste d'attente ouverte</b></div>` : ""}</div>`],
  "C-carnet": (fmt) => [`
    body{background:#FBF6EE}.quad{inset:0;background-image:linear-gradient(#e7dfd2 1.5px,transparent 1.5px),linear-gradient(90deg,#e7dfd2 1.5px,transparent 1.5px);background-size:44px 44px;opacity:.7}
    .wax{left:0;right:0;bottom:0;height:34px;background:repeating-linear-gradient(90deg,#F38B0A 0 34px,#0057BC 34px 68px,#FF6E7F 68px 102px,#02AC9C 102px 136px)}
    .pola{right:${fmt === "lancement" ? 70 : 90}px;top:${fmt === "lancement" ? 640 : 90}px;background:#fff;padding:20px 20px 70px;box-shadow:0 20px 40px rgba(0,0,0,.18);transform:rotate(4deg)}
    .pola div{width:${fmt === "module" ? 340 : 420}px;height:${fmt === "module" ? 380 : 470}px;background:#0057BC;overflow:hidden;position:relative}.pola img{position:absolute;bottom:0;left:50%;transform:translateX(-50%);height:110%}
    .pola p{position:absolute;left:0;right:0;bottom:18px;text-align:center;font-size:26px;color:#0E1116}
    .scotch{right:${fmt === "lancement" ? 300 : 320}px;top:${fmt === "lancement" ? 615 : 66}px;width:160px;height:44px;background:#FF6E7Faa;transform:rotate(-6deg)}
    .k{left:80px;top:${fmt === "lancement" ? 90 : 80}px;font-size:22px;letter-spacing:4px;color:#6C23DD}
    .t{left:76px;top:${fmt === "lancement" ? 130 : 120}px;width:${fmt === "lancement" ? 900 : fmt === "module" ? 640 : 860}px;font-weight:900;font-size:${fmt === "module" ? 84 : 100}px;line-height:.95;letter-spacing:-2px;color:#0E1116}
    .hl{background:linear-gradient(180deg,transparent 58%,#F38B0A88 58%)}
    .p{left:80px;top:${fmt === "lancement" ? 430 : 470}px;width:${fmt === "lancement" ? 560 : 640}px;font-size:32px;line-height:1.35;color:#3a424d}
    .note{left:${fmt === "lancement" ? 90 : 560}px;top:${fmt === "lancement" ? 1160 : 690}px;color:#0057BC;font-size:34px;font-weight:700;transform:rotate(-4deg)}.fl{left:${fmt === "lancement" ? 470 : 880}px;top:${fmt === "lancement" ? 1080 : 590}px}`,
    fmt === "module" ? `<div class="abs quad"></div><div class="abs k m">MODULE ${F.module.n} · CM FREELANCE</div><div class="abs t f">Ta première offre et <span class="hl">ton prix</span></div><div class="abs scotch"></div><div class="abs pola"><div><img src="${photo("IMG_0081")}"></div><p class="f">Leçon par leçon</p></div><div class="abs wax"></div>`
    : `<div class="abs quad"></div><div class="abs k m">FORMATION · ${F.ed.toUpperCase()}</div><div class="abs t f">Community Manager <span class="hl">Freelance</span></div><div class="abs p">${F.promesse}, depuis l'Afrique.</div><div class="abs scotch"></div><div class="abs pola"><div><img src="${photo("IMG_0081")}"></div><p class="f">Ton formateur</p></div>${fmt === "lancement" ? `<div class="abs note">Liste d'attente ouverte</div><div class="abs fl">${FLECHE("#0057BC", 150, 20)}</div>` : `<div class="abs note">Avec un module IA</div><div class="abs fl">${FLECHE("#0057BC", 150, -20)}</div>`}<div class="abs wax"></div>`],
};
for (const [k, f] of Object.entries(formation)) {
  for (const [fmt, w, h, v] of [["couverture", 1600, 900, 400], ["module", 1280, 720, 320], ["lancement", 1080, 1350, 300]]) {
    const [css, body] = f(fmt); ecrire(`formations/${k}-${fmt}.html`, page(w, h, v, css, body));
  }
}
console.log("pièces générées dans", P);
