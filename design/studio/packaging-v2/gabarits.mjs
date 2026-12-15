// Gabarits de packaging (YouTube, podcast, formations) — identité retenue par Max le 15/12/2026
// (cartes 149-151) : hors charte réseaux, principes d'un moodboard Pinterest (portrait détouré,
// aplat saturé, typographie énorme, un seul élément d'interface). Chaque gabarit reçoit un objet
// de contenu (le JSON passé à generer.mjs) et rend une page HTML à taille fixe.
//
// Marquage des textes (lu par le contrôle de generer.mjs) :
//   class="t" data-role="titre|sous|mineur"   → vérifié : lisibilité en vignette, aucun chevauchement
//   data-zone="sure"                          → doit tenir dans la zone sûre (bannière YouTube)
// Photos : design/studio/visage/detoure/ (privées, jamais versionnées).

export const PHOTOS = {
  bras: { f: "01_portrait_site_original.png", r: 1400 / 1159 },   // bras croisés, chemise kaki
  sourire: { f: "IMG_4626.png", r: 1030 / 1041 },                 // blazer, sourire
  boubou: { f: "IMG_0081.png", r: 1052 / 900 },                   // boubou brodé, sérieux
  boubou2: { f: "IMG_0083.png", r: 1028 / 900 },                  // boubou brodé, regard caméra
  blazer: { f: "IMG_4628.png", r: 1014 / 1095 },                  // blazer, neutre
  chemise: { f: "IMG_1955.png", r: 1034 / 1369 },                 // chemise claire
};
const PH = (f) => `../../../visage/detoure/${f}`;

// Couleurs franches (hors charte, assumées) ; « accent » = la couleur du mot fort.
export const COULEURS = {
  vert: { fond: "radial-gradient(ellipse 80% 100% at 75% 40%, #2FA35C 0%, #146B39 45%, #08351C 100%)", plein: "#1BAF4B", accent: "#C9FF4A", encre: "#0B1A10", script: "#12A150", aplat: ["#2FA35C", "#0F7A3B", "#063A1C"] },
  bleu: { fond: "radial-gradient(ellipse 70% 90% at 72% 45%, #1F6BFF 0%, #0B2E8C 50%, #040B2A 100%)", plein: "#1E4DFF", accent: "#7FD8FF", encre: "#06123F", script: "#1F4BFF", aplat: ["#3D6BFF", "#1631C9", "#08155E"] },
  orange: { fond: "radial-gradient(ellipse 75% 95% at 72% 42%, #FF8A1F 0%, #E0530C 55%, #6E2302 100%)", plein: "#FF8A00", accent: "#FFE27A", encre: "#1A0D02", script: "#FF5A1F", aplat: ["#FF8A1F", "#F2470E", "#9E1F03"] },
  violet: { fond: "radial-gradient(ellipse 75% 95% at 72% 42%, #8A4DFF 0%, #4A17B8 55%, #1A0647 100%)", plein: "#6C23DD", accent: "#F0B8FF", encre: "#14052E", script: "#6C23DD", aplat: ["#8A4DFF", "#5A1FD0", "#22085A"] },
  corail: { fond: "radial-gradient(ellipse 75% 95% at 72% 42%, #FF7A6B 0%, #E0344A 55%, #6E0F1F 100%)", plein: "#FF5B5B", accent: "#FFE27A", encre: "#2A0609", script: "#E0344A", aplat: ["#FF8A6B", "#E0344A", "#7A1022"] },
};
const coul = (c) => COULEURS[c] || COULEURS.bleu;

const ICONES = {
  cloche: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/></svg>`,
  ok: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 7"/></svg>`,
  eclair: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9z"/></svg>`,
  graphique: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>`,
};

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
// Espaces insécables avant : ; ? ! et entre un nombre et son unité, pour éviter les coupures.
const NBSP = "\u00A0";
const fr = (s) => esc(s).replace(/ ([:;?!»])/g, NBSP + "$1").replace(/(\d) (?=\d{3}\b)/g, "$1" + NBSP).replace(/(\d) (F|%|M\$|Md\$)/g, "$1" + NBSP + "$2").replace(/\b(\d{1,2}) (?=[a-zà-ÿ])/g, "$1" + NBSP);

/** Portrait détouré. `c` = { w, left|right, top|bottom } en px ; `cls` = nb | nb-doux | nb trame. */
function perso(nom, c, cls = "", style = "") {
  const p = PHOTOS[nom] || PHOTOS.bras;
  const pos = ["left", "right", "top", "bottom"].filter((k) => c[k] != null).map((k) => `${k}:${c[k]}px`).join(";");
  return `<div class="perso ${cls}" style="${pos};width:${c.w}px;height:${Math.round(c.w * p.r)}px;--src:url('${PH(p.f)}');${style}"><img src="${PH(p.f)}"></div>`;
}
/** Fusionne le cadrage par défaut du gabarit et celui du JSON (`cadrage`). */
const cadre = (def, d) => ({ ...def, ...(d.cadrage || {}) });

function fleche({ left, top, w, couleur, rot = 0, ep = 6 }) {
  return `<svg class="abs" style="left:${left}px;top:${top}px;width:${w}px;transform:rotate(${rot}deg);overflow:visible" viewBox="0 0 120 60">
    <path d="M4 50 C 30 10, 70 4, 108 22" fill="none" stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round"/>
    <path d="M92 8 L110 22 L90 34" fill="none" stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function page(w, h, corps, { grain = true } = {}) {
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../../base.css">
<style>body{width:${w}px;height:${h}px}</style></head><body class="${grain ? "grain" : ""}">${corps}</body></html>`;
}
const T = (role, extra = "") => `class="t ${extra}" data-role="${role}"`;

// ═════════════════════════════ YouTube : miniature 1280 × 720 ═════════════════════════════
// Rotation (Moussa) : B tutoriels et outils · C décryptages, tendances, Ils performent ·
// D grandes promesses et listes chiffrées.
const youtube = {
  // B — portrait couleur + pastille d'interface façon notification.
  B(d) {
    const c = coul(d.couleur || "bleu");
    const l1 = d.titre, l2 = d.accent;
    const taille = Math.max(l1.length, (l2 || "").length) > 12 ? 92 : 112;
    return page(1280, 720, `
      <div class="abs" style="inset:0;background:${c.fond}"></div>
      ${perso(d.photo || "sourire", cadre({ w: 690, right: -30, bottom: -60 }, d))}
      <div class="abs" style="left:66px;top:86px;max-width:660px">
        <div ${T("titre", "inter-noir")} style="font-size:${taille}px;color:#fff">${fr(l1)}</div>
        ${l2 ? `<div ${T("titre", "inter-noir")} style="font-size:${taille}px;color:${c.accent}">${fr(l2)}</div>` : ""}
      </div>
      ${d.pastille ? `<div class="abs pastille" style="left:70px;top:${l2 ? 420 : 330}px">
        <div class="pastille-icone" style="background:${c.accent};color:${c.encre}"><div style="width:30px;height:30px">${ICONES[d.icone] || ICONES.cloche}</div></div>
        <div ${T("sous")} style="font-family:Inter;font-weight:700;font-size:38px;color:#fff">${fr(d.pastille)}</div></div>` : ""}
      <div ${T("mineur", "abs signe")} style="left:72px;bottom:40px;font-size:16px;color:rgba(255,255,255,.65)">Max-Morrys</div>`);
  },
  // C — éditorial : serif italique géante + écriture manuscrite, portrait N&B doux.
  C(d) {
    const c = coul(d.couleur || "orange");
    const n = (d.motcle || "").length;
    const taille = n <= 8 ? 230 : n <= 10 ? 200 : 170;
    return page(1280, 720, `
      <div class="abs" style="inset:0;background:radial-gradient(ellipse 80% 100% at 30% 30%, #F4F1EC 0%, #DCD6CC 60%, #C7C0B4 100%)"></div>
      ${perso(d.photo || "bras", cadre({ w: 610, right: -20, bottom: -190 }, d), "nb-doux")}
      ${d.petit ? `<div ${T("sous", "abs signe")} style="left:72px;top:96px;font-size:40px;color:#1a1a1a">${fr(d.petit)}</div>` : ""}
      <div ${T("titre", "abs serif")} style="left:58px;top:150px;font-size:${taille}px;line-height:1;font-style:italic;color:#111;letter-spacing:-6px;white-space:nowrap">${fr(d.motcle)}</div>
      ${d.script ? `<div ${T("titre", "abs script")} style="left:120px;top:${150 + taille + 50}px;font-size:110px;line-height:1;color:${c.script};transform:rotate(-6deg);transform-origin:left;white-space:nowrap">${fr(d.script)}</div>` : ""}
      <div ${T("mineur", "abs signe")} style="left:72px;bottom:40px;font-size:16px;color:#6d665c">Max-Morrys</div>`);
  },
  // D — un mot ou un nombre géant derrière le portrait N&B ; label condensé en bas.
  D(d) {
    const c = coul(d.couleur || "orange");
    const fondMot = d.fond || "2027";
    const taille = fondMot.length <= 4 ? 600 : fondMot.length <= 5 ? 500 : 420;
    const [g0, g1, g2] = c.aplat;
    return page(1280, 720, `
      <div class="abs" style="inset:0;background:linear-gradient(160deg,${g0} 0%,${g1} 55%,${g2} 100%)"></div>
      <div class="abs anton" style="left:0;right:0;top:-70px;text-align:center;font-size:${taille}px;line-height:1;color:rgba(255,240,225,.94);letter-spacing:-6px">${fr(fondMot)}</div>
      ${perso(d.photo || "blazer", cadre({ w: 640, left: 320, bottom: -190 }, d), "nb trame", "filter:drop-shadow(0 25px 40px rgba(0,0,0,.45))")}
      <div ${T("titre", "abs bebas")} style="left:56px;bottom:40px;font-size:78px;color:#fff;line-height:.95">${(d.bas || []).map(fr).join("<br>")}</div>
      <div ${T("mineur", "abs signe")} style="right:56px;bottom:46px;font-size:18px;color:rgba(255,255,255,.85);text-align:right">${fr(d.coin || "")}${d.coin ? "<br>" : ""}<span style="opacity:.75">Max-Morrys</span></div>`);
  },
};

// ═════════════════════════════ YouTube : bannière 2560 × 1440 ═════════════════════════════
// Zone sûre (tous écrans) : 1546 × 423 centrée → x 507-2053, y 509-932. Tout texte y tient.
// Bannières SANS VISAGE (demande de Max, 15/12) : texte centré dans la zone sûre (1546 × 423,
// la seule partie visible partout), décor sur toute la largeur pour la télé.
const bannieresSansVisage = {
  B(d) {
    const c = coul(d.couleur || "bleu");
    const pastilles = (d.pastilles || ["Marketing digital", "IA", "Business en Afrique"]).map((t) =>
      `<div class="pastille" style="position:static"><div class="pastille-icone" style="background:${c.accent};color:${c.encre}"><div style="width:26px;height:26px">${ICONES.eclair}</div></div>
       <div ${T("sous")} data-zone="sure" style="font-family:Inter;font-weight:700;font-size:32px;color:#fff;white-space:nowrap">${fr(t)}</div></div>`).join("");
    return page(2560, 1440, `
      <div class="abs" style="inset:0;background:${c.fond}"></div>
      <div class="abs" style="left:-200px;top:-260px;width:1100px;height:1100px;border-radius:50%;background:${c.accent};opacity:.16;filter:blur(40px)"></div>
      <div class="abs" style="right:-260px;bottom:-320px;width:1200px;height:1200px;border-radius:50%;background:#fff;opacity:.08;filter:blur(40px)"></div>
      <div class="abs" style="left:507px;top:520px;width:1546px;text-align:center">
        <div ${T("titre", "inter-noir")} data-zone="sure" style="font-size:150px;line-height:1;color:#fff;white-space:nowrap">${fr(d.titre || "MAX-MORRYS")}</div>
        <div ${T("titre", "inter-noir")} data-zone="sure" style="font-size:54px;color:${c.accent};margin-top:14px;white-space:nowrap;letter-spacing:-1px">${fr(d.accent || "")}</div>
      </div>
      <div class="abs" style="left:507px;top:810px;width:1546px;display:flex;justify-content:center;gap:24px">${pastilles}</div>`);
  },
  C(d) {
    const c = coul(d.couleur || "orange");
    return page(2560, 1440, `
      <div class="abs" style="inset:0;background:radial-gradient(ellipse 70% 90% at 50% 45%, #F4F1EC 0%, #DCD6CC 60%, #C7C0B4 100%)"></div>
      <div class="abs" style="left:0;right:0;top:470px;height:2px;background:#1a1a1a;opacity:.18"></div>
      <div class="abs" style="left:0;right:0;top:960px;height:2px;background:#1a1a1a;opacity:.18"></div>
      <div class="abs" style="left:507px;top:520px;width:1546px;text-align:center">
        <div ${T("sous", "signe")} data-zone="sure" style="font-size:30px;color:#1a1a1a;letter-spacing:8px">${fr(d.petit || "MAX-MORRYS")}</div>
        <div ${T("titre", "serif")} data-zone="sure" style="font-size:180px;line-height:1;font-style:italic;color:#111;letter-spacing:-5px;white-space:nowrap;margin-top:6px">${fr(d.motcle || "marketing & IA")}</div>
        <div ${T("titre", "script")} data-zone="sure" style="font-size:104px;line-height:1;color:${c.script};transform:rotate(-3deg);white-space:nowrap;margin-top:22px">${fr(d.script || "en Afrique")}</div>
      </div>`);
  },
  D(d) {
    const c = coul(d.couleur || "orange");
    const mot = d.geant || "MARKETING";
    return page(2560, 1440, `
      <div class="abs" style="inset:0;background:${c.fond}"></div>
      <div class="abs anton" aria-hidden="true" style="left:-40px;right:-40px;top:250px;text-align:center;font-size:520px;line-height:.85;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.28);white-space:nowrap">${fr(mot)}</div>
      <div class="abs anton" aria-hidden="true" style="left:-40px;right:-40px;top:700px;text-align:center;font-size:520px;line-height:.85;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.18);white-space:nowrap">${fr(mot)}</div>
      <div class="abs" style="left:507px;top:560px;width:1546px;text-align:center">
        <div ${T("titre", "anton")} data-zone="sure" style="font-size:170px;line-height:.95;color:#fff;white-space:nowrap;letter-spacing:-2px">${fr(d.titre || "MAX-MORRYS")}</div>
        <div ${T("titre", "bebas")} data-zone="sure" style="font-size:72px;line-height:1;color:#111;background:#fff;display:inline-block;padding:4px 22px;margin-top:14px;white-space:nowrap">${fr(d.accent || "")}</div>
      </div>`);
  },
};

const banniere = {
  B(d) {
    if (d.sansVisage) return bannieresSansVisage.B(d);
    const c = coul(d.couleur || "bleu");
    return page(2560, 1440, `
      <div class="abs" style="inset:0;background:${c.fond}"></div>
      ${perso(d.photo || "sourire", cadre({ w: 1000, left: 1480, top: 455 }, d), "", "filter:drop-shadow(0 30px 60px rgba(0,0,0,.45))")}
      <div class="abs" style="left:560px;top:540px">
        <div ${T("titre", "inter-noir")} data-zone="sure" style="font-size:150px;color:#fff;white-space:nowrap">${fr(d.titre || "MAX-MORRYS")}</div>
        <div ${T("titre", "inter-noir")} data-zone="sure" style="font-size:58px;color:${c.accent};margin-top:10px;white-space:nowrap;letter-spacing:-1.5px">${fr(d.accent || "")}</div>
      </div>
      ${d.pastille ? `<div class="abs pastille" style="left:565px;top:800px">
        <div class="pastille-icone" style="background:${c.accent};color:${c.encre}"><div style="width:30px;height:30px">${ICONES[d.icone] || ICONES.eclair}</div></div>
        <div ${T("sous")} data-zone="sure" style="font-family:Inter;font-weight:700;font-size:36px;color:#fff;white-space:nowrap">${fr(d.pastille)}</div></div>` : ""}`);
  },
  C(d) {
    if (d.sansVisage) return bannieresSansVisage.C(d);
    const c = coul(d.couleur || "orange");
    return page(2560, 1440, `
      <div class="abs" style="inset:0;background:radial-gradient(ellipse 70% 90% at 40% 45%, #F4F1EC 0%, #DCD6CC 60%, #C7C0B4 100%)"></div>
      ${perso(d.photo || "bras", cadre({ w: 900, left: 1500, top: 430 }, d), "nb-doux")}
      <div ${T("sous", "abs signe")} data-zone="sure" style="left:560px;top:540px;font-size:30px;color:#1a1a1a;white-space:nowrap">${fr(d.petit || "MAX-MORRYS")}</div>
      <div ${T("titre", "abs serif")} data-zone="sure" style="left:548px;top:580px;font-size:190px;line-height:1;font-style:italic;color:#111;letter-spacing:-5px;white-space:nowrap">${fr(d.motcle || "marketing & IA")}</div>
      <div ${T("titre", "abs script")} data-zone="sure" style="left:640px;top:790px;font-size:110px;line-height:1;color:${c.script};transform:rotate(-4deg);transform-origin:left;white-space:nowrap">${fr(d.script || "en Afrique")}</div>`);
  },
  D(d) { return bannieresSansVisage.D(d); },
};

// ═════════════════════════════ Podcast : 1000 × 1000 dessiné, rendu × 3 = 3000 × 3000 ═════════════════════════════
// La POCHETTE D'ÉMISSION est unique (Spotify n'en affiche qu'une) ; les vignettes d'épisode
// alternent : A interview · B solo · C débrief / actu.
function podcastPiece(concept, d, episode) {
  const nom = d.nom || "LE LABO", sous = d.sousTitre || "CEUX QUI CONSTRUISENT", avec = d.avec || "avec Max-Morrys";
  const num = d.episode || "", titre = d.titreEpisode || "";
  if (concept === "A") return page(1000, 1000, `
    <div class="abs" style="inset:0;background:${d.fondCouleur || "#1E4DFF"}"></div>
    ${perso(d.photo || "bras", cadre({ w: 900, left: 60, bottom: -260 }, d), "nb trame")}
    ${episode ? `<div ${T("sous", "abs bebas")} style="left:60px;top:56px;font-size:64px;color:#fff">${fr(num)}</div>
      <div ${T("sous")} style="position:absolute;left:60px;top:128px;width:560px;font-family:Inter;font-weight:800;font-size:46px;line-height:1.08;color:#fff">${fr(titre)}</div>` : ""}
    <div ${T("titre", "abs anton")} style="left:52px;bottom:150px;font-size:250px;line-height:.9;color:#fff;letter-spacing:-3px">${fr(nom)}</div>
    <div ${T("sous", "abs bebas")} style="left:60px;bottom:78px;font-size:74px;color:${d.fondCouleur || "#1E4DFF"};background:#fff;padding:0 16px;line-height:1.05">${fr(sous)}</div>
    <div ${T("mineur", "abs signe")} style="right:44px;bottom:330px;font-size:30px;color:#fff;writing-mode:vertical-rl;transform:rotate(180deg)">${fr(avec)}</div>`);
  if (concept === "B") return page(1000, 1000, `
    <div class="abs" style="inset:0;background:#F2EDE4"></div>
    <div class="abs" style="left:290px;top:170px;width:620px;height:620px;border-radius:50%;background:#E3DCD0"></div>
    ${perso(d.photo || "sourire", cadre({ w: 760, left: 250, top: 250 }, d), "nb-doux")}
    <div ${T("sous", "abs signe")} style="right:56px;top:56px;font-size:26px;color:#FF5B14;text-align:right;line-height:1.35">${fr(sous)}<br><span style="color:#6f675c">${fr(avec)}</span></div>
    ${episode ? `<div class="abs" style="left:56px;top:150px;width:420px"><div ${T("sous", "signe")} style="font-size:26px;color:#1a1a1a">${fr(num)}</div>
      <div ${T("sous", "serif")} style="font-size:56px;line-height:1.02;color:#1a1a1a;margin-top:10px;font-style:italic">${fr(titre)}</div></div>` : ""}
    <div ${T("titre", "abs anton")} style="left:48px;bottom:40px;font-size:300px;line-height:.86;color:#FF5B14;letter-spacing:-4px">${fr(nom).replace(" ", "<br>")}</div>`);
  // C — titre fluo posé sur le visage
  return page(1000, 1000, `
    <div class="abs" style="inset:0;background:#E6E6E3"></div>
    ${perso(d.photo || "boubou", cadre({ w: 1000, left: 0, top: 40 }, d), "nb trame")}
    <div class="abs" style="left:0;right:0;bottom:0;height:380px;background:linear-gradient(0deg,rgba(10,10,10,.82) 0%,rgba(10,10,10,.45) 55%,transparent 100%)"></div>
    <div class="abs" style="left:0;right:0;top:${episode ? 300 : 270}px;text-align:center">
      <div ${T("titre", "anton")} style="font-size:330px;line-height:.86;color:#E2FF1A;letter-spacing:-4px">${fr(nom)}</div>
      <div ${T("sous", "bebas")} style="font-size:96px;color:#E2FF1A;margin-top:14px;letter-spacing:2px">${fr(sous)}</div></div>
    ${episode ? `<div class="abs" style="left:50px;top:50px;background:#E2FF1A;padding:10px 20px"><span ${T("sous", "bebas")} style="font-size:54px;color:#111">${fr(num)}</span></div>
      <div ${T("sous")} style="position:absolute;left:50px;right:50px;bottom:58px;font-family:Inter;font-weight:800;font-size:50px;line-height:1.05;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.7)">${fr(titre)}</div>`
      : `<div ${T("mineur", "abs signe")} style="left:0;right:0;bottom:56px;text-align:center;font-size:28px;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.7)">${fr(avec)}</div>`}`);
}

// ═════════════════════════════ Formations : couverture 1600 × 900, post 1080 × 1350, story 1080 × 1920 ═════════════════════════════
// Identité par formation : A premium / longues · B grand public / rapides · C lancements et masterclasses.
function formation(concept, format, d) {
  const lanc = format === "lancement", story = format === "story";
  const W = story ? 1080 : lanc ? 1080 : 1600, H = story ? 1920 : lanc ? 1350 : 900;
  const t1 = d.titre1 || "COMMUNITY MANAGER", t2 = d.titre2 || "FREELANCE", url = d.url || "edu.maxmorrys.me";
  const badge = d.badge || (format === "couverture" ? "Formation en ligne" : "Bientôt");
  const infos = d.infos || [];
  const vertical = lanc || story;
  const sig = (couleur) => `<div ${T("mineur", "abs signe")} style="right:${vertical ? 64 : 80}px;${vertical ? "top:60px" : "bottom:64px"};font-size:${story ? 24 : 18}px;color:${couleur}">${fr(badge)} · Max-Morrys</div>`;
  if (concept === "A") { // Masterclass N&B éditoriale
    const ph = story ? { w: 1000, left: 40, top: 160 } : lanc ? { w: 900, left: 90, top: 60 } : { w: 720, right: -20, top: 60 };
    return page(W, H, `
      <div class="abs" style="inset:0;background:radial-gradient(ellipse 70% 90% at ${vertical ? "50% 30%" : "68% 40%"}, #9c9c9c 0%, #4a4a4a 55%, #1a1a1a 100%)"></div>
      ${perso(d.photo || "bras", cadre(ph, d), "nb")}
      <div class="abs" style="${vertical ? `left:0;right:0;bottom:0;height:${story ? 900 : 600}px` : "left:0;top:0;bottom:0;width:920px"};background:linear-gradient(${vertical ? "0deg" : "90deg"},rgba(0,0,0,.9) 0%,rgba(0,0,0,.6) 55%,transparent 100%)"></div>
      <div class="abs" style="left:${vertical ? 70 : 80}px;${vertical ? `bottom:${story ? 330 : 160}px` : "top:150px"}">
        <div ${T("sous", "signe")} style="font-size:${story ? 32 : 24}px;color:#e0e0e0;margin-bottom:16px">${fr(d.surtitre || "Masterclass en ligne")}</div>
        <div ${T("titre", "anton")} style="font-size:${story ? 150 : vertical ? 120 : 124}px;line-height:.92;color:#fff;letter-spacing:-1px">${vertical ? fr(t1) : fr(t1).replace(" ", "<br>")}<br>${fr(t2)}</div>
      </div>
      <div class="abs" style="left:${vertical ? 70 : 84}px;bottom:${story ? 200 : vertical ? 64 : 84}px;display:flex;flex-wrap:wrap;gap:22px;max-width:${W - 160}px">${infos.map((x) => `<div ${T("sous")} style="font-family:Inter;font-weight:600;font-size:${story ? 30 : vertical ? 24 : 22}px;color:#fff;border-left:2px solid #fff;padding-left:12px">${fr(x)}</div>`).join("")}</div>
      ${sig("#fff")}`);
  }
  if (concept === "B") { // Aplat orange + portrait souriant + condensé + manuscrit
    const c = coul(d.couleur || "orange");
    const rond = story ? "left:90px;top:860px;width:900px;height:900px" : lanc ? "left:180px;top:560px;width:760px;height:760px" : "right:60px;top:80px;width:780px;height:780px";
    const ph = story ? { w: 1000, left: 40, bottom: 0 } : lanc ? { w: 760, left: 190, bottom: -10 } : { w: 820, right: 40, bottom: -40 };
    const accroche = d.accroche || ["DEVIENS", "COMMUNITY", "MANAGER"];
    return page(W, H, `
      <div class="abs" style="inset:0;background:${c.plein}"></div>
      <div class="abs" style="${rond};border-radius:50%;background:rgba(255,255,255,.62)"></div>
      ${perso(d.photo || "sourire", cadre(ph, d))}
      <div class="abs" style="left:${vertical ? 70 : 80}px;top:${story ? 150 : vertical ? 80 : 100}px">
        <div ${T("titre", "anton")} style="font-size:${story ? 128 : vertical ? 104 : 104}px;line-height:.92;color:#111;letter-spacing:-1px">${accroche.map(fr).join("<br>")}</div>
        <div ${T("titre", "script")} style="font-size:${story ? 180 : 150}px;line-height:.85;color:#fff;margin-top:40px;transform:rotate(-5deg);transform-origin:left">${fr(d.script || "freelance")}</div>
      </div>
      ${format === "couverture" && infos.length ? `<div ${T("sous", "abs")} style="left:84px;bottom:80px;background:#111;color:#fff;border-radius:999px;padding:14px 28px;font-family:Inter;font-weight:700;font-size:26px">${infos.map(fr).join(" · ")}</div>` : ""}
      ${fleche({ left: story ? 780 : vertical ? 760 : 620, top: story ? 560 : vertical ? 320 : 480, w: 170, couleur: "#111", rot: vertical ? 40 : 10 })}
      ${sig("#111")}`);
  }
  // C — cinématique nuit + écriture néon
  const ph = story ? { w: 1500, left: -210, top: 210 } : lanc ? { w: 1000, left: 40, top: 160 } : { w: 720, right: 80, top: 40 };
  return page(W, H, `
    <div class="abs" style="inset:0;background:radial-gradient(ellipse 70% 80% at ${vertical ? "50% 35%" : "70% 40%"}, #1F5BD6 0%, #0B1F5C 45%, #030817 100%)"></div>
    <div class="abs" style="inset:0;background:repeating-linear-gradient(90deg, rgba(120,180,255,.06) 0 2px, transparent 2px 90px)"></div>
    ${perso(d.photo || "bras", cadre(ph, d), "", "filter:saturate(.6) brightness(.9) drop-shadow(0 0 40px rgba(60,160,255,.35))")}
    ${vertical ? `<div class="abs" style="left:0;right:0;bottom:0;height:${story ? 1000 : 640}px;background:linear-gradient(0deg,rgba(3,8,23,.95) 0%,rgba(3,8,23,.6) 60%,transparent 100%)"></div>` : ""}
    <div ${T("titre", "abs bebas")} style="left:${vertical ? 70 : 80}px;${vertical ? `bottom:${story ? 600 : 400}px` : "top:220px"};font-size:${story ? 150 : 120}px;line-height:.9;color:#fff">${fr(t1).replace(" ", "<br>")}</div>
    <div ${T("titre", "abs script")} style="left:${vertical ? 110 : 140}px;${vertical ? `bottom:${story ? 370 : 190}px` : "top:430px"};font-size:${story ? 250 : 220}px;line-height:.8;color:#4FE3FF;text-shadow:0 0 18px rgba(79,227,255,.75), 0 0 2px #fff;transform:rotate(-7deg);white-space:nowrap">${fr(d.script || t2.toLowerCase())}</div>
    ${d.date ? `<div ${T("sous", "abs")} style="left:${vertical ? 70 : 84}px;${vertical ? `bottom:${story ? 200 : 60}px` : "bottom:60px"};font-family:Inter;font-weight:800;font-size:${story ? 40 : 30}px;color:#fff;background:rgba(79,227,255,.18);border:1.5px solid #4FE3FF;border-radius:999px;padding:10px 26px">${fr(d.date)}</div>` : ""}
    ${sig("#9fc4ff")}`);
}

// ═════════════════════════════ Registre : type → concept → { w, h, echelle, vignette, html } ═════════════════════════════
export const GABARITS = {
  youtube: { concepts: ["B", "C", "D"], w: 1280, h: 720, echelle: 1, vignette: 160, rendu: (k, d) => youtube[k](d) },
  banniere: { concepts: ["B", "C", "D"], w: 2560, h: 1440, echelle: 1, vignette: 640, zone: { x: 507, y: 509, w: 1546, h: 423 }, rendu: (k, d) => banniere[k](d) },
  "podcast-pochette": { concepts: ["A", "B", "C"], w: 1000, h: 1000, echelle: 3, vignette: 300, rendu: (k, d) => podcastPiece(k, d, false) },
  "podcast-episode": { concepts: ["A", "B", "C"], w: 1000, h: 1000, echelle: 3, vignette: 300, rendu: (k, d) => podcastPiece(k, d, true) },
  "formation-couverture": { concepts: ["A", "B", "C"], w: 1600, h: 900, echelle: 1, vignette: 400, rendu: (k, d) => formation(k, "couverture", d) },
  "formation-lancement": { concepts: ["A", "B", "C"], w: 1080, h: 1350, echelle: 1, vignette: 300, rendu: (k, d) => formation(k, "lancement", d) },
  "formation-story": { concepts: ["A", "B", "C"], w: 1080, h: 1920, echelle: 1, vignette: 270, rendu: (k, d) => formation(k, "story", d) },
};

// Lisibilité minimale en vignette (px à la taille réduite) par rôle de texte.
export const MIN_VIGNETTE = { titre: 9, sous: 4.5, mineur: 0 };
