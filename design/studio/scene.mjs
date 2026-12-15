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

import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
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
const insec = (s) => String(s ?? "").replace(/(\d) (?=\d{3}\b)/g, "$1\u00A0").replace(/(\d) (F|%|FCFA)\b/g, "$1\u00A0$2")
  // Typographie française : les guillemets et la ponctuation haute ne se séparent jamais de leur mot.
  .replace(/« /g, "«\u00A0").replace(/ ([»?!:;])/g, "\u00A0$1");
const txt = (s) => esc(insec(s));
const sansVeuve = (s) => s.replace(/ (\S+)$/, "\u00A0$1");
// Un mot à trait d'union (« Enregistre-le ») ne se coupe pas : la police n'a pas le trait
// insécable U+2011, on l'enveloppe donc dans un bloc qui ne passe pas à la ligne.
const accent = (s) => esc(sansVeuve(insec(s))).replace(/\[([^\]]+)\]/g, '<span class="accent">$1</span>')
  .replace(/([\p{L}’']+(?:-[\p{L}’']+)+)/gu, '<span class="insecable">$1</span>');
const brut = (s) => String(s ?? "").replace(/[[\]]/g, "");
// Typographie cinétique : chaque mot remonte d'un masque, au pas de 70 ms ; le mot-clé entre
// [crochets] reçoit la teinte et un trait de surligneur qui se trace sous lui.
function cinetique(texte, t, pas = 0.07) {
  // Le mot-clé est repéré À L'INTÉRIEUR des groupes insécables (« reste\u00A0[secret] ») :
  // seul le mot entre crochets prend la teinte et le surligneur, pas tout le groupe.
  let dedans = false;
  const marque = (bout, tm) => {
    let out = "", tampon = "";
    const vider = (cle) => { if (!tampon) return; const nu = esc(tampon); out += cle ? `<span class="accent surligne" style="--ts:${(tm + 0.35).toFixed(2)}s">${nu}</span>` : nu; tampon = ""; };
    for (const c of bout) {
      if (c === "[") { vider(false); dedans = true; continue; }
      if (c === "]") { vider(true); dedans = false; continue; }
      tampon += c;
    }
    vider(dedans);
    return out;
  };
  return insec(sansVeuve(String(texte ?? ""))).split(" ").map((mot, q) => {
    const tm = t + q * pas;
    let contenu = marque(mot, tm);
    if (/\p{L}-\p{L}/u.test(mot)) contenu = `<span class="insecable">${contenu}</span>`;
    return `<span class="mm"><span style="--t:${tm.toFixed(2)}s">${contenu}</span></span>`;
  }).join(" ");
}
// Numéro en mono dont les chiffres défilent (colonnes 0-9 en pseudo-élément : pas de texte parasite).
const roule = (n, t) => [...String(n)].map((c, q) => /\d/.test(c) ? `<span class="roue" style="--n:${c}; --t:${(t + q * 0.08).toFixed(2)}s"></span>` : esc(c)).join("");
const SVG_CROIX = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const SVG_COCHE = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 7"/></svg>';

const args = process.argv.slice(2);
const fichier = args.find((a) => !a.startsWith("--"));
if (!fichier) die("usage : node design/studio/scene.mjs <script.json> [--valider | --rendre] [--sans-musique]");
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

// ─── LE STANDARD V3 (validé par Max le 29/11/2026) ────────────────────────────
// Par défaut, un script sous le niveau v3 est REFUSÉ. "standard": "libre" lève ces règles
// pour une créa faite à la main par un humain — jamais dans la mission automatique (qa-lot).
const standard = s.standard ?? "v3";
if (!["v3", "libre"].includes(standard)) die(`standard « ${standard} » : v3 (défaut) ou libre`);
const ECRANS = ["appel", "boutique", "lien", "pin", "historique", "fiche", "avis", "catalogue", "reponses", "etiquettes", "post", "pub", "ia"];
const planDe = (sc) => sc.photo || sc.image ? "photo"
  : (sc.ecran || sc.appel || sc.messages || sc.notification || sc.type === "telephone") ? "interface"
  : (sc.glyphe || sc.type === "illustration") ? "illustration" : "typo";
if (standard === "v3") {
  const refus = [];
  const S = s.scenes, dur = S.reduce((a, x) => a + Number(x.duree || 3.5), 0);
  for (const [i, sc] of S.entries()) if (sc.ecran && !ECRANS.includes(sc.ecran)) refus.push(`scène ${i + 1} : écran « ${sc.ecran} » inconnu (${ECRANS.join(", ")})`);
  if (!(S[0].photo || S[0].image || S[0].fond)) refus.push("ouverture : la scène 1 doit être une `photo` plein cadre (\"photo\": { \"scene\", \"lieu\", \"plein\": true }) ou un titre sur fond photo (\"fond\")");
  if (!S.some((x) => ["interface", "illustration"].includes(planDe(x)))) refus.push("aucune mini-scène : ajoute au moins un écran de téléphone (\"ecran\": " + ECRANS.join(" | ") + ") ou une illustration qui se dessine (\"glyphe\")");
  if (dur > 18 && !S.slice(1, -1).some((x) => planDe(x) === "photo")) refus.push(`respiration : ${dur.toFixed(1)} s sans photo au milieu ; au-delà de 18 s, ajoute une scène \`photo\` entre l'ouverture et la fin`);
  const der = S[S.length - 1];
  if (der.type !== "cta" || !(der.photo || der.image)) refus.push("fermeture : la dernière scène doit être un `cta` sur photo (\"photo\": { … })");
  if (!s.musique && !args.includes("--sans-musique")) refus.push("musique absente : \"musique\": \"hella-bumps\" (musique/CREDITS.md), ou --sans-musique explicite");
  const plans = new Set(S.map(planDe));
  if (plans.size < 3) refus.push(`alternance : ${plans.size} type(s) de plan (${[...plans].join(", ")}) ; il en faut 3 parmi photo, interface, illustration, typo`);
  const titres = S.filter((x) => x.titre && x.type !== "cta");
  const avecCle = titres.filter((x) => /\[[^\]]+\]/.test(x.titre));
  if (S[0].titre && !/\[[^\]]+\]/.test(S[0].titre)) refus.push("mot-clé : le titre d'ouverture doit porter un [mot-clé] (teinte + surligneur)");
  if (titres.length && avecCle.length / titres.length < 0.5) refus.push(`mots-clés : ${avecCle.length} titre(s) sur ${titres.length} portent un [mot-clé] ; au moins la moitié`);
  if (refus.length) {
    console.error(`✖ script sous le standard v3 (${refus.length} point(s)) — corrige le JSON (voir .claude/skills/mm-agent-kader/references/video-motion.md) :`);
    for (const r of refus) console.error(`  - ${r}`);
    if (!args.includes("--texte")) process.exit(3);
  }
} else console.error("⚠ standard « libre » : règles v3 levées (créa faite à la main ; refusée par qa-lot dans la mission automatique)");
// ─── LE TEST DE COMPRÉHENSION (01/12/2026, retour de Max sur « fiche Google ») ───────────
// La forme ne suffit pas : un inconnu qui fait défiler doit comprendre le problème, le geste
// et ce qu'il y gagne, sans savoir préalable. Règles exécutables ici ; la relecture humaine
// (Béatrice ou Mariam : « Quel est le problème ? Que dois-je faire ? Qu'est-ce que j'y gagne ?
// Pour qui ? ») reste obligatoire avant le rendu, réponses dans "comprehension" du script.
const textesAffiches = (sc) => {
  const f = sc.fiche || {};
  return [sc.etiquette, sc.titre, sc.corps, sc.question, ...(sc.options || []), sc.mythe, sc.realite, sc.erreur, sc.correction,
    sc.pourquoi, sc.texte, ...(sc.etapes || []), sc.chiffre, sc.bouton, sc.citation,
    f.recherche, f.nom, f.statut, f.detail, ...(f.menu || []), ...(f.dates || []).map((x) => `${x.date} : ${x.statut}`),
    ...(sc.messages || []).map((m) => m.texte), sc.appel?.nom, sc.notification?.titre, sc.notification?.texte]
    .filter((x) => x != null && String(x).trim()).map((x) => brut(String(x)));
};
if (args.includes("--texte")) {
  console.log(`Texte affiché, dans l'ordre (${fichier}) :`);
  for (const [i, sc] of s.scenes.entries()) console.log(`  ${i + 1}. [${sc.role || "sans rôle"}] ${textesAffiches(sc).join(" · ")}`);
  process.exit(0);
}
if (standard === "v3") {
  const refus = [];
  const ROLES = ["probleme", "consequence", "solution", "benefice", "cta", "question"];
  const S = s.scenes;
  for (const [i, sc] of S.entries()) if (!ROLES.includes(sc.role)) refus.push(`scène ${i + 1} : "role" manquant ou inconnu (${ROLES.join(", ")}) — dis ce que la scène fait comprendre`);
  const debut = S.slice(0, 2);
  if (!debut.some((x) => ["probleme", "question"].includes(x.role)))
    refus.push("aucun problème posé dans les 2 premières scènes : ouvre sur le problème vécu par la cible (role probleme) ou une question qu'elle se pose (role question)");
  if (!(["probleme", "question"].includes(S[0].role) || /\?\s*$/.test(brut(S[0].titre || ""))))
    refus.push("ouverture : la première scène (lue en moins de 3 s) doit poser le problème ou une question, pas un thème (« Ta fiche Google prête pour les fêtes » ne dit pas ce qui ne va pas)");
  if (!S.some((x) => x.role === "solution")) refus.push("aucune solution concrète (role solution) : montre le geste à faire");
  const MOIS = "janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre";
  const ABREGE = new RegExp(`\\b\\d{1,2}(er)?\\s*(janv|févr?|fev|avr|juil|sept|oct|nov|déc|dec)\\.?(?![a-zéû])`, "i");
  const NU = new RegExp(`(?<!appelle |compose |numéro |au |le numéro )\\b(le|du|au) (\\d{1,2}(er)?)\\b(?!\\s*(${MOIS}|%|F\\b|FCFA|h\\b|heures?|ans?|jours?|mois|minutes?|secondes?|questions?|[0-9]))`, "i");
  const JARGON = ["fiche Google", "horaires exceptionnels", "SEO", "référencement", "algorithme", "ciblage", "taux de conversion", "CTR", "engagement",
    "portée", "pixel", "API", "interopérab", "Ads Manager", "CPC", "KPI", "lead", "funnel", "tunnel", "landing", "PI-SPI"];
  const expliques = new Set();
  for (const [i, sc] of S.entries()) {
    for (const t of textesAffiches(sc)) {
      if (ABREGE.test(t)) refus.push(`scène ${i + 1} : date abrégée « ${t.match(ABREGE)[0]} » — écris le mois en toutes lettres (« 25 décembre »)`);
      const nu = t.match(NU);
      if (nu) refus.push(`scène ${i + 1} : « ${nu[0]} » sans mois — écris la date entière (« le 25 décembre »)`);
      for (const j of JARGON) {
        if (!new RegExp(`(^|[^\\p{L}])${j.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "iu").test(t) || expliques.has(j)) continue;
        if (sc.explique) expliques.add(j);
        else refus.push(`scène ${i + 1} : « ${j} » n'est pas expliqué à sa première apparition — explique-le à l'écran (« ta page sur Google Maps ») et pose "explique": true, ou dis-le sans jargon`);
      }
    }
    if (sc.role === "solution" && (sc.ecran || sc.appel || sc.messages) && !sc.grand)
      refus.push(`scène ${i + 1} : le geste se montre dans le téléphone — "grand": true (texte d'interface ≥ 40 px, lisible au pouce)`);
  }
  if (!s.comprehension || ["probleme", "geste", "gain", "pour_qui"].some((k) => !String(s.comprehension[k] || "").trim()))
    refus.push('test de compréhension manquant : "comprehension": { "probleme", "geste", "gain", "pour_qui", "savoir_prealable" } — réponses écrites par Béatrice ou Mariam en lisant SEULEMENT le texte affiché (node design/studio/scene.mjs <script> --texte)');
  if (refus.length) {
    console.error(`✖ test de compréhension raté (${refus.length} point(s)) :`);
    for (const r of [...new Set(refus)]) console.error(`  - ${r}`);
    process.exit(4);
  }
}
if (args.includes("--valider")) { console.log(`script conforme au standard ${standard} et au test de compréhension : ${fichier}`); process.exit(0); }

// Coupes calées sur la musique : chaque durée est arrondie à un nombre entier de temps
// (5 temps au moins, soit ≈ 2,5 s à 122 BPM). Le rendu démarre la piste sur le premier temps.
const fTempo = s.musique ? join(ICI, "musique", `${s.musique}.json`) : "";
const tempo = fTempo && existsSync(fTempo) ? JSON.parse(readFileSync(fTempo, "utf8")) : null;
if (tempo?.bpm) {
  const temps = 60 / tempo.bpm;
  for (const sc of s.scenes) sc.duree = +(Math.max(5, Math.round(Number(sc.duree || 3.5) / temps)) * temps).toFixed(3);
  process.stderr.write(`… coupes calées sur ${tempo.bpm} BPM (temps de ${temps.toFixed(3)} s)\n`);
}
for (const sc of s.scenes) {
  if (sc.image) sc._img = resolve(sc.image);
  else if (sc.photo) {
    process.stderr.write(`… photo : ${sc.photo.scene.slice(0, 70)}\n`);
    sc._img = await imageDe(promptReel(sc.photo.scene, sc.photo.lieu, { plein: Boolean(sc.photo.plein) }));
  }
  // Fond flou (plan arrière) : une photo du même univers, floutée sous un lavis de la teinte.
  if (sc.fond?.scene) sc._fond = await imageDe(promptReel(sc.fond.scene, sc.fond.lieu, { plein: Boolean(sc.fond.plein) }));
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
  const pastille = (x) => `<p class="etiquette-ligne pastille-etiquette rebond" style="${at()}">${txt(x)}</p>`;
  const etiquette = premier && s.etiquette ? pastille(s.etiquette) : (sc.etiquette ? pastille(sc.etiquette) : "");
  const titreCin = (cls, texte) => { const t = 0.15 + k * PAS; k += 1; return `<h2 class="${cls}" style="--fin:${fin}" data-cinetique>${cinetique(texte, t0 + t)}</h2>`; };

  if (sc._img) fonds.push(`<div class="photo-fond" style="--t:${T(-0.05)}; --fin:${dernier ? "999s" : T(d)}; --d:${d + 0.8}s; --kb-x:${i % 2 ? -30 : 30}px; --cadre:${esc(sc.photo?.cadre || "50% 35%")}"><img src="${esc(versCrea(sc._img))}" alt=""><div class="voile-sombre"></div></div>`);
  if (sc._fond) fonds.push(`<div class="fond-flou" style="--t:${T(-0.05)}; --fin:${dernier ? "999s" : T(d)}; --d:${d + 0.8}s"><img src="${esc(versCrea(sc._fond))}" alt=""><div class="lavis"></div></div>`);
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
    const tf = (x) => `--t:${T(x)}; --fin:${fin}`;
    const e = o.ecran || (o.appel ? "appel" : "fil");
    if (e === "appel") {
      const a = o.appel;
      ecran.push(`<div class="appel">
          <p class="appel-statut">Appel entrant</p>
          <p class="appel-nom"><span class="barre" style="--tb:${T(a.barre === false ? 999 : 1.7)}">${txt(a.nom)}</span></p>
          ${a.numero ? `<p class="appel-num mono">${txt(a.numero)}</p>` : ""}
          <div class="appel-boutons"><span class="rond rond--refus presse" style="--tp:${T(1.4)}" data-garde>${SVG_CROIX}</span><span class="rond rond--ok">${SVG_COCHE}</span></div>
        </div>`);
      if (a.tampon) ecran.push(`<div class="tampon tampon--doux imprime" data-recouvre style="${tf(2.0)}"><span>${txt(a.tampon)}</span></div>`);
    }
    if (e === "boutique") {
      const b = o.boutique || {};
      ecran.push(`<div class="fil fil--haut"><p class="bulle bulle--autre monte" style="${tf(0.3)}"><span class="barre" style="--tb:${T(1.2)}">${txt(b.message || "Installe cette appli")}</span></p>
          <p class="piece monte" style="${tf(0.55)}"><span class="barre" style="--tb:${T(1.3)}">${txt(b.fichier || "appli-cadeau.apk")}</span></p></div>
        <div class="fiche glisse-haut" style="${tf(1.7)}">
          <div class="fiche-tete"><span class="appli-icone">${glypheBrut("shield")}</span><div><p class="fiche-nom">${txt(b.nom || "Mon appli")}</p><p class="fiche-meta">${txt(b.boutique || "Boutique officielle")}</p></div></div>
          <span class="bouton-ecran bouton-ecran--fiche presse" style="--tp:${T(2.5)}" data-garde>Installer</span>
        </div>`);
    }
    if (e === "lien") {
      const l = o.lien || {};
      ecran.push(`<div class="fil fil--haut">
          ${(l.avant || ["Salut, regarde ça"]).map((m, q) => `<p class="bulle bulle--autre monte" style="${tf(0.3 + q * 0.4)}">${txt(m)}</p>`).join("")}
          <div class="bulle-piege sort-gauche" style="--t:${T(0.9)}; --ts:${T(2.7)}; --fin:${fin}">
            <p class="bulle bulle--autre bulle--lien">${txt(l.message || "Gagne 50 000 F")}<span class="lien mono">${txt(l.url || "cadeau.example")}</span></p>
            <span class="tampon-arnaque imprime" data-recouvre style="--t:${T(1.7)}; --fin:${T(2.7)}">${txt(l.tampon || "Arnaque")}</span>
          </div></div>`);
    }
    if (e === "pin") {
      const code = String(o.code || "4815");
      const touches = ["1","2","3","4","5","6","7","8","9"]; // 3 × 3 : la rangée du 0 sortirait de la zone visible
      ecran.push(`<div class="pin">
          <p class="pin-titre">Code secret</p>
          <div class="pin-cases">${[...code].map((c, q) => `<span class="pin-case"><i class="pin-chiffre mono" style="--t:${T(0.5 + q * 0.32)}; --tf:${T(0.75 + q * 0.32)}">${esc(c)}</i><i class="pin-point" style="--t:${T(0.75 + q * 0.32)}"></i></span>`).join("")}</div>
          <div class="pave">${touches.map((c) => c === "" ? "<span></span>" : `<span class="touche mono${[...code].includes(c) ? " frappe" : ""}" style="--tp:${T(0.5 + [...code].indexOf(c) * 0.32)}">${esc(c)}</span>`).join("")}</div>
        </div>
        <div class="verrou ferme" style="--t:${T(1.9)}; --fin:${fin}" data-garde data-recouvre>${glypheBrut("lock", "anse")}</div>`);
    }
    if (e === "historique") {
      const lignes = o.lignes || [];
      const k0 = lignes.findIndex((x) => x.inconnu);
      ecran.push(`<div class="histo"><p class="histo-titre">Historique</p>
          <div class="histo-fenetre"><div class="histo-liste defile" style="--t:${T(0.3)}; --dy:${-Math.max(0, k0 - 2) * 132}px">${lignes.map((x, q) => `<div class="histo-ligne${x.inconnu ? " histo-ligne--inconnue surbrille" : ""}" style="${x.inconnu ? `--ts:${T(1.6)}` : ""}"><span class="histo-lib">${txt(x.libelle)}</span><span class="histo-montant mono">${txt(x.montant)}</span>${x.inconnu ? `<span class="pastille-alerte rebond" data-recouvre style="--t:${T(1.9)}; --fin:${fin}">${txt(o.alerte || "Inconnu")}</span>` : ""}</div>`).join("")}</div></div>
        </div>`);
    }
    // Mots qui s'écrivent un à un (frappe), pour une réponse, une légende, une question.
    const tape = (texte, t, pas = 0.09) => insec(String(texte ?? "")).split(" ").map((m, q) => `<span class="frappe-mot" style="--t:${T(t + q * pas)}">${esc(m)}</span>`).join(" ");
    const etoiles = (n) => `<span class="etoiles">${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= n ? "pleine" : ""}">${glypheBrut("star")}</i>`).join("")}</span>`;
    if (e === "fiche" && (o.fiche || {}).mode === "recherche") {
      // Ce que voit le client : sa recherche, puis le commerce affiché « Ouvert » (ou « Fermé »).
      const f = o.fiche;
      const ouvert = (f.statut || "Ouvert") === "Ouvert";
      ecran.push(`<div class="carte-ecran recherche"><span class="loupe">${glypheBrut("search")}</span><span class="recherche-txt">${tape(f.recherche || "boutique près de moi", 0.3, 0.12)}</span></div>
        <div class="carte-ecran fiche-commerce fiche-resultat glisse-haut" style="${tf(1.2)}"><p class="ecran-titre">${txt(f.nom || "Boutique du quartier")}</p>
          <p class="ecran-meta">${txt(f.categorie || "Commerce · Dakar")}</p>
          <p class="statut ${ouvert ? "statut--ouvert" : "statut--ferme"} rebond" style="${tf(1.7)}">${txt(f.statut || "Ouvert")}</p>
          ${f.detail ? `<p class="ecran-meta fiche-detail">${txt(f.detail)}</p>` : ""}</div>`);
    } else if (e === "fiche" && (o.fiche || {}).mode === "reglage") {
      // Le geste, pas à pas : les lignes du menu se pressent l'une après l'autre, puis les dates
      // ajoutées apparaissent avec leur statut. Libellés courts, lisibles au pouce.
      const f = o.fiche;
      const menu = f.menu || ["Horaires", "Ajouter une date"];
      const dates = f.dates || [{ date: "25 décembre", statut: "Fermé" }];
      const tMenu = (q) => 0.5 + q * 0.75;
      const tDate = (q) => (f.deja ? 0.4 : tMenu(menu.length)) + q * 0.7;
      ecran.push(`<div class="reglage">${(f.deja ? [] : menu).map((m, q) => `<div class="glisse-haut" style="${tf(0.2 + q * 0.12)}"><div class="menu-ligne presse" style="--tp:${T(tMenu(q))}"><span>${txt(m)}</span><span class="chevron">${glypheBrut("chevron-right")}</span></div></div>`).join("")}
          ${dates.map((x, q) => `<div class="glisse-haut" style="${tf(tDate(q))}"><div class="date-ligne${x.nouveau === false ? "" : " surbrille"}" style="--ts:${T(tDate(q) + 0.3)}"><span>${txt(x.date)}</span><span class="statut ${x.statut === "Ouvert" ? "statut--ouvert" : "statut--ferme"}">${txt(x.statut)}</span></div></div>`).join("")}</div>`);
    } else if (e === "fiche") {
      const f = o.fiche || {};
      ecran.push(`<div class="carte-ecran fiche-commerce"><p class="ecran-titre">${txt(f.nom || "Boutique du quartier")}</p>
          <p class="ecran-meta">${txt(f.categorie || "Commerce · Dakar")}</p>
          <div class="ecran-rangee"><span class="ecran-lib">Horaires</span><span class="mono">${txt(f.horaire || "9 h - 19 h")}</span></div>
          <div class="ecran-rangee exception surbrille" style="--ts:${T(1.3)}"><span class="ecran-lib">${txt(f.jour || "25 déc.")}</span><span class="mono glisse-haut" style="${tf(1.2)}">${txt(f.exception || "Fermé")}</span></div>
          <div class="vignettes">${[0, 1, 2].map((q) => `<span class="vignette${q === 2 ? " vignette--neuve rebond" : ""}" style="${q === 2 ? tf(2.1) : ""}"></span>`).join("")}</div></div>`);
    }
    if (e === "avis") {
      const a = o.avis || {};
      ecran.push(`<div class="carte-ecran"><div class="ecran-rangee"><span class="avatar">${txt((a.auteur || "C")[0])}</span><span class="ecran-lib">${txt(a.auteur || "Client")}</span></div>
          ${etoiles(a.note ?? 1)}<p class="ecran-texte">${txt(a.texte || "Livraison en retard, déçue.")}</p></div>
        <div class="carte-ecran reponse glisse-haut" style="${tf(0.9)}"><p class="ecran-meta">Ta réponse</p><p class="ecran-texte">${tape(a.reponse || "Merci pour votre retour.", 1.1, Number(a.pas || 0.11))}</p></div>`);
    }
    if (e === "catalogue") {
      const c = o.catalogue || {};
      ecran.push(`<p class="ecran-titre ecran-titre--haut">${txt(c.titre || "Catalogue")}</p><div class="catalogue">${(c.produits || []).slice(0, 4).map((x, q) => `<div class="produit rebond${q === (c.choisi ?? 1) ? " produit--choisi" : ""}" style="${tf(0.4 + q * 0.18)}; --tp:${T(1.8)}"><span class="produit-img" style="--h:${q * 70}deg"></span><p class="produit-nom">${txt(x.nom)}</p><p class="produit-prix mono">${txt(x.prix)}</p></div>`).join("")}</div>`);
    }
    if (e === "reponses") {
      const r = o.reponses || {};
      ecran.push(`<div class="fil fil--haut"><p class="bulle bulle--autre monte" style="${tf(0.3)}">${txt(r.question || "C'est ouvert à quelle heure ?")}</p>
          <p class="bulle bulle--moi glisse-haut" style="${tf(2.0)}">${txt(r.reponse || "Ouvert de 9 h à 19 h, du lundi au samedi.")}</p></div>
        <div class="raccourcis glisse-haut" style="--t:${T(0.9)}; --fin:${T(1.95)}">${(r.liste || ["/horaires", "/paiement", "/livraison"]).map((x, q) => `<p class="raccourci mono${q === 0 ? " raccourci--choisi surbrille" : ""}" style="${q === 0 ? `--ts:${T(1.5)}` : ""}">${txt(x)}</p>`).join("")}</div>
        <div class="saisie"><span class="mono frappe-mot" style="--t:${T(0.7)}">/</span><span class="mono frappe-mot" style="--t:${T(1.1)}">${txt(String(r.raccourci || "/horaires").replace(/^\//, ""))}</span></div>`);
    }
    if (e === "etiquettes") {
      const L = o.lignes || [];
      ecran.push(`<p class="ecran-titre ecran-titre--haut">Discussions</p><div class="discussions">${L.map((x, q) => `<div class="discussion"><span class="avatar">${txt(x.nom[0])}</span><div class="discussion-txt"><p class="ecran-lib">${txt(x.nom)}</p><p class="ecran-meta">${txt(x.apercu || "")}</p></div><span class="etiquette-chip chip-${q % 3} rebond" style="${tf(0.9 + q * 0.4)}">${txt(x.etiquette)}</span></div>`).join("")}</div>`);
    }
    if (e === "post") {
      const po = o.post || {};
      ecran.push(`<div class="post"><div class="ecran-rangee"><span class="avatar">${txt((po.nom || "M")[0])}</span><span class="ecran-lib">${txt(po.nom || "ta_boutique")}</span></div>
          <div class="post-img"></div>
          <p class="ecran-texte">${tape(po.legende || "Nouvelle collection", 0.6, 0.1)}</p>
          <div class="ecran-rangee compteurs"><span class="enreg rebond" style="${tf(2.0)}">${glypheBrut("bookmark")}</span><span class="mono" aria-label="${esc(po.enregistrements || 0)}">${roule(po.enregistrements || "128", t0 + 2.1)}</span><span class="ecran-meta">enregistrements</span></div></div>`);
    }
    if (e === "pub") {
      const pb = o.pub || {};
      const B = pb.barres || [20, 35, 50, 72, 100];
      ecran.push(`<div class="carte-ecran"><p class="ecran-meta">Budget</p><p class="ecran-titre mono">${txt(pb.budget || "5 000 F / jour")}</p>
          <p class="ecran-meta" style="margin-top:18px">Personnes touchées</p><p class="ecran-titre mono" aria-label="${esc(pb.portee || "")}">${roule(pb.portee || "12400", t0 + 0.8)}</p>
          <div class="mini-barres">${B.map((v, q) => `<span style="--h:${v}%; --t:${T(0.6 + q * 0.15)}"></span>`).join("")}</div></div>`);
    }
    if (e === "ia") {
      const ia = o.ia || {};
      ecran.push(`<div class="fil fil--haut"><p class="bulle bulle--moi monte" style="${tf(0.3)}"><span class="barre" style="--tb:${T(1.0)}">${txt(ia.floue || "Explique-moi le marketing.")}</span></p>
          <p class="bulle bulle--moi glisse-haut" style="${tf(1.3)}">${txt(ia.precise || "Je vends des tissus à Dakar. Le ciblage en 3 points ?")}</p>
          <p class="bulle bulle--autre bulle--ia">${tape(ia.reponse || "1. Qui achète. 2. Où il est. 3. Quand il achète.", 1.9, 0.08)}</p></div>`);
    }
    if (e === "fil") {
      if (o.notification) ecran.push(`<div class="notif tombe" style="${tf(0.6)}"><p class="notif-titre">${txt(o.notification.titre)}</p><p class="notif-texte">${txt(o.notification.texte)}</p></div>`);
      if (o.messages) ecran.push(`<div class="fil">${o.messages.map((m, q) => `<p class="bulle bulle--${m.de === "moi" ? "moi" : "autre"} monte" style="${tf(0.4 + q * 0.6)}">${txt(m.texte)}</p>`).join("")}</div>`);
      if (o.bouton) ecran.push(`<span class="bouton-ecran presse" style="--tp:${T(0.9 + (o.messages || []).length * 0.6)}" data-garde>${txt(o.bouton)}</span>`);
    }
    // Le téléphone entre DÉJÀ rempli ; il vibre si on l'appelle (ondes de sonnerie derrière).
    const ondes = e === "appel" ? `<div class="ondes" style="--t:${T(0.2)}; --fin:${T(1.4)}"><i></i><i></i><i></i></div>` : "";
    return `${ondes}<div class="vibreur${e === "appel" ? " vibre" : ""}" style="--tv:${T(0.45)}"><div class="tel${o.grand ? " tel--grand" : ""} arrive" style="--t:${T(0.1)}; --fin:${fin}" data-garde><div class="ecran">${ecran.join("")}</div></div></div>`;
  };
  const glypheBrut = (nom, classeAnse) => {
    const g = MM_ICONS[nom], w = g.w ?? 2.2;
    const els = [
      ...(g.r || []).map(([x, y, ww, hh, rx]) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="${rx}"/>`),
      ...(g.p || []).map((dd, q) => `<path d="${dd}"${classeAnse && q === 0 ? ` class="${classeAnse}"` : ""}/>`),
      ...(g.c || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`),
    ];
    return `<svg viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${els.join("")}</svg>`;
  };

  switch (sc.type) {
    case "titre":
    case "bokeh":
      h = `${entete}${etiquette}<h1 class="display monte" style="${at()}">${accent(sc.titre)}</h1>
        ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}`;
      break;
    case "photo":
      mise = "bas";
      h = `${entete}<div class="pile">${etiquette}${titreCin("display", sc.titre)}
        ${sc.corps ? `<p class="corps monte" style="${at()}">${txt(sc.corps)}</p>` : ""}</div>`;
      break;
    case "reflexe": {
      mise = "haut-bas";
      kReflexe++;
      debutReflexes.push(t0);
      const aEcran = sc.ecran || sc.appel || sc.messages || sc.notification;
      const visuel = aEcran ? telephone(sc)
        : sc.glyphe ? `<div class="medaillon arrive" style="--t:${T(0.1)}; --fin:${fin}" data-garde>${glyphe(sc.glyphe, 0.15)}</div>` : "";
      const tNum = 0.15 + k * PAS; k++;
      h = `<div class="pile">
          <p class="numero mono monte" style="--t:${T(tNum)}; --fin:${fin}" data-garde aria-label="${esc(sc.numero || kReflexe)}">${roule(sc.numero || String(kReflexe).padStart(2, "0"), t0 + tNum)}</p>
          ${titreCin("titre", sc.titre)}
          ${sc.corps ? `<p class="corps corps--fort monte" style="${at()}">${txt(sc.corps)}</p>` : ""}
        </div>${visuel ? `<div class="support derive${aEcran ? " support--ecran" : ""}" style="--t0:${T(0)}; --d:${d}s">${visuel}</div>` : ""}`;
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
      h = `${entete}<div class="pile">${titreCin("display", sc.titre)}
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
<body class="format-${format} t-${territoire} grille" data-standard="${standard}" data-duree="${total}" data-affiche="${affiche.toFixed(2)}" data-cible="${story ? "reel" : "marges"}"${s.registre === "vous" ? ' data-registre="vous"' : ""}${s.musique ? ` data-musique="${esc(s.musique)}"` : ""}>
  <div class="fond"></div>
  <div class="fond-anime" style="--d:${total}s"></div>
${s.bokeh ? `  <div class="calque-bokeh">${bokeh("999s")}</div>\n` : ""}${fonds.filter((f) => !f.startsWith('<div class="volet"')).map((f) => "  " + f).join("\n")}
${blocs.join("\n")}
  ${progression}
  <div class="fil-arc" style="--d:${total}s"></div>
  <div class="grain"></div>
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
