#!/usr/bin/env node
/* SCÈNE — un script JSON devient une créa animée (HTML), prête pour rendre.mjs.

       node design/studio/scene.mjs <script.json>            → design/studio/creas/<slug>/story.html
       node design/studio/scene.mjs <script.json> --rendre   → idem, puis vérification et rendu MP4

   Les agents (Kader, Salimata, Mariam) écrivent un JSON, jamais du HTML. Mode d'emploi
   complet et exemples : .claude/skills/mm-agent-kader/references/video-motion.md.

   {
     "slug": "ecris-ton-prix",            // dossier de sortie, minuscules et tirets
     "format": "story",                    // story (Reel / story 9:16) | feed (4:5)
     "territoire": "forme",                // forme | informe | transforme | digitalise
     "sourcil": "Astuce · Exemple fictif", // la ligne mono au-dessus de chaque titre (facultatif)
     "registre": "tu",                     // tu (défaut) | vous (Conception sur mesure, B2B)
     "sources": ["post NocoDB 185, validé par Max"],   // d'où viennent les faits (commentaire)
     "scenes": [ { "type": "titre", "titre": "Écris ton [prix]", "duree": 3 }, … ]
   }

   Types de scène (familles du DS) et leurs champs :
     titre          titre, corps?                         l'accroche : tombe avant 2 s
     etapes         titre, etapes[2-5]
     chiffre        chiffre, titre, corps?, source        source OBLIGATOIRE
     mythe_realite  titre?, mythe, realite
     erreur         titre?, erreur, correction, pourquoi?
     comparatif     titre, gaucheTitre, gauche[], droiteTitre, droite[], verdict?
     quiz           question, options[2-4], reponse (lettre A-D), explication?
     citation       citation, auteur
     cta            titre, corps?, bouton                 un seul bouton par créa
     photo          photo {scene, lieu} | image, titre, corps?   photo plein cadre, Ken Burns, volet
     mots           texte ("[mot]" accentué), tempo?      typographie cinétique
     illustration   glyphe (icons.ts), titre, corps?      le glyphe se dessine trait par trait
     telephone      titre?, appel {nom, numero?, tampon?} | messages [{de, texte}] | notification | bouton
     compteur       valeur (< 1 000 000), prefixe?, suffixe?, titre, corps?, source (obligatoire)
     barre          titre, barres [{label, valeur, affiche?}], source?
     bokeh          comme titre, sur halos ; ou "bokeh": true sur toute scène / tout le Reel
   Sur toute scène : "photo": {…} (fond), "volet": true, "bokeh": true. Global : "musique": "hella-bumps".
   Chaque scène : "duree" en secondes (défaut 3,5) et "affiche": true pour choisir
   l'image fixe (sinon : la fin de la deuxième scène). Un mot entre [crochets] dans un
   titre prend la teinte du territoire. Durée totale visée : 7 à 20 s. */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { imageDe, promptReel } from "./images.mjs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const TERRITOIRES = { forme: "Je te forme", informe: "Je t'informe", transforme: "Je te transforme", digitalise: "Je te digitalise" };
const TYPES = ["titre", "etapes", "chiffre", "mythe_realite", "erreur", "comparatif", "quiz", "citation", "cta",
  // 29/11/2026 — « Reel maker » : photo, illustration, téléphone, compteur, mots, barres, bokeh.
  "photo", "illustration", "telephone", "compteur", "mots", "barre", "bokeh"];
// Les glyphes du design system (src/design-system/icons.ts), lus comme données : un seul jeu
// d'icônes pour le site, l'appli et les vidéos.
const MM_ICONS = JSON.parse(readFileSync(join(ICI, "../../src/design-system/icons.ts"), "utf8").match(/export const MM_ICONS[^=]*=\s*(\{.*\});/)[1]);

const die = (m) => { console.error(`✖ ${m}`); process.exit(2); };
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Un montant ou une date ne se coupe pas : insécable dans les milliers et avant F / %.
const insec = (s) => String(s ?? "").replace(/(\d) (?=\d{3}\b)/g, "$1 ").replace(/(\d) (F|%|FCFA)\b/g, "$1 $2");
const txt = (s) => esc(insec(s));
const accent = (s) => txt(s).replace(/\[([^\]]+)\]/g, '<span class="accent">$1</span>');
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
let nbBoutons = 0;
for (const [i, sc] of s.scenes.entries()) {
  if (!TYPES.includes(sc.type)) die(`scène ${i + 1} : type « ${sc.type} » inconnu (${TYPES.join(", ")})`);
  if (sc.type === "chiffre" && !sc.source) die(`scène ${i + 1} (chiffre) : la source est obligatoire`);
  if (sc.type === "cta") nbBoutons++;
  if (sc.type === "compteur" && !sc.source) die(`scène ${i + 1} (compteur) : la source est obligatoire`);
  if (sc.type === "compteur" && !(Number.isInteger(Number(sc.valeur)) && Number(sc.valeur) >= 0 && Number(sc.valeur) < 1e6)) die(`scène ${i + 1} (compteur) : valeur entière de 0 à 999 999`);
  if (sc.type === "illustration" && !MM_ICONS[sc.glyphe]) die(`scène ${i + 1} (illustration) : glyphe « ${sc.glyphe} » inconnu (${Object.keys(MM_ICONS).join(", ")})`);
  if (sc.type === "photo" && !sc.photo && !sc.image) die(`scène ${i + 1} (photo) : "photo": { "scene": "…", "lieu": "…" } attendu`);
}
if (nbBoutons > 1) die("un seul appel à l'action (scène cta) par créa");

// Géométrie : zone sûre des Reels organiques (verifier.mjs, ZONES.reel), colonne des
// boutons à droite sous 1000 px → largeur de contenu 830 px à partir de x = 80.
// Photos : générées une fois par prompt (images.mjs, cache design/studio/medias/), avant la
// composition. "photo" accepte { scene, lieu } (prompt déterministe) ou un chemin "image".
for (const sc of s.scenes) {
  if (sc.image) sc._img = resolve(sc.image);
  else if (sc.photo) {
    const prompt = promptReel(sc.photo.scene, sc.photo.lieu);
    process.stderr.write(`… photo : ${sc.photo.scene.slice(0, 70)}\n`);
    sc._img = await imageDe(prompt);
  }
}
const story = format === "story";
const HAUT = story ? 420 : 190;
const LARGEUR = story ? 830 : 920;
const SORTIE = 0.35; // la scène sort 0,35 s avant la suivante

let t0 = 0;
const blocs = [];
const fonds = []; // calques plein cadre derrière les scènes (photo, volet, bokeh)
const dossierCrea = join(ICI, "creas", s.slug);
const versCrea = (f) => relative(dossierCrea, f).split("\\").join("/");
const BOKEH = ["var(--mm-bleu)", "var(--mm-orange)", "var(--mm-violet)", "var(--mm-teal)", "var(--mm-corail)", "var(--mm-bleu)"];
const bokeh = (t, fin, fort) => BOKEH.map((c, k) =>
  `<div class="halo flotte" style="--c:${c}; left:${[-120, 620, 80, 700, 300, -60][k]}px; top:${[200, 360, 900, 1100, 1500, 1300][k]}px; --taille:${[460, 380, 340, 420, 300, 360][k]}px; --opacite:${fort ? 0.42 : 0.26}; --dx:${[70, -60, 50, -80, 40, 60][k]}px; --dy:${[-50, 60, -70, 40, -60, 50][k]}px; --duree-boucle:${7 + k}s; --phase:${k * 1.3}s; --t:${t}s; --fin:${fin}"></div>`).join("");
let affiche = null;
const total = s.scenes.reduce((a, sc) => a + Number(sc.duree || 3.5), 0);
s.scenes.forEach((sc, i) => {
  const d = Number(sc.duree || 3.5);
  const dernier = i === s.scenes.length - 1;
  const fin = dernier ? "999s" : `${(t0 + d - SORTIE).toFixed(2)}s`;
  const at = (dt) => `--t:${(t0 + dt).toFixed(2)}s; --fin:${fin}`;
  const sourcil = sc.sourcil ?? s.sourcil;
  const tete = sourcil ? `<p class="sourcil monte" style="${at(0.05)}">${txt(sourcil)}</p>` : "";
  let h = "";
  const T = (x) => `${(t0 + x).toFixed(2)}s`;
  // Calques plein cadre de la scène : photo en Ken Burns sous un voile, volet en dégradé de
  // marque à l'entrée, halos bokeh. Ils entrent et sortent avec la scène.
  if (sc._img) {
    fonds.push(`<div class="photo-fond" style="--t:${T(0)}; --fin:${fin}; --d:${d + 0.6}s; --kb-x:${i % 2 ? -40 : 40}px"><img src="${esc(versCrea(sc._img))}" alt=""><div class="voile"></div></div>`);
  }
  if (sc._img || sc.volet) fonds.push(`<div class="volet" style="--t:${T(-0.25)}"></div>`);
  if (sc.bokeh || sc.type === "bokeh") fonds.push(`<div class="calque-bokeh" style="--t:${T(0)}; --fin:${fin}">${bokeh(T(0), fin, true)}</div>`);
  switch (sc.type) {
    case "titre":
      h = `${tete}<h1 class="titre-geant monte" style="${at(0.15)}; margin-top:28px">${accent(sc.titre)}</h1>
        ${sc.corps ? `<p class="corps monte" style="${at(0.7)}; margin-top:40px">${txt(sc.corps)}</p>` : ""}`;
      break;
    case "etapes":
      h = `${tete}<h2 class="titre monte" style="${at(0.15)}; margin-top:24px">${accent(sc.titre)}</h2>
        <div class="liste" style="${at(0.8)}; display:grid; gap:26px; margin-top:44px">
          ${(sc.etapes || []).map((e, k) => `<div class="carte etape"><span class="num">${String(k + 1).padStart(2, "0")}</span><span class="txt">${txt(e)}</span></div>`).join("")}
        </div>`;
      break;
    case "chiffre":
      h = `${tete}<div class="chiffre monte" style="${at(0.15)}; margin-top:10px">${txt(sc.chiffre)}</div>
        <h2 class="titre monte" style="${at(0.55)}; margin-top:10px">${accent(sc.titre)}</h2>
        ${sc.corps ? `<p class="corps monte" style="${at(1)}; margin-top:30px">${txt(sc.corps)}</p>` : ""}
        <p class="source legende mono monte" style="${at(1.2)}; margin-top:34px; font-size:36px">Source · ${txt(sc.source)}</p>`;
      break;
    case "mythe_realite":
      h = `${tete}${sc.titre ? `<h2 class="titre monte" style="${at(0.15)}; margin-top:24px">${accent(sc.titre)}</h2>` : ""}
        <div class="carte monte" style="${at(0.6)}; margin-top:44px">
          <p class="etiquette">Mythe</p>
          <p class="sous-titre" style="margin-top:16px"><span class="barre" style="--tb:${(t0 + 1.5).toFixed(2)}s">${txt(sc.mythe)}</span></p>
        </div>
        <div class="carte carte--teinte arrive" style="${at(1.9)}; margin-top:30px">
          <p class="etiquette" style="color:var(--teinte-texte)">Réalité</p>
          <p class="sous-titre" style="margin-top:16px">${txt(sc.realite)}</p>
        </div>`;
      break;
    case "erreur":
      h = `${tete}${sc.titre ? `<h2 class="titre monte" style="${at(0.15)}; margin-top:24px">${accent(sc.titre)}</h2>` : ""}
        <div class="carte monte" style="${at(0.6)}; margin-top:44px; display:flex; gap:30px; align-items:center">
          <span class="croix">${SVG_CROIX}</span>
          <div><p class="etiquette">L'erreur</p><p class="corps corps--fort" style="margin-top:8px; font-size:50px"><span class="barre" style="--tb:${(t0 + 1.4).toFixed(2)}s">${txt(sc.erreur)}</span></p></div>
        </div>
        <div class="carte carte--teinte arrive" style="${at(1.8)}; margin-top:30px">
          <div style="display:flex; gap:24px; align-items:center"><span class="coche" style="width:60px;height:60px">${SVG_COCHE}</span><p class="etiquette" style="color:var(--teinte-texte)">Fais plutôt</p></div>
          <p class="sous-titre" style="margin-top:22px; font-size:60px">${txt(sc.correction)}</p>
          ${sc.pourquoi ? `<p class="corps" style="margin-top:22px">${txt(sc.pourquoi)}</p>` : ""}
        </div>`;
      break;
    case "comparatif": {
      const col = (titre, items, nuit, dt) => `<div class="carte ${nuit ? "carte--nuit" : ""} monte" style="${at(dt)}; padding:40px 36px">
          <p class="sous-titre" style="font-size:56px; ${nuit ? "color:#fff" : ""}">${txt(titre)}</p>
          <div style="display:grid; gap:20px; margin-top:24px">${(items || []).map((x) => `<p class="corps" style="font-size:44px; line-height:1.3">${txt(x)}</p>`).join("")}</div>
        </div>`;
      h = `${tete}<h2 class="titre monte" style="${at(0.15)}; margin-top:24px">${accent(sc.titre)}</h2>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-top:44px">${col(sc.gaucheTitre, sc.gauche, false, 0.7)}${col(sc.droiteTitre, sc.droite, true, 1)}</div>
        ${sc.verdict ? `<p class="corps corps--fort monte" style="${at(1.8)}; margin-top:36px">${txt(sc.verdict)}</p>` : ""}`;
      break;
    }
    case "quiz": {
      const lettres = ["A", "B", "C", "D"];
      const rep = String(sc.reponse || "").toUpperCase();
      h = `${tete}<h2 class="titre monte" style="${at(0.15)}; margin-top:24px">${accent(sc.question)}</h2>
        <div class="liste" style="${at(0.8)}; display:grid; gap:22px; margin-top:40px">
          ${(sc.options || []).map((o, k) => `<div class="carte etape" style="padding:34px 40px"><span class="num">${lettres[k]}</span><span class="txt">${txt(o)}</span></div>`).join("")}
        </div>
        ${rep ? `<div class="carte carte--teinte arrive" style="--t:${(t0 + d * 0.58).toFixed(2)}s; --fin:${fin}; margin-top:28px; display:flex; gap:24px; align-items:center">
          <span class="coche" style="width:60px;height:60px">${SVG_COCHE}</span>
          <p class="corps corps--fort" style="font-size:48px">Réponse ${txt(rep)}${sc.explication ? ` : ${txt(sc.explication)}` : ""}</p></div>` : ""}`;
      break;
    }
    case "citation":
      h = `${tete}<p class="titre monte" style="${at(0.15)}; margin-top:30px; font-size:92px">« ${accent(sc.citation)} »</p>
        <p class="legende mono monte" style="${at(0.9)}; margin-top:36px">${txt(sc.auteur)}</p>`;
      break;
    case "bokeh":
    case "photo":
      h = `${tete}<div class="carte carte--verre monte" style="${at(0.35)}; margin-top:24px">
          <h1 class="titre monte" style="${at(0.45)}">${accent(sc.titre)}</h1>
          ${sc.corps ? `<p class="corps monte" style="${at(0.9)}; margin-top:24px">${txt(sc.corps)}</p>` : ""}
        </div>`;
      break;
    case "illustration": {
      const g = MM_ICONS[sc.glyphe];
      const w = g.w ?? 2.2;
      const forme = (balise) => balise.replace("<", '<').replace(/\/>$/, ' pathLength="1" class="trace" style="--t:${T(0.4)}"/>');
      const traces = [
        ...(g.p || []).map((dd, k) => `<path d="${dd}" pathLength="1" class="trace" style="--t:${T(0.4 + k * 0.25)}"/>`),
        ...(g.c || []).map(([cx, cy, r], k) => `<circle cx="${cx}" cy="${cy}" r="${r}" pathLength="1" class="trace" style="--t:${T(0.5 + k * 0.2)}"/>`),
        ...(g.r || []).map(([x, y, ww, hh, rx], k) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="${rx}" pathLength="1" class="trace" style="--t:${T(0.3 + k * 0.2)}"/>`),
      ];
      void forme;
      h = `${tete}<div class="illustration arrive" style="${at(0.1)}; margin-top:30px" data-garde>
          <svg viewBox="-2 -2 28 28" fill="none" stroke="var(--teinte-texte)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${traces.join("")}</svg>
        </div>
        <h2 class="titre monte" style="${at(1.1)}; margin-top:40px">${accent(sc.titre)}</h2>
        ${sc.corps ? `<p class="corps monte" style="${at(1.5)}; margin-top:24px">${txt(sc.corps)}</p>` : ""}`;
      break;
    }
    case "telephone": {
      const ecran = [];
      if (sc.appel) {
        const a = sc.appel;
        ecran.push(`<div class="appel monte" style="${at(0.5)}">
            <p class="appel-statut">Appel entrant</p>
            <p class="appel-nom"><span class="barre" style="--tb:${T(a.barre === false ? 999 : 1.9)}">${txt(a.nom)}</span></p>
            ${a.numero ? `<p class="appel-num">${txt(a.numero)}</p>` : ""}
            <div class="appel-boutons"><span class="rond rond--refus presse" style="--tp:${T(1.7)}" data-garde>${SVG_CROIX}</span><span class="rond rond--ok">${SVG_COCHE}</span></div>
          </div>`);
        if (a.tampon) ecran.push(`<div class="tampon arrive" style="${at(2.1)}"><span>${txt(a.tampon)}</span></div>`);
      }
      if (sc.notification) ecran.push(`<div class="notif tombe" style="${at(0.5)}"><p class="notif-titre">${txt(sc.notification.titre)}</p><p class="notif-texte">${txt(sc.notification.texte)}</p></div>`);
      if (sc.messages) ecran.push(`<div class="fil">${sc.messages.map((m, k) => `<p class="bulle bulle--${m.de === "moi" ? "moi" : "autre"} monte" style="${at(0.6 + k * 0.7)}">${txt(m.texte)}</p>`).join("")}</div>`);
      if (sc.bouton) ecran.push(`<span class="bouton-ecran presse monte" style="${at(0.6 + (sc.messages || []).length * 0.7)}; --tp:${T(1.2 + (sc.messages || []).length * 0.7)}" data-garde>${txt(sc.bouton)}</span>`);
      h = `${sc.titre ? `<h2 class="sous-titre monte" style="${at(0.1)}">${accent(sc.titre)}</h2>` : tete}
        <div class="tel arrive" style="${at(0.2)}"><div class="ecran">${ecran.join("")}</div></div>`;
      break;
    }
    case "compteur": {
      const v = Number(sc.valeur);
      const mil = Math.floor(v / 1000), unites = v % 1000;
      h = `${tete}<div class="compteur" style="--a:${mil >= 1 ? mil : unites}; --b:${unites}; --t:${T(0.3)}; --fin:${fin}; --dc:${Math.min(1.6, d * 0.45)}s" data-garde>
          ${sc.prefixe ? `<span class="compteur-txt">${txt(sc.prefixe)}</span>` : ""}<span class="${mil >= 1 ? "cpt-a cpt-milliers" : "cpt-a"}"></span>${mil >= 1 ? '<span class="cpt-b"></span>' : ""}${sc.suffixe ? `<span class="compteur-txt">${txt(sc.suffixe)}</span>` : ""}
        </div>
        <h2 class="titre monte" style="${at(0.7)}; margin-top:20px">${accent(sc.titre)}</h2>
        ${sc.corps ? `<p class="corps monte" style="${at(1.1)}; margin-top:24px">${txt(sc.corps)}</p>` : ""}
        <p class="source legende mono monte" style="${at(1.3)}; margin-top:30px; font-size:36px">Source · ${txt(sc.source)}</p>`;
      break;
    }
    case "mots": {
      const mots = String(sc.texte || "").split(/\s+/).filter(Boolean);
      const tempo = Number(sc.tempo || 0.22);
      let ligne = 0;
      h = `${tete}<p class="mots" style="margin-top:30px">${mots.map((m, k) => {
        const acc = /^\[.*\]$/.test(m) || /^\[/.test(m);
        const brut = m.replace(/[\[\]]/g, "");
        if (/[.?]$/.test(brut)) ligne++;
        return `<span class="mot${acc ? " accent" : ""}" style="--t:${T(0.2 + k * tempo)}; --fin:${fin}">${txt(brut)}</span>`;
      }).join(" ")}</p>`;
      void ligne;
      break;
    }
    case "barre": {
      const max = Math.max(...(sc.barres || []).map((b) => Number(b.valeur) || 0), 1);
      h = `${tete}<h2 class="titre monte" style="${at(0.15)}; margin-top:24px">${accent(sc.titre)}</h2>
        <div class="barres" style="margin-top:40px">${(sc.barres || []).map((b, k) => `<div class="barre-col">
            <p class="barre-val monte" style="${at(0.9 + k * 0.25)}">${txt(b.affiche ?? b.valeur)}</p>
            <div class="barre-pleine" style="--h:${Math.round((Number(b.valeur) / max) * 100)}%; --t:${T(0.6 + k * 0.25)}; ${k === (sc.barres.length - 1) ? "" : "opacity:.55;"}"></div>
            <p class="barre-lbl monte" style="${at(0.7 + k * 0.25)}">${txt(b.label)}</p></div>`).join("")}</div>
        ${sc.source ? `<p class="source legende mono monte" style="${at(1.6)}; margin-top:28px; font-size:36px">Source · ${txt(sc.source)}</p>` : ""}`;
      break;
    }
    case "cta":
      h = `${tete}<div class="${sc._img ? "carte carte--verre " : ""}monte" style="${at(0.1)}; margin-top:24px">
          <h2 class="titre monte" style="${at(0.15)}">${accent(sc.titre)}</h2>
          ${sc.corps ? `<p class="corps monte" style="${at(0.6)}; margin-top:30px">${txt(sc.corps)}</p>` : ""}
        </div>
        <span class="bouton monte" style="${at(1)}; margin-top:44px; display:inline-flex" data-garde>${txt(sc.bouton)}</span>`;
      break;
  }
  blocs.push(`  <section class="calque" style="left:80px; top:${HAUT}px; width:${LARGEUR}px">\n        ${h}\n  </section>`);
  if (sc.affiche && affiche === null) affiche = t0 + d - SORTIE - 0.15;
  t0 += d;
});
if (affiche === null) {
  const k = Math.min(1, s.scenes.length - 1);
  const debut = s.scenes.slice(0, k).reduce((a, sc) => a + Number(sc.duree || 3.5), 0);
  affiche = debut + Number(s.scenes[k].duree || 3.5) - SORTIE - 0.15;
}
if (total < 7 || total > 25) console.error(`⚠ durée totale ${total} s : un Reel se tient entre 7 et 25 s`);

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
<body class="format-${format} t-${territoire}" data-duree="${total}" data-affiche="${affiche.toFixed(2)}" data-cible="${story ? "reel" : "marges"}"${s.musique ? ` data-musique="${esc(s.musique)}"` : ""}${s.registre === "vous" ? ' data-registre="vous"' : ""}>
  <div class="fond"></div>
  <div class="lueur flotte" style="left:-260px; top:120px; --taille:760px; --opacite:.22; --dx:60px; --dy:40px"></div>
${s.bokeh ? `  <div class="calque-bokeh">${bokeh("0s", "999s", false)}</div>\n` : ""}${fonds.map((f) => "  " + f).join("\n")}
  <div class="lueur flotte" style="right:-300px; bottom:-260px; --taille:900px; --opacite:.18; --dx:-50px; --dy:-40px; --phase:3s"></div>
  <header class="calque entete monte" style="--t:0s">
    <div class="bloc-marque"><span class="pastille"><img src="../../../../public/icone-mm.png" alt=""></span><span class="nom-marque">Max-Morrys</span></div>
    <span class="territoire">${esc(TERRITOIRES[territoire])}</span>
  </header>
${blocs.join("\n")}
  <footer class="calque pied">maxmorrys.me</footer>
<script src="../../socle/apercu.js"></script>
</body>
</html>
`;

const dossier = dossierCrea;
mkdirSync(dossier, { recursive: true });
const sortie = join(dossier, `${format}.html`);
writeFileSync(sortie, html);
console.log(`créa : ${sortie}  (${total} s, affiche à ${affiche.toFixed(2)} s, ${s.scenes.length} scènes)`);

if (args.includes("--rendre")) {
  // Tout ce qui suit le script, sauf --rendre, passe à rendre.mjs (options ET leurs valeurs).
  const suite = args.filter((a) => a !== fichier && a !== "--rendre");
  const r = spawnSync(process.execPath, [join(ICI, "rendre.mjs"), sortie, ...suite], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
