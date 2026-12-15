/* VÉRIFIER UNE CRÉA — les règles de la charte Max-Morrys qu'une machine peut tenir.

       node design/studio/verifier.mjs design/studio/creas/<slug>/story.html

   `rendre.mjs` l'appelle avant tout rendu et s'arrête au premier défaut bloquant.
   Sources des règles : docs/growth-kb/00-essentiel.md (interdits transverses),
   03-charte-voix.md, 10-community-management.md, scripts/growth/blog-lint.mjs.

   BLOQUANT
     · emoji et glyphes bannis (aucun emoji sur un visuel : 00-essentiel § Ton)
     · point d'exclamation (voix « inspirant, jamais racoleur »)
     · titre Fraunces en capitales (text-transform ou saisie) ; seul le mono l'est
     · LEXIQUE : remboursement, garantie, « satisfait ou remboursé », « 14 jours »,
       « sans risque » (CGV art. 6) ; « My Onoma », « Max-Morrys Agency » ; offres
       fantômes (coaching, consulting, abonnement à toutes les formations) ;
       prélèvement automatique ; routes mortes (/agence, /presence-digitale) ;
       preuve sociale chiffrée (inscrits, abonnés, clients, notes /5)
     · urgence artificielle : offre limitée, plus que N, dernière chance, compte à
       rebours, Black Friday, prix barré
     · police hors charte (Fraunces, Schibsted Grotesk, JetBrains Mono)
     · texte de moins de 36 px sur le canevas de 1080 (40 px dans un téléphone `grand`, qui porte le geste)
     · contraste sous 4,5:1 (3:1 pour un grand texte) ; sur une image, `data-fond`
     · deux textes visibles au même instant qui se chevauchent
     · texte hors du canevas ou sous l'interface de la plateforme (ZONES)

   AVERTISSEMENT
     · vouvoiement, sauf `<body data-registre="vous">` (Conception sur mesure, B2B)
       ou citation entre « »
     · pourcentage à l'écran sans élément `.source` (chiffre de marché non sourcé)
     · jargon commerçant (pixel, GA4, workflow, n8n, SEO)
     · texte entre 36 et 44 px hors sourcils, étiquettes, source et pied
     · aucun texte lisible à 2 s ; plus d'un bouton ; Reel hors 7-20 s
     · contraste non mesurable (texte sur une photo sans `data-fond`)

   ─── Comment le contraste et la géométrie sont mesurés ────────────────────
   La timeline est échantillonnée tous les 0,2 s ; chaque texte est mesuré au premier
   instant où il est pleinement opaque ET immobile : l'état que le spectateur lit. */

import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

import {
  RACINE,
  demarrerServeur,
  lancerNavigateur,
  ouvrirCrea,
  placerAuTemps,
} from "./outils.mjs";

/* ─── Zones couvertes par l'interface des plateformes ─────────────────────
   Valeurs relevées le 29/11/2026 dans des guides tiers concordants (Meta ne
   publie plus de page de pixels ouverte, TikTok publie un gabarit) :
     · Reels Meta (pub) : 14 % en haut (269 px), 35 % en bas (672 px), 6 % sur
       les côtés (65 px).
     · TikTok In-Feed : ≈ 240 px en haut, ≈ 660 px en bas, ≈ 120 px sur les
       côtés, et la colonne des boutons à droite, 300 px de large à partir de
       840 px du haut.
     · Statut WhatsApp : barre de progression et nom en haut (≈ 220 px),
       champ « Répondre » en bas (≈ 260 px).
   « vertical » est l'UNION Reels + TikTok : une seule vidéo pour les deux.
   À revérifier dans l'aperçu de placement du gestionnaire de publicités
   avant chaque campagne. */
export const ZONES = {
  // Reels Instagram/Facebook ORGANIQUES (pas pub) : icônes en haut, légende, nom et
  // son en bas, colonne J'aime / Commenter / Partager à droite à partir de ≈ 1000 px.
  // Relevé au 29/11/2026 ; à revérifier sur un vrai Reel publié.
  // Grille du studio (29/11/2026) : 240 px en haut, 400 px en bas, colonne de droite sous 1000 px.
  reel: { haut: 240, bas: 400, gauche: 60, droite: 60, colonneDroite: { depuis: 1000, largeur: 170 } },
  vertical: { haut: 270, bas: 672, gauche: 120, droite: 120, colonneDroite: { depuis: 840, largeur: 300 } },
  statut: { haut: 220, bas: 260, gauche: 60, droite: 60 },
  marges: { haut: 54, bas: 54, gauche: 54, droite: 54 },
};

const URGENCE = [
  [/offre\s+limit/i, "offre limitée"],
  [/\bplus\s+que\s+\d/i, "plus que N"],
  [/derni(?:è|e)re\s+chance/i, "dernière chance"],
  [/compte\s+à\s+rebours/i, "compte à rebours"],
  [/d(?:é|e)p(?:ê|e)chez/i, "dépêchez-vous"],
  [/\bexpire/i, "expire"],
  [/aujourd'hui\s+seulement|seulement\s+aujourd'hui/i, "aujourd'hui seulement"],
  [/derni(?:è|e)res?\s+(?:places|heures|jours)/i, "dernières places / heures"],
  [/black\s*friday/i, "Black Friday (aucune remise Black Friday)"],
  [/\bgratuit\s+pendant\b/i, "gratuité limitée dans le temps"],
];

/** Le lexique de la charte Max-Morrys (00-essentiel.md, blog-lint.mjs). */
const LEXIQUE = [
  [/rembours|satisfait\s+ou|sans\s+risque|\b14\s+jours\b/i, "remboursement ou garantie (CGV art. 6 : aucun remboursement)"],
  [/\bgaranti(e|es|r)?\b/i, "garantie (CGV art. 6, et promesse de résultat)"],
  [/\bMy Onoma\b|Max-Morrys Agency/, "faute de marque (MY ONOMA en capitales ; Max-Morrys Agency n'est pas une entité)"],
  [/coaching|mentorat\s+payant|consulting|toutes les formations (pour|avec) (un|ton) (seul )?abonnement/i, "offre qui n'existe pas"],
  [/pr(é|e)l(è|e)vement\s+automatique/i, "prélèvement automatique (aucun : paiement par lien)"],
  [/\/agence\b|presence-digitale/i, "route morte (301) : viser /conception…"],
  [/\b\d[\d  ]*\s*(inscrits|élèves|étudiants|abonnés|clients satisfaits|membres)\b|\b[0-5]([.,]\d)?\s*\/\s*5\b/i, "preuve sociale chiffrée (interdite sans base ni source)"],
];
const JARGON = /\b(pixel|GA4|workflow|n8n|Merchant Center|SEO)\b/i;

/* ─── Ce qui s'exécute DANS la page (fonctions autonomes, sérialisées) ───── */

/** Numérote les éléments qui portent du texte, une fois. */
function marquerTextes() {
  const textes = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT"].includes(el.tagName)) continue;
    const direct = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (!direct) continue;
    el.dataset.vt = String(textes.length);
    textes.push({
      id: textes.length,
      texte: (el.innerText || el.textContent).replace(/\s+/g, " ").trim(),
      garde: el.closest("[data-garde]") !== null,
      illustration: el.closest("[data-illustration]") !== null,
      // Téléphone grand (`"grand": true`) : son texte porte le message, il doit se lire au pouce.
      telGrand: el.closest(".tel--grand") !== null,
      telephone: el.closest(".tel") !== null,
      habillage: el.closest(".progression, .entete-scene, .entete, .pied") !== null,
      // Superposition voulue (tampon posé sur un message, cadenas sur un clavier) : pas une collision.
      recouvre: el.closest("[data-recouvre]") !== null,
    });
  }
  for (const el of document.body.querySelectorAll("[data-garde]")) {
    if (el.dataset.vt === undefined) {
      el.dataset.vt = String(textes.length);
      textes.push({ id: textes.length, texte: "", garde: true, objet: true, recouvre: el.closest("[data-recouvre]") !== null, habillage: el.closest(".progression, .entete-scene, .entete, .pied") !== null });
    }
  }
  return textes;
}

/** Opacité effective et boîte de chaque élément marqué, à l'instant courant. */
function releverGeometrie() {
  const out = {};
  for (const el of document.querySelectorAll("[data-vt]")) {
    let o = 1;
    let visible = true;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n);
      o *= Number(s.opacity);
      if (s.visibility === "hidden" || s.display === "none") visible = false;
    }
    // La boîte du TEXTE, pas celle du bloc : un paragraphe de 840 px de large
    // qui porte trois mots n'occupe pas la colonne de droite.
    let r = el.getBoundingClientRect();
    if (el.tagName !== "IMG" && el.textContent.trim()) {
      const plage = document.createRange();
      plage.selectNodeContents(el);
      const t = plage.getBoundingClientRect();
      if (t.width && t.height && getComputedStyle(el).display.indexOf("flex") < 0) r = t;
    }
    // Rogner par les ancêtres qui masquent (overflow) : une ligne encore
    // cachée dans son masque de révélation est opaque, mais invisible.
    let [x1, y1, x2, y2] = [r.left, r.top, r.right, r.bottom];
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.overflowX !== "visible" || s.overflowY !== "visible") {
        const c = n.getBoundingClientRect();
        x1 = Math.max(x1, c.left);
        y1 = Math.max(y1, c.top);
        x2 = Math.min(x2, c.right);
        y2 = Math.min(y2, c.bottom);
      }
    }
    const masque = x2 - x1 < 2 || y2 - y1 < 2 || (y2 - y1) < 0.25 * (r.bottom - r.top);
    out[el.dataset.vt] = { o: visible && !masque ? o : 0, r: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v)), rc: [x1, y1, x2, y2].map((v) => Math.round(v)) };
  }
  return out;
}

/** Mesures de typographie, de couleur et de contraste des éléments demandés. */
function mesurerTextes(ids) {
  const rgba = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const couleursDe = (img) => (img.match(/rgba?\([^)]+\)/g) || []).map(rgba);
  const sur = (h, b) => ({ r: h.r * h.a + b.r * (1 - h.a), g: h.g * h.a + b.g * (1 - h.a), b: h.b * h.a + b.b * (1 - h.a), a: 1 });
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const hexEnRgb = (h) => {
    const v = h.replace("#", "");
    return { r: parseInt(v.slice(0, 2), 16), g: parseInt(v.slice(2, 4), 16), b: parseInt(v.slice(4, 6), 16), a: 1 };
  };
  const rougePur = (c) => c && c.a > 0.5 && c.r >= 230 && c.g <= 40 && c.b <= 40;

  /** Les couleurs de fond possibles sous un élément (plusieurs si dégradé). */
  const fondsSous = (el) => {
    const pile = [];
    for (let n = el; n; n = n.parentElement) {
      if (n.dataset && n.dataset.fond) {
        pile.push({ couleurs: n.dataset.fond.split(/[\s,]+/).map(hexEnRgb), declare: true });
        break;
      }
      const s = getComputedStyle(n);
      const bg = rgba(s.backgroundColor);
      // Le trait qui barre (.barre) est un fond en dégradé décoratif : ce n'est pas le fond du texte.
      const img = n.classList && ["barre", "surligne", "surbrille"].some((c) => n.classList.contains(c)) ? "none" : s.backgroundImage;
      if (img && img !== "none") {
        if (/url\(/.test(img)) return { inconnu: true };
        const cs = couleursDe(img);
        if (cs.length) pile.push({ couleurs: cs });
        if (cs.every((c) => c.a >= 1)) break;
      }
      if (bg && bg.a > 0) {
        pile.push({ couleurs: [bg] });
        if (bg.a >= 1) break;
      }
      if (n.tagName === "IMG" || n.tagName === "VIDEO") return { inconnu: true };
    }
    // Composer de bas en haut, sur blanc si rien d'opaque n'a été trouvé.
    let fonds = [{ r: 255, g: 255, b: 255, a: 1 }];
    for (const couche of pile.reverse()) {
      const suivants = [];
      for (const f of fonds) for (const c of couche.couleurs) suivants.push(sur(c, f));
      fonds = suivants;
    }
    return { fonds };
  };

  const out = {};
  for (const id of ids) {
    const el = document.querySelector(`[data-vt="${id}"]`);
    const s = getComputedStyle(el);
    const taille = parseFloat(s.fontSize);
    const graisse = Number(s.fontWeight);
    const famille = s.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const couleur = rgba(s.color);
    const m = { taille, graisse, famille, transform: s.textTransform, barre: s.textDecorationLine.includes("line-through"), surtitre: el.closest(".sourcil, .territoire, .etiquette, .etiquette-ligne, .pied, .source, .appel-statut") !== null };
    m.rougePur = rougePur(couleur) || rougePur(rgba(s.backgroundColor));
    if (!couleur || couleur.a === 0 || s.webkitTextFillColor === "transparent" || s.backgroundClip === "text") {
      m.contraste = { nonMesure: "texte rempli par un dégradé ou transparent" };
    } else {
      const f = fondsSous(el);
      if (f.inconnu) {
        m.contraste = { nonMesure: "texte posé sur une image : déclarer data-fond=\"#rrggbb\" sur le bloc" };
      } else {
        const pire = Math.min(...f.fonds.map((b) => ratio(sur(couleur, b), b)));
        const grand = taille >= 66 || (taille >= 52 && graisse >= 700);
        m.contraste = { ratio: Math.round(pire * 100) / 100, seuil: grand ? 3 : 4.5 };
      }
    }
    out[id] = m;
  }
  return out;
}

/* ─── Côté Node ────────────────────────────────────────────────────────── */

/**
 * Vérifie une créa déjà ouverte par `ouvrirCrea`.
 * @returns {{erreurs: string[], avertissements: string[]}}
 */
export async function verifierCrea({ page, format, duree }) {
  const erreurs = [];
  const avertissements = [];
  const zoneNom = (await page.evaluate(() => document.body.dataset.cible)) || format.zone;
  // Standard v3 (29/11/2026) : une créa vient de scene.mjs (data-standard="v3"), ou porte
  // data-standard="libre" si elle est faite à la main — jamais anonyme.
  const standard = await page.evaluate(() => document.body.dataset.standard || "");
  if (!["v3", "libre"].includes(standard)) erreurs.push('créa hors standard : générer avec design/studio/scene.mjs (data-standard="v3"), ou déclarer data-standard="libre" sur <body> pour une créa faite à la main');
  const zone = ZONES[zoneNom];
  if (!zone) erreurs.push(`data-cible inconnu « ${zoneNom} » (attendu : ${Object.keys(ZONES).join(", ")}).`);

  const textes = await page.evaluate(marquerTextes);
  const nom = (t) => `« ${t.texte.slice(0, 60)}${t.texte.length > 60 ? "…" : ""} »`;

  // 1. Le texte lui-même — indépendant du temps.
  const registre = (await page.evaluate(() => document.body.dataset.registre)) || "tu";
  const aUneSource = await page.evaluate(() => document.querySelector(".source") !== null);
  for (const t of textes.filter((x) => x.texte)) {
    if (/\p{Extended_Pictographic}|[✕✖✗✘★☆♥♡❤✓✔]/u.test(t.texte)) erreurs.push(`emoji ou glyphe banni dans ${nom(t)}`);
    if (/[!¡]/.test(t.texte)) erreurs.push(`point d'exclamation dans ${nom(t)} (voix : inspirant, jamais racoleur)`);
    for (const [re, quoi] of LEXIQUE) if (re.test(t.texte)) erreurs.push(`${quoi} dans ${nom(t)}`);
    for (const [re, quoi] of URGENCE) if (re.test(t.texte)) erreurs.push(`urgence artificielle (${quoi}) dans ${nom(t)}`);
    const horsCitation = t.texte.replace(/«[^»]*»/g, "");
    if (registre !== "vous" && /\b(vous|votre|vos)\b/i.test(horsCitation)) avertissements.push(`vouvoiement dans ${nom(t)} — la piste Apprendre et les commerces se tutoient (sinon data-registre="vous")`);
    if (/\d\s?%/.test(t.texte) && !aUneSource) avertissements.push(`pourcentage sans source à l'écran : ${nom(t)} (ajouter un élément .source)`);
    if (JARGON.test(t.texte)) avertissements.push(`jargon commerçant dans ${nom(t)} (à éviter si la créa vise les commerçants)`);
    if (/\b\d{1,2}\s?:\s?\d{2}\b/.test(t.texte)) avertissements.push(`ressemble à un minuteur : ${nom(t)}`);
  }
  const nbBoutons = await page.evaluate(() => document.querySelectorAll(".bouton").length);
  if (nbBoutons > 1) avertissements.push(`${nbBoutons} boutons : un seul appel à l'action par créa`);
  if (format.type === "story" && (duree < 7 || duree > 28)) avertissements.push(`durée ${duree} s : un Reel se tient entre 7 et 28 s`);
  if (zoneNom === "statut" && duree > 60) erreurs.push(`durée ${duree} s : un statut WhatsApp est coupé à 60 s`);

  // 2. Échantillonner la timeline.
  const pas = 0.2;
  const instants = [];
  for (let t = 0; t <= duree + 1e-9; t += pas) instants.push(Math.round(t * 1000) / 1000);
  const releves = [];
  for (const t of instants) {
    await placerAuTemps(page, t);
    releves.push(await page.evaluate(releverGeometrie));
  }
  const choix = new Map(); // instant → ids à mesurer
  const boites = {};
  for (const t of textes) {
    let retenu = -1;
    for (let i = 0; i < instants.length; i++) {
      const a = releves[i][t.id];
      const b = releves[i + 1]?.[t.id];
      if (a.o >= 0.99 && b && b.o >= 0.99 && a.r.every((v, k) => Math.abs(v - b.r[k]) <= 1)) {
        retenu = i;
        break;
      }
    }
    if (retenu < 0) {
      // Visible seulement en mouvement, ou jusqu'à la dernière image.
      const dernier = instants.length - 1;
      if (releves[dernier][t.id].o >= 0.99) retenu = dernier;
    }
    if (retenu < 0) {
      if (t.texte) avertissements.push(`${nom(t)} n'est jamais pleinement visible et immobile`);
      continue;
    }
    boites[t.id] = { ...releves[retenu][t.id], instant: instants[retenu] };
    if (!choix.has(instants[retenu])) choix.set(instants[retenu], []);
    choix.get(instants[retenu]).push(t.id);
  }

  // 2 bis. Collisions : deux textes visibles au même instant qui se chevauchent.
  const contient = await page.evaluate(() => {
    const paires = [];
    const els = [...document.querySelectorAll("[data-vt]")];
    for (const a of els) for (const b of els) if (a !== b && a.contains(b)) paires.push(`${a.dataset.vt}>${b.dataset.vt}`);
    return paires;
  });
  const parente = new Set(contient);
  const collisions = new Set();
  const lisibles = textes.filter((t) => !t.illustration);
  for (let i = 0; i < instants.length; i++) {
    for (let x = 0; x < lisibles.length; x++) {
      for (let y = x + 1; y < lisibles.length; y++) {
        const [a, b] = [lisibles[x], lisibles[y]];
        if (parente.has(`${a.id}>${b.id}`) || parente.has(`${b.id}>${a.id}`)) continue;
        if (a.recouvre || b.recouvre) continue;
        const ra = releves[i][a.id];
        const rb = releves[i][b.id];
        if (ra.o < 0.3 || rb.o < 0.3) continue;
        // Partie VISIBLE (rognée par les ancêtres qui masquent) : une ligne à moitié sortie d'une
        // fenêtre de défilement ne chevauche que par ce qu'on en voit.
        const A = ra.rc || ra.r, Bx = rb.rc || rb.r;
        const ix = Math.min(A[2], Bx[2]) - Math.max(A[0], Bx[0]);
        const iy = Math.min(A[3], Bx[3]) - Math.max(A[1], Bx[1]);
        // Deux lignes de titre serrées (interligne < 1) se recouvrent par leur
        // boîte de glyphes, pas par leur encre : on tolère 35 % de la hauteur.
        const hMin = Math.min(ra.r[3] - ra.r[1], rb.r[3] - rb.r[1]);
        if (ix > 4 && iy > 0.35 * hMin) {
          const cle = `${a.id}-${b.id}`;
          if (!collisions.has(cle)) {
            collisions.add(cle);
            erreurs.push(`${a.texte ? nom(a) : "un élément data-garde"} et ${b.texte ? nom(b) : "un élément data-garde"} se chevauchent à ${instants[i]} s`);
          }
        }
      }
    }
  }

  // 2 ter. Composition (29/11/2026) : un point focal composé dans la zone sûre, jamais un bloc
  // collé en haut avec du vide dessous. Sur l'union des boîtes visibles (hors habillage) :
  //   BLOQUANT  tout le contenu au-dessus du milieu (y < H/2) pendant plus d'une seconde ;
  //   AVERTIS.  la zone sûre occupée à moins de 35 % de sa hauteur pendant plus d'une seconde.
  if (format.type === "story" && zone) {
    const Hs = format.hauteur, utile = Hs - zone.haut - zone.bas;
    let hautDepuis = null, maigreDepuis = null;
    const signaler = (debut, fin, quoi, bloquant) => (bloquant ? erreurs : avertissements).push(`composition : ${quoi} de ${debut} à ${fin} s`);
    for (let i = 0; i <= instants.length; i++) {
      let y1 = Infinity, y2 = -Infinity;
      if (i < instants.length) for (const t of textes) {
        if (t.habillage || t.illustration) continue;
        const b = releves[i][t.id];
        if (b && b.o >= 0.6) { y1 = Math.min(y1, b.r[1]); y2 = Math.max(y2, b.r[3]); }
      }
      const vide = y2 < y1;
      const enHaut = !vide && y2 < Hs / 2;
      const maigre = !vide && (y2 - y1) < 0.35 * utile;
      const t = instants[Math.min(i, instants.length - 1)];
      if (enHaut && hautDepuis === null) hautDepuis = t;
      if (!enHaut && hautDepuis !== null) { if (t - hautDepuis > 1) signaler(hautDepuis, t, "tout le contenu tient dans la moitié haute (vide dessous)", true); hautDepuis = null; }
      if (maigre && maigreDepuis === null) maigreDepuis = t;
      if (!maigre && maigreDepuis !== null) { if (t - maigreDepuis > 1) signaler(maigreDepuis, t, "zone sûre occupée à moins de 35 %", false); maigreDepuis = null; }
    }
  }

  // 3. L'accroche : un texte lisible avant 2 s.
  const i2 = instants.findIndex((t) => t >= 2);
  const lisibleA2s = textes.some((t) => t.texte && instants.slice(0, i2 + 1).some((_, i) => releves[i][t.id].o >= 0.99));
  if (!lisibleA2s) avertissements.push("aucun texte pleinement lisible dans les 2 premières secondes : l'accroche arrive trop tard");

  // 4. Géométrie : canevas et zones de la plateforme.
  const W = format.largeur;
  const H = format.hauteur;
  for (const t of textes) {
    const b = boites[t.id];
    if (!b) continue;
    if (t.illustration) continue; // l'écran d'un téléphone illustré : imagerie, pas message
    const [x1, y1, x2, y2] = b.r;
    const quoi = t.texte ? nom(t) : "un élément data-garde";
    if (x1 < 0 || y1 < 0 || x2 > W || y2 > H) {
      erreurs.push(`${quoi} déborde du canevas à ${b.instant} s (${b.r.join(", ")})`);
      continue;
    }
    if (!zone) continue;
    const hors = [];
    if (y1 < zone.haut) hors.push(`haut (< ${zone.haut} px)`);
    if (y2 > H - zone.bas) hors.push(`bas (> ${H - zone.bas} px)`);
    if (x1 < zone.gauche) hors.push(`gauche (< ${zone.gauche} px)`);
    if (x2 > W - zone.droite) hors.push(`droite (> ${W - zone.droite} px)`);
    if (zone.colonneDroite && x2 > W - zone.colonneDroite.largeur && y2 > zone.colonneDroite.depuis) hors.push("colonne des boutons TikTok");
    if (hors.length) erreurs.push(`${quoi} est sous l'interface de la plateforme (${zoneNom}) : ${hors.join(", ")}, à ${b.instant} s`);
  }

  // 5. Typographie, couleur, contraste — à l'instant où chaque texte est lu.
  for (const [t, ids] of choix) {
    const aMesurer = ids.filter((id) => textes[id].texte);
    if (!aMesurer.length) continue;
    await placerAuTemps(page, t);
    const mesures = await page.evaluate(mesurerTextes, aMesurer);
    for (const id of aMesurer) {
      const m = mesures[id];
      const q = nom(textes[id]);
      if (!/^(Fraunces|Schibsted Grotesk|JetBrains Mono)$/.test(m.famille)) erreurs.push(`police hors charte (${m.famille}) sur ${q}`);
      if (m.famille === "Fraunces") {
        if (m.transform === "uppercase") erreurs.push(`display en capitales (text-transform) sur ${q}`);
        const lettres = textes[id].texte.replace(/[^\p{L}]/gu, "");
        if (lettres.length >= 4 && lettres === lettres.toUpperCase()) erreurs.push(`display saisi en capitales : ${q}`);
      }
      if (textes[id].telGrand && m.taille < 40) {
        erreurs.push(`texte d'interface de ${m.taille} px dans un téléphone grand, sur ${q} : 40 px minimum (il porte le geste, il doit se lire au pouce)`);
      } else if (textes[id].illustration) {
        /* texte d'interface dans un téléphone illustré : taille non contrôlée */
      } else if (m.taille < (m.surtitre ? 28 : 36)) erreurs.push(`texte de ${m.taille} px sur ${q} : ${m.surtitre ? 28 : 36} px minimum sur un canevas de 1080${m.surtitre ? " (étiquette mono)" : ""}`);
      else if (m.taille < 40 && !m.surtitre) avertissements.push(`texte de ${m.taille} px sur ${q} : sous le corps de la grille (40 px)`);
      if (m.barre) erreurs.push(`texte barré sur ${q} : le prix barré est interdit`);
      if (m.rougePur) erreurs.push(`rouge pur sur ${q}`);
      if (m.contraste.nonMesure) avertissements.push(`contraste non mesuré sur ${q} : ${m.contraste.nonMesure}`);
      else if (m.contraste.ratio < m.contraste.seuil) erreurs.push(`contraste ${m.contraste.ratio}:1 sur ${q} (seuil ${m.contraste.seuil}:1)`);
    }
  }
  return { erreurs: [...new Set(erreurs)], avertissements: [...new Set(avertissements)], zone: zoneNom };
}

export function afficherRapport({ erreurs, avertissements, zone }, titre) {
  console.log(`\nVérification — ${titre} (zone : ${zone})`);
  for (const e of erreurs) console.log(`  ✗ ${e}`);
  for (const a of avertissements) console.log(`  · ${a}`);
  if (!erreurs.length && !avertissements.length) console.log("  aucun défaut");
  console.log(erreurs.length ? `  → ${erreurs.length} défaut(s) bloquant(s)` : "  → conforme");
}

/* ─── Ligne de commande ────────────────────────────────────────────────── */
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fichier = process.argv[2];
  if (!fichier) {
    console.error("Usage : node design/studio/verifier.mjs design/studio/creas/<slug>/<format>.html");
    process.exit(2);
  }
  const { serveur, urlDe } = await demarrerServeur();
  const navigateur = await lancerNavigateur();
  let code = 0;
  try {
    const crea = await ouvrirCrea(navigateur, urlDe, resolve(fichier));
    const rapport = await verifierCrea(crea);
    afficherRapport(rapport, fichier);
    code = rapport.erreurs.length ? 1 : 0;
  } catch (e) {
    console.error(`✗ ${e.message}`);
    code = 1;
  } finally {
    await navigateur.close();
    serveur.close();
  }
  process.exit(code);
}
