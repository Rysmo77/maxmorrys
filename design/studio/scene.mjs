#!/usr/bin/env node
/* SCÈNE — un script JSON devient une créa animée (HTML), prête pour rendre.mjs.

       node design/studio/scene.mjs <script.json>            → design/studio/creas/<slug>/story.html
       node design/studio/scene.mjs <script.json> --rendre   → idem, puis vérification et rendu MP4

   Les agents (Kader, Salimata, Mariam) écrivent un JSON, jamais du HTML. Mode d'emploi
   complet et exemples : .claude/skills/mm-agent-kader/references/video-motion.md.

   ─── La grille (29/11/2026, « version raffinée ») ─────────────────────────
   Canevas 1080 × 1920. Marges latérales 96 px. Zone sûre : 240 px en haut, 400 px en bas
   (interface Instagram / TikTok) → la scène vit dans 888 × 1280 px, sur une base de 8 px.
   Un seul point focal par scène : titre au tiers haut et support au tiers bas (« haut-bas »),
   ou bloc centré optiquement (« centre »). Jamais un bloc collé en haut avec du vide dessous.
   Échelle typographique (jetons du DS) : display 128 px / 0,95 · titre 84 px · corps 40 px /
   1,35 · étiquette mono 30 px — trois tailles au plus par scène. L'habillage (logo + nom)
   n'apparaît qu'en ouverture et en fermeture ; entre les deux, un indicateur de progression
   reste au même endroit. Chaque changement de scène passe sous un volet au dégradé de marque.

   {
     "slug": "…", "format": "story", "territoire": "forme|informe|transforme|digitalise",
     "etiquette": "Ton argent · Alerte du 09/10/2026",   // une fois, en ouverture, sur une ligne
     "registre": "tu", "musique": "hella-bumps", "bokeh": false,
     "sources": ["…"],
     "scenes": [ { "type": "…", "duree": 3.5, … }, … ]
   }

   Types de scène et champs :
     titre          titre, corps?                          ouverture typographique
     photo          photo {scene, lieu} | image, titre, corps?   photo plein cadre, texte sur dégradé sombre
     reflexe        numero, titre (≤ 6 mots), corps (1 ligne), glyphe? | appel? | photo?   gabarit constant d'une série
     etapes         titre, etapes[2-4]
     chiffre        chiffre, titre?, corps?, source, pulse?   un nombre posé (pulse : pulsation légère)
     compteur       valeur, prefixe?, suffixe?, titre, corps?, source   un nombre qui défile (une quantité, pas un numéro)
     mythe_realite  titre?, mythe, realite
     erreur         titre?, erreur, correction, pourquoi?
     comparatif     titre, gaucheTitre, gauche[], droiteTitre, droite[], verdict?
     quiz           question, options[2-4], reponse (A-D), explication?
     citation       citation, auteur
     mots           texte ("[mot]" accentué), tempo?        typographie cinétique
     illustration   glyphe (icons.ts), titre, corps?
     telephone      titre?, appel {nom, numero?, tampon?} | messages [{de, texte}] | notification | bouton
     barre          titre, barres [{label, valeur, affiche?}], source?
     bokeh          comme titre, sur halos diffus
     cta            titre, corps?, bouton                   fermeture, un seul par créa
   Sur toute scène : "photo": {…} (fond plein cadre), "bokeh": true. "affiche": true choisit
   l'image fixe. Un mot entre [crochets] dans un titre prend la teinte du territoire. */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { imageDe, promptReel } from "./images.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const TERRITOIRES = { forme: "Je te forme", informe: "Je t'informe", transforme: "Je te transforme", digitalise: "Je te digitalise" };
const TYPES = ["titre", "photo", "reflexe", "etapes", "chiffre", "compteur", "mythe_realite", "erreur", "comparatif", "quiz",
  "citation", "mots", "illustration", "telephone", "barre", "bokeh", "cta"];
const MM_ICONS = JSON.parse(readFileSync(join(ICI, "../../src/design-system/icons.ts"), "utf8").match(/export const MM_ICONS[^=]*=\s*(\{.*\});/)[1]);

const die = (m) => { console.error(`✖ ${m}`); process.exit(2); };
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Un montant ou une date ne se coupe pas ; le dernier mot d'un titre ne reste jamais seul.
const insec = (s) => String(s ?? "").replace(/(\d) (?=\d{3}\b)/g, "$1\u00A0").replace(/(\d) (F|%|FCFA)\b/g, "$1\u00A0$2");
const txt = (s) => esc(insec(s));
const sansVeuve = (s) => s.replace(/ (\S+)$/, "\u00A0$1");
// Un mot à trait d'union (« Enregistre-le ») ne se coupe pas : la police n'a pas le trait
// insécable U+2011, on l'enveloppe donc dans un bloc qui ne passe pas à la ligne.
const accent = (s) => esc(sansVeuve(insec(s))).replace(/\[([^\]]+)\]/g, '<span class="accent">$1</span>')
  .replace(/([\p{L}’']+(?:-[\p{L}’']+)+)/gu, '<span class="insecable">$1</span>');
const brut = (s) => String(s ?? "").replace(/[[\]]/g, "");
const SVG_CROIX = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const SVG_COCHE = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 7"/></svg>';

const args = process.argv.slice(2);
const fichier = args.find((a) => !a.startsWith("--"));
if (!fichier) die("usage : node design/studio/scene.mjs <script.json> [--rendre]");
let s;
try { s = JSON.parse(readFileSync(fichier, "utf8")); } catch (e) { die(`JSON illisible : ${e.message}`); }

if (!/^[a-z0-9-]{3,60}$/.test(s.slug || "")) die("slug manquant ou invalide (minuscules, chiffres, tirets)");
const format = s.format || "story";
if (!["story", "feed"].includes(format)) die(`format « ${format} » : story ou feed`);
const territoire = s.territoire || "forme";
if (!TERRITOIRES[territoire]) die(`territoire « ${territoire} » : ${Object.keys(TERRITOIRES).join(", ")}`);
if (!Array.isArray(s.scenes) || !s.scenes.length) die("aucune scène");
s.etiquette ??= s.sourcil; // ancien nom
let nbBoutons = 0;
const avert = [];
for (const [i, sc] of s.scenes.entries()) {
  const n = `scène ${i + 1} (${sc.type})`;
  if (!TYPES.includes(sc.type)) die(`${n} : type inconnu (${TYPES.join(", ")})`);
  if (["chiffre", "compteur"].includes(sc.type) && !sc.source) die(`${n} : la source est obligatoire`);
  if (sc.type === "cta") nbBoutons++;
  if (sc.type === "compteur" && !(Number.isInteger(Number(sc.valeur)) && Number(sc.valeur) >= 0 && Number(sc.valeur) < 1e6)) die(`${n} : valeur entière de 0 à 999 999`);
  for (const g of [sc.glyphe].filter(Boolean)) if (!MM_ICONS[g]) die(`${n} : glyphe « ${g} » inconnu (${Object.keys(MM_ICONS).join(", ")})`);
  if (sc.type === "photo" && !sc.photo && !sc.image) die(`${n} : "photo": { "scene": "…", "lieu": "…" } attendu`);
  if (sc.type === "reflexe" && brut(sc.titre).split(/\s+/).length > 6) avert.push(`${n} : titre de plus de 6 mots`);
  // Temps de lecture : 1,8 s par ligne lue (display ≈ 14 car./ligne, titre ≈ 21, corps ≈ 44).
  const lignes = [[sc.titre, sc.type === "titre" || sc.type === "photo" || sc.type === "cta" ? 14 : 21], [sc.corps, 44], [sc.question, 21], [sc.texte, 14]]
    .reduce((a, [t, c]) => a + (t ? brut(t).length / c : 0), 0) + (sc.etapes || []).reduce((a, e) => a + e.length / 30, 0);
  const d = Number(sc.duree || 3.5);
  if (lignes * 1.8 + 0.4 > d + 0.05) avert.push(`${n} : ≈ ${lignes.toFixed(1)} ligne(s) à lire en ${d} s (1,8 s par ligne visé : ${(lignes * 1.8 + 0.4).toFixed(1)} s) — allonge ou allège`);
}
if (nbBoutons > 1) die("un seul appel à l'action (scène cta) par créa");

for (const sc of s.scenes) {
  if (sc.image) sc._img = resolve(sc.image);
  else if (sc.photo) {
    process.stderr.write(`… photo : ${sc.photo.scene.slice(0, 70)}\n`);
    sc._img = await imageDe(promptReel(sc.photo.scene, sc.photo.lieu));
  }
}

const story = format === "story";
const SORTIE = 0.3;   // le contenu sort 0,3 s avant la frontière, sous le volet
const VOLET = 0.75;   // durée du volet ; il couvre l'écran pile à la frontière
const PAS = 0.38;     // échelonnement des entrées (300-500 ms)
const dossierCrea = join(ICI, "creas", s.slug);
const versCrea = (f) => relative(dossierCrea, f).split("\\").join("/");
const total = s.scenes.reduce((a, sc) => a + Number(sc.duree || 3.5), 0);
const nReflexes = s.scenes.filter((x) => x.type === "reflexe").length;

const blocs = [];
const fonds = [];
let t0 = 0;
let affiche = null;
let kReflexe = 0;
const debutReflexes = [];

const bokeh = (fin, t) => {
  // Lumière très diffuse : grands disques, flou ≥ 120 px, opacité 0,15-0,3, dérive lente.
  const C = ["var(--teinte)", "var(--teinte-2)", "var(--mm-corail)", "var(--teinte)"];
  const P = [[-260, 180, 820], [520, 520, 700], [-120, 1100, 900], [600, 1320, 620]];
  return C.map((c, k) => `<div class="halo flotte" style="--c:${c}; left:${P[k][0]}px; top:${P[k][1]}px; --taille:${P[k][2]}px; --opacite:${[0.26, 0.2, 0.16, 0.22][k]}; --dx:${[60, -50, 40, -60][k]}px; --dy:${[-40, 50, -50, 30][k]}px; --duree-boucle:${11 + k * 2}s; --phase:${k * 2}s"></div>`).join("");
};

s.scenes.forEach((sc, i) => {
  const d = Number(sc.duree || 3.5);
  const premier = i === 0, dernier = i === s.scenes.length - 1;
  const fin = dernier ? "999s" : `${(t0 + d - SORTIE).toFixed(2)}s`;
  const T = (x) => `${(t0 + x).toFixed(2)}s`;
  let k = 0; // rang d'entrée dans la scène
  const at = (pas = 1) => { const t = 0.15 + k * PAS; k += pas; return `--t:${T(t)}; --fin:${fin}`; };
  const surPhoto = Boolean(sc._img);
  let mise = "centre"; // centre | haut-bas | bas
  let h = "";

  // Habillage : logo + nom en ouverture et en fermeture seulement ; l'étiquette une fois, en ouverture.
  const entete = (premier || dernier) ? `<header class="entete-scene monte" style="${at(0)}"${surPhoto ? ' data-fond="#14171c"' : ""}>
      <span class="pastille"><img src="${esc(versCrea(join(ICI, "../../public/icone-mm.png")))}" alt=""></span><span class="nom-marque">Max-Morrys</span>
    </header>` : "";
  const etiquette = premier && s.etiquette ? `<p class="etiquette-ligne monte" style="${at()}">${txt(s.etiquette)}</p>` : (sc.etiquette ? `<p class="etiquette-ligne monte" style="${at()}">${txt(sc.etiquette)}</p>` : "");

  if (sc._img) fonds.push(`<div class="photo-fond" style="--t:${T(-0.05)}; --fin:${dernier ? "999s" : T(d)}; --d:${d + 0.8}s; --kb-x:${i % 2 ? -30 : 30}px; --cadre:${esc(sc.photo?.cadre || "50% 35%")}"><img src="${esc(versCrea(sc._img))}" alt=""><div class="voile-sombre"></div></div>`);
  if (sc.bokeh || sc.type === "bokeh") fonds.push(`<div class="calque-bokeh" style="--t:${T(0)}; --fin:${fin}">${bokeh(fin)}</div>`);

  const glyphe = (nom, dt) => {
    const g = MM_ICONS[nom], w = g.w ?? 2.2;
    let j = 0;
    const tr = (el) => el.replace(/\/>$/, ` pathLength="1" class="trace" style="--t:${T(dt + 0.18 * j++)}"/>`);
    const traces = [
      ...(g.r || []).map(([x, y, ww, hh, rx]) => tr(`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="${rx}"/>`)),
      ...(g.p || []).map((dd) => tr(`<path d="${dd}"/>`)),
      ...(g.c || []).map(([cx, cy, r]) => tr(`<circle cx="${cx}" cy="${cy}" r="${r}"/>`)),
    ];
    return `<svg viewBox="-2 -2 28 28" fill="none" stroke="var(--teinte-texte)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${traces.join("")}</svg>`;
  };
  const telephone = (o) => {
    const ecran = [];
    if (o.appel) {
      const a = o.appel;
      ecran.push(`<div class="appel">
          <p class="appel-statut">Appel entrant</p>
          <p class="appel-nom"><span class="barre" style="--tb:${T(a.barre === false ? 999 : 1.3)}">${txt(a.nom)}</span></p>
          ${a.numero ? `<p class="appel-num">${txt(a.numero)}</p>` : ""}
          <div class="appel-boutons"><span class="rond rond--refus presse" style="--tp:${T(1.1)}" data-garde>${SVG_CROIX}</span><span class="rond rond--ok">${SVG_COCHE}</span></div>
        </div>`);
      if (a.tampon) ecran.push(`<div class="tampon arrive" style="--t:${T(1.6)}; --fin:${fin}"><span>${txt(a.tampon)}</span></div>`);
    }
    if (o.notification) ecran.push(`<div class="notif tombe" style="--t:${T(0.6)}; --fin:${fin}"><p class="notif-titre">${txt(o.notification.titre)}</p><p class="notif-texte">${txt(o.notification.texte)}</p></div>`);
    if (o.messages) ecran.push(`<div class="fil">${o.messages.map((m, q) => `<p class="bulle bulle--${m.de === "moi" ? "moi" : "autre"} monte" style="--t:${T(0.4 + q * 0.6)}; --fin:${fin}">${txt(m.texte)}</p>`).join("")}</div>`);
    if (o.bouton) ecran.push(`<span class="bouton-ecran presse" style="--tp:${T(0.9 + (o.messages || []).length * 0.6)}" data-garde>${txt(o.bouton)}</span>`);
    // Le téléphone entre DÉJÀ rempli : son écran est là dès la première image.
    return `<div class="tel arrive" style="--t:${T(0.1)}; --fin:${fin}" data-garde><div class="ecran">${ecran.join("")}</div></div>`;
  };

  switch (sc.type) {
    case "titre":
    case "bokeh":
      h = `${entete}${etiquette}<h1 class="display monte" style="${at()}">${accent(sc.titre)}</h1>
        ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}`;
      break;
    case "photo":
      mise = "bas";
      h = `${entete}<div class="pile">${etiquette}<h1 class="display monte" style="${at()}">${accent(sc.titre)}</h1>
        ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}</div>`;
      break;
    case "reflexe": {
      mise = "haut-bas";
      kReflexe++;
      debutReflexes.push(t0);
      const visuel = sc.appel || sc.messages || sc.notification ? telephone(sc)
        : sc.glyphe ? `<div class="medaillon arrive" style="--t:${T(0.1)}; --fin:${fin}" data-garde>${glyphe(sc.glyphe, 0.15)}</div>` : "";
      h = `<div class="pile">
          <p class="numero mono monte" style="${at()}">${txt(sc.numero || String(kReflexe).padStart(2, "0"))}</p>
          <h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2>
          ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}
        </div>${visuel ? `<div class="support${sc.appel || sc.messages ? " support--tel" : ""}">${visuel}</div>` : ""}`;
      break;
    }
    case "etapes":
      mise = "haut-bas";
      h = `<div class="pile">${etiquette}<h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2></div>
        <div class="support liste" style="${at()}">${(sc.etapes || []).map((e, q) => `<div class="carte etape"><span class="num">${String(q + 1).padStart(2, "0")}</span><span class="txt">${txt(e)}</span></div>`).join("")}</div>`;
      break;
    case "chiffre":
      mise = sc.titre ? "haut-bas" : "centre"; // sans titre : étiquette, nombre et texte forment un seul bloc centré
      h = `<div class="pile">${etiquette}${sc.titre ? `<h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2>` : ""}</div>
        <div class="support support--chiffre">
          <div class="chiffre-pose arrive" style="${at()}"><span class="${sc.pulse ? "pulse" : ""}" style="--tp:${T(1.2)}">${txt(sc.chiffre)}</span></div>
          ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}
          <p class="source mono monte" style="${at()}">Source · ${txt(sc.source)}</p>
        </div>`;
      break;
    case "compteur": {
      mise = "haut-bas";
      const v = Number(sc.valeur), mil = Math.floor(v / 1000), unites = v % 1000;
      h = `<div class="pile">${etiquette}<h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2></div>
        <div class="support support--chiffre">
          <div class="compteur" style="--a:${mil >= 1 ? mil : unites}; --b:${unites}; --t:${T(0.5)}; --fin:${fin}; --dc:${Math.min(1.6, d * 0.45)}s" data-garde>
            ${sc.prefixe ? `<span class="compteur-txt">${txt(sc.prefixe)}</span>` : ""}<span class="cpt-a"></span>${mil >= 1 ? '<span class="cpt-b"></span>' : ""}${sc.suffixe ? `<span class="compteur-txt">${txt(sc.suffixe)}</span>` : ""}
          </div>
          ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}
          <p class="source mono monte" style="${at()}">Source · ${txt(sc.source)}</p>
        </div>`;
      break;
    }
    case "mythe_realite":
      mise = sc.titre ? "haut-bas" : "centre";
      h = `${sc.titre ? `<div class="pile"><h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2></div>` : ""}
        <div class="support pile-cartes">
          <div class="carte monte" style="${at()}"><p class="etiquette">Mythe</p><p class="soustitre"><span class="barre" style="--tb:${T(1.4)}">${txt(sc.mythe)}</span></p></div>
          <div class="carte carte--teinte arrive" style="${at(2)}"><p class="etiquette" style="color:var(--teinte-texte)">Réalité</p><p class="soustitre">${txt(sc.realite)}</p></div>
        </div>`;
      break;
    case "erreur":
      mise = sc.titre ? "haut-bas" : "centre";
      h = `${sc.titre ? `<div class="pile"><h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2></div>` : ""}
        <div class="support pile-cartes">
          <div class="carte monte rangee" style="${at()}"><span class="croix">${SVG_CROIX}</span><div><p class="etiquette">L'erreur</p><p class="corps corps--fort"><span class="barre" style="--tb:${T(1.3)}">${txt(sc.erreur)}</span></p></div></div>
          <div class="carte carte--teinte arrive" style="${at(2)}"><div class="rangee"><span class="coche">${SVG_COCHE}</span><p class="etiquette" style="color:var(--teinte-texte)">Fais plutôt</p></div>
            <p class="soustitre">${txt(sc.correction)}</p>${sc.pourquoi ? `<p class="corps">${txt(sc.pourquoi)}</p>` : ""}</div>
        </div>`;
      break;
    case "comparatif": {
      mise = "haut-bas";
      const col = (titre, items, nuit) => `<div class="carte ${nuit ? "carte--nuit" : ""} monte" style="${at()}"><p class="soustitre">${txt(titre)}</p>${(items || []).map((x) => `<p class="corps">${txt(x)}</p>`).join("")}</div>`;
      h = `<div class="pile"><h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2></div>
        <div class="support"><div class="duo">${col(sc.gaucheTitre, sc.gauche, false)}${col(sc.droiteTitre, sc.droite, true)}</div>
        ${sc.verdict ? `<p class="corps corps--fort monte" style="${at()}">${txt(sc.verdict)}</p>` : ""}</div>`;
      break;
    }
    case "quiz": {
      mise = "haut-bas";
      const rep = String(sc.reponse || "").toUpperCase();
      h = `<div class="pile"><h2 class="titre monte" style="${at()}">${accent(sc.question)}</h2></div>
        <div class="support liste" style="${at()}">${(sc.options || []).map((o, q) => `<div class="carte etape"><span class="num">${"ABCD"[q]}</span><span class="txt">${txt(o)}</span></div>`).join("")}
        ${rep ? `<div class="carte carte--teinte rangee arrive" style="--t:${T(d * 0.58)}; --fin:${fin}"><span class="coche">${SVG_COCHE}</span><p class="corps corps--fort">Réponse ${txt(rep)}${sc.explication ? ` : ${txt(sc.explication)}` : ""}</p></div>` : ""}</div>`;
      break;
    }
    case "citation":
      h = `<p class="titre monte" style="${at()}">« ${accent(sc.citation)} »</p><p class="source mono monte" style="${at()}">${txt(sc.auteur)}</p>`;
      break;
    case "mots": {
      const mots = String(sc.texte || "").split(/\s+/).filter(Boolean);
      const tempo = Number(sc.tempo || 0.3);
      h = `${etiquette}<p class="display mots">${mots.map((m, q) => `<span class="mot${/^\[/.test(m) || /\]$/.test(m) ? " accent" : ""}" style="--t:${T(0.2 + q * tempo)}; --fin:${fin}">${txt(brut(m))}</span>`).join(" ")}</p>`;
      break;
    }
    case "illustration":
      mise = "haut-bas";
      h = `<div class="pile">${etiquette}<h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2>
          ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}</div>
        <div class="support"><div class="medaillon arrive" style="--t:${T(0.1)}; --fin:${fin}" data-garde>${glyphe(sc.glyphe, 0.15)}</div></div>`;
      break;
    case "telephone":
      mise = "haut-bas";
      h = `<div class="pile">${etiquette}${sc.titre ? `<h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2>` : ""}</div>
        <div class="support support--tel">${telephone(sc)}</div>`;
      break;
    case "barre": {
      mise = "haut-bas";
      const max = Math.max(...(sc.barres || []).map((b) => Number(b.valeur) || 0), 1);
      h = `<div class="pile"><h2 class="titre monte" style="${at()}">${accent(sc.titre)}</h2></div>
        <div class="support"><div class="barres">${(sc.barres || []).map((b, q) => `<div class="barre-col">
            <p class="barre-val monte" style="--t:${T(0.9 + q * 0.3)}; --fin:${fin}">${txt(b.affiche ?? b.valeur)}</p>
            <div class="barre-pleine" style="--h:${Math.round((Number(b.valeur) / max) * 100)}%; --t:${T(0.6 + q * 0.3)}; ${q === sc.barres.length - 1 ? "" : "opacity:.5;"}"></div>
            <p class="barre-lbl monte" style="--t:${T(0.7 + q * 0.3)}; --fin:${fin}">${txt(b.label)}</p></div>`).join("")}</div>
          ${sc.source ? `<p class="source mono monte" style="${at()}">Source · ${txt(sc.source)}</p>` : ""}</div>`;
      break;
    }
    case "cta":
      mise = surPhoto ? "bas" : "centre";
      h = `${entete}<div class="pile"><h2 class="display monte" style="${at()}">${accent(sc.titre)}</h2>
        ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}
        <span class="bouton monte" style="${at()}" data-garde>${txt(sc.bouton)}</span></div>`;
      break;
  }
  const fond = surPhoto ? ' data-fond="#14171c"' : "";
  blocs.push(`  <section class="scene scene--${mise}${surPhoto ? " sur-photo" : ""}"${fond}>\n    ${h}\n  </section>`);

  // Volet : couvre l'écran pile à la frontière avec la scène suivante (aucune coupe sèche).
  if (!dernier) fonds.push(`<div class="volet" style="--t:${(t0 + d - VOLET / 2).toFixed(2)}s"></div>`);
  if (sc.affiche && affiche === null) affiche = t0 + d - SORTIE - 0.2;
  t0 += d;
});
if (affiche === null) {
  const q = Math.min(1, s.scenes.length - 1);
  const debut = s.scenes.slice(0, q).reduce((a, sc) => a + Number(sc.duree || 3.5), 0);
  affiche = debut + Number(s.scenes[q].duree || 3.5) - SORTIE - 0.2;
}

// Indicateur de progression : N segments, toujours au même endroit, pendant les réflexes.
let progression = "";
if (nReflexes > 1) {
  const deb = debutReflexes[0], fin = debutReflexes[nReflexes - 1] + Number(s.scenes.filter((x) => x.type === "reflexe").at(-1).duree || 3.5) - SORTIE;
  progression = `<div class="progression" style="--t:${deb.toFixed(2)}s; --fin:${fin.toFixed(2)}s" data-garde>${debutReflexes.map((t) => `<span><i style="--t:${(t + 0.1).toFixed(2)}s"></i></span>`).join("")}</div>`;
}
if (total < 7 || total > 28) console.error(`⚠ durée totale ${total} s : un Reel se tient entre 7 et 28 s`);
for (const a of avert) console.error(`⚠ ${a}`);

const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${esc(s.slug)} — ${format}</title>
<!--
  Généré par design/studio/scene.mjs depuis ${esc(fichier)} — ne pas éditer à la main :
  corriger le JSON et regénérer.
  Sources : ${esc((s.sources || []).join(" · ") || "(aucune déclarée)")}
-->
<link rel="stylesheet" href="../../socle/marque.css">
</head>
<body class="format-${format} t-${territoire} grille" data-duree="${total}" data-affiche="${affiche.toFixed(2)}" data-cible="${story ? "reel" : "marges"}"${s.registre === "vous" ? ' data-registre="vous"' : ""}${s.musique ? ` data-musique="${esc(s.musique)}"` : ""}>
  <div class="fond"></div>
${s.bokeh ? `  <div class="calque-bokeh">${bokeh("999s")}</div>\n` : ""}${fonds.filter((f) => !f.startsWith('<div class="volet"')).map((f) => "  " + f).join("\n")}
${blocs.join("\n")}
  ${progression}
${fonds.filter((f) => f.startsWith('<div class="volet"')).map((f) => "  " + f).join("\n")}
<script src="../../socle/apercu.js"></script>
</body>
</html>
`;

mkdirSync(dossierCrea, { recursive: true });
const sortie = join(dossierCrea, `${format}.html`);
writeFileSync(sortie, html);
console.log(`créa : ${sortie}  (${total} s, affiche à ${affiche.toFixed(2)} s, ${s.scenes.length} scènes)`);

if (args.includes("--rendre")) {
  const suite = args.filter((a) => a !== fichier && a !== "--rendre");
  const r = spawnSync(process.execPath, [join(ICI, "rendre.mjs"), sortie, ...suite], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
