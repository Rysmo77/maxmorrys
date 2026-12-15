#!/usr/bin/env node
/* LES DIRECTIONS ARTISTIQUES — 4 manières de mettre en page, une seule charte.

     node design/studio/directions/planche.mjs            # écrit les créas HTML
     node design/studio/directions/planche.mjs --rendre   # … et les rend en PNG (vérificateur compris)

   Demande de Max (15/12/2026) : plus de diversité graphique, sur le modèle des tendances
   2026 (références et règles : .claude/skills/mm-agent-salimata/references/directions-artistiques.md).
   Chaque direction a sa feuille `directions/<nom>/direction.css`, posée PAR-DESSUS
   `socle/marque.css` : mêmes couleurs (= territoires), mêmes trois polices, aucun emoji.

   Les créas écrites ici sont des EXEMPLES réutilisables : un agent copie le dossier d'une
   pièce (post, carrousel, story, reel) et remplace les textes. Rien n'est publié. */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MM_ICONS } from "../../../src/design-system/icons.ts";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = resolve(ICI, "../../..");
const SORTIE = join(RACINE, "_bmad-output/growth/directions");

// Chemins vus depuis directions/<dir>/<piece>/<fichier>.html
const SOCLE = "../../../socle/marque.css";
const LOGO = "../../../../../public/icone-mm.png";
const MEDIA = (id) => `../../../medias/${id}.jpg`;
const PHOTO_BUREAU = MEDIA("095eb3cfc63eb35a"); // ordinateur sur un bureau, près d'une fenêtre (FLUX, personne)
const PHOTO_ETUDE = MEDIA("0e0b6083e5d4b6f1"); // étudiante fictive, téléphone et cahier (FLUX)

const glyphe = (nom, taille = 64, trait = "currentColor") => {
  const g = MM_ICONS[nom];
  const w = g.w ?? 2.2;
  const parts = [
    ...(g.p || []).map((d) => `<path d="${d}"/>`),
    ...(g.c || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`),
    ...(g.r || []).map(([x, y, ww, h, rx]) => `<rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="${rx}"/>`),
  ].join("");
  return `<svg width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="${trait}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${parts}</svg>`;
};

// ── Les deux sujets (aucun fait daté : rien à sourcer, tout est générique et vrai) ──────
const S1 = {
  territoire: "forme",
  rubrique: "L'outil de la semaine",
  univers: "IA et outils",
  titre: ["Ton site avec l'IA,", "en un", "après-midi"],
  accent: "après-midi",
  chapo: "Une première version de ta page, sans coder. Toi, tu gardes la main sur le fond.",
  etapes: [
    ["Décris ton activité", "Qui tu sers, ce que tu vends, ta ville, en cinq lignes."],
    ["Demande une première page", "À une IA comme Claude ou ChatGPT : accueil, offre, contact."],
    ["Corrige le fond", "Tes prix, tes horaires, ton numéro : l'IA invente, toi tu vérifies."],
    ["Mets-la en ligne", "Un hébergeur gratuit suffit pour commencer."],
  ],
  retenir: "L'IA écrit vite. Le vrai et le juste restent ton travail.",
  cta: "Enregistre-le pour ce week-end",
};
const S2 = {
  territoire: "informe",
  rubrique: "Ça vient de sortir",
  univers: "Tendances",
  titre: ["Une annonce IA", "tombe.", "Quoi en faire ?"],
  accent: "Quoi en faire ?",
  chapo: "Avant de tout changer, trois questions à te poser.",
  questions: [
    ["Ça me fait gagner du temps ?", "Sur une tâche que je fais chaque semaine."],
    ["Combien ça coûte ?", "Gratuit, payant, ou réservé à certains pays."],
    ["Mes clients le verront ?", "Si non, rien ne presse."],
  ],
  cta: "Réponds en message : laquelle te parle ?",
};

// ── Habillage commun ───────────────────────────────────────────────────────────────
// Typographie française : espace insécable avant « : ? ; » et après « « » (jamais de « : » orphelin en début de ligne).
const fr = (t) => t.replace(/ ([:?;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const doc = (dir, fmt, territoire, corps, extraClasse = "") => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Direction ${dir} — ${fmt}</title>
<link rel="stylesheet" href="${SOCLE}">
<link rel="stylesheet" href="../../${dir}/direction.css">
</head>
<body class="format-${fmt} t-${territoire} dir-${dir} ${extraClasse}" data-duree="1" data-affiche="0.50" data-standard="libre" data-direction="${dir}" data-cible="${fmt === "story" ? "reel" : "marges"}">
${fr(corps)}
</body>
</html>
`;
const marque = (couleur = "") => `<div class="bloc-marque"><span class="pastille"><img src="${LOGO}" alt=""></span><span class="nom-marque"${couleur ? ` style="color:${couleur}"` : ""}>Max-Morrys</span></div>`;
const accentuer = (ligne, accent, classe = "accent") => (ligne === accent ? `<span class="${classe}">${ligne}</span>` : ligne);

// ════════════════════════════════════════════════════════════════════════════════════
// A — ÉDITORIAL (« Le Journal ») : la page de magazine, la grille et les filets.
// ════════════════════════════════════════════════════════════════════════════════════
const A = {
  nom: "editorial",
  lettre: "A",
  titre: "Éditorial — le Journal",
  post: (s) => doc("editorial", "feed", s.territoire, `
<div class="ed-papier"></div>
<header class="calque ed-tete"><span class="ed-folio">Le Journal · N° 07</span><span class="ed-folio">${s.univers}</span></header>
<figure class="calque ed-photo" style="left:80px; top:190px; width:400px; height:560px"><img src="${PHOTO_BUREAU}" alt=""></figure>
<p class="calque ed-legende" style="left:80px; top:770px; width:400px">Illustration</p>
<section class="calque" style="left:530px; top:190px; width:470px">
  <p class="sourcil">${s.rubrique}</p>
  <h1 class="ed-titre" style="margin-top:26px">Ton site avec l'IA, en un <span class="accent">après-midi</span></h1>
</section>
<section class="calque ed-colonne" style="left:80px; top:880px; width:920px">
  <p class="corps corps--fort">${s.chapo}</p>
  <p class="ed-suite">Les 4 étapes, à l'intérieur du carrousel</p>
</section>
<footer class="calque ed-pied">${marque()}<span class="ed-folio">maxmorrys.me</span></footer>`),
  carrousel: (s) => [
    doc("editorial", "feed", s.territoire, `
<div class="ed-papier"></div>
<header class="calque ed-tete"><span class="ed-folio">Le Journal · N° 07</span><span class="ed-folio">1 / 3</span></header>
<section class="calque" style="left:80px; top:200px; width:920px">
  <p class="sourcil">${s.rubrique}</p>
  <h1 class="ed-titre ed-titre--une" style="margin-top:30px">Ton site avec l'IA, en un <span class="accent">après-midi</span></h1>
</section>
<figure class="calque ed-photo ed-photo--large" style="left:80px; top:700px; width:920px; height:420px"><img src="${PHOTO_BUREAU}" alt="" style="object-position:50% 60%"></figure>
<footer class="calque ed-pied">${marque()}<span class="ed-folio">Glisse pour la méthode</span></footer>`),
    doc("editorial", "feed", s.territoire, `
<div class="ed-papier"></div>
<header class="calque ed-tete"><span class="ed-folio">La méthode</span><span class="ed-folio">2 / 3</span></header>
<ol class="calque ed-liste" style="left:80px; top:190px; width:920px">
${s.etapes.map(([t, c], i) => `  <li><span class="ed-num">${String(i + 1).padStart(2, "0")}</span><div><p class="ed-item">${t}</p><p class="corps">${c}</p></div></li>`).join("\n")}
</ol>`),
    doc("editorial", "feed", s.territoire, `
<div class="ed-papier"></div>
<header class="calque ed-tete"><span class="ed-folio">À retenir</span><span class="ed-folio">3 / 3</span></header>
<section class="calque" style="left:80px; top:260px; width:920px">
  <p class="ed-guillemet" aria-hidden="true">«</p>
  <p class="ed-citation">L'IA écrit vite. Le vrai et le juste restent <span class="accent">ton travail</span>.</p>
  <p class="ed-signature">Max-Morrys</p>
</section>
<section class="calque" style="left:80px; top:1010px; width:920px">
  <p class="ed-cta">${s.cta}</p>
</section>
<footer class="calque ed-pied">${marque()}<span class="ed-folio">maxmorrys.me</span></footer>`),
  ],
  story: (s) => doc("editorial", "story", s.territoire, `
<div class="ed-papier"></div>
<header class="calque ed-tete ed-tete--story"><span class="ed-folio">Le Journal · Ça vient de sortir</span></header>
<section class="calque" style="left:80px; top:330px; width:920px">
  <h1 class="ed-titre ed-titre--story ed-titre--compact">Une annonce IA tombe. <span class="accent">Quoi en faire ?</span></h1>
  <p class="corps corps--fort" style="margin-top:36px">${s.chapo}</p>
</section>
<ol class="calque ed-liste ed-liste--story" style="left:80px; top:780px; width:920px">
${s.questions.map(([t, c], i) => `  <li><span class="ed-num">${i + 1}</span><div><p class="ed-item">${t}</p><p class="corps">${c}</p></div></li>`).join("\n")}
</ol>`),
  reel: (s) => doc("editorial", "story", s.territoire, `
<div class="ed-papier"></div>
<figure class="calque ed-photo" style="left:0; top:0; width:1080px; height:800px; border:0"><img src="${PHOTO_ETUDE}" alt="" style="object-position:50% 40%"></figure>
<section class="calque" style="left:80px; top:850px; width:920px">
  <p class="sourcil">${s.rubrique} · Reel</p>
  <h1 class="ed-titre ed-titre--compact" style="margin-top:24px">Une annonce IA tombe. <span class="accent">Quoi en faire ?</span></h1>
</section>
<footer class="calque ed-pied ed-pied--story">${marque()}<span class="ed-folio">3 questions</span></footer>`),
};

// ════════════════════════════════════════════════════════════════════════════════════
// B — INTERFACE (« Le Bureau ») : nuit, bento de cartes en verre, l'outil à l'écran.
// ════════════════════════════════════════════════════════════════════════════════════
const fenetre = (titre, contenu) => `<div class="ui-fenetre"><div class="ui-barre"><span></span><span></span><span></span><p>${titre}</p></div>${contenu}</div>`;
const B = {
  nom: "interface",
  lettre: "B",
  titre: "Interface — le Bureau",
  post: (s) => doc("interface", "feed", s.territoire, `
<div class="ui-nuit"></div>
<header class="calque ui-tete">${marque("#fff")}<span class="ui-pastille">${s.univers}</span></header>
<section class="calque" style="left:80px; top:210px; width:920px">
  <h1 class="ui-titre">Ton site avec l'IA, en un <span class="ui-accent">après-midi</span></h1>
</section>
<div class="calque" style="left:80px; top:620px; width:920px">${fenetre("assistant IA", `
  <div class="ui-bulle ui-bulle--moi">Écris la page d'accueil de ma boutique de tissus à Dakar : offre, horaires, contact.</div>
  <div class="ui-bulle ui-bulle--ia">Voici une première version. Vérifie les prix et les horaires avant de publier.</div>`)}</div>
<footer class="calque ui-pied">maxmorrys.me</footer>`),
  carrousel: (s) => [
    doc("interface", "feed", s.territoire, `
<div class="ui-nuit"></div>
<header class="calque ui-tete">${marque("#fff")}<span class="ui-pastille">1 / 3</span></header>
<section class="calque" style="left:80px; top:230px; width:920px">
  <p class="ui-sourcil">${s.rubrique}</p>
  <h1 class="ui-titre ui-titre--grand" style="margin-top:28px">Ton site avec l'IA, en un <span class="ui-accent">après-midi</span></h1>
  <p class="ui-corps" style="margin-top:36px">${s.chapo}</p>
</section>
<footer class="calque ui-pied">Glisse pour les 4 étapes</footer>`),
    doc("interface", "feed", s.territoire, `
<div class="ui-nuit"></div>
<header class="calque ui-tete"><span class="ui-sourcil">La méthode</span><span class="ui-pastille">2 / 3</span></header>
<div class="calque ui-bento" style="left:80px; top:200px; width:920px">
${s.etapes.map(([t, c], i) => `  <div class="ui-case${i === 1 ? " ui-case--teinte" : ""}"><span class="ui-mono">${String(i + 1).padStart(2, "0")}</span><p class="ui-item">${t}</p><p class="ui-corps ui-corps--petit">${c}</p></div>`).join("\n")}
</div>`),
    doc("interface", "feed", s.territoire, `
<div class="ui-nuit"></div>
<header class="calque ui-tete"><span class="ui-sourcil">À retenir</span><span class="ui-pastille">3 / 3</span></header>
<div class="calque" style="left:80px; top:220px; width:920px">${fenetre("ce que tu gardes", `
  <p class="ui-citation">L'IA écrit vite. Le vrai et le juste restent <span class="ui-accent">ton travail</span>.</p>`)}</div>
<section class="calque" style="left:80px; top:900px; width:920px"><p class="ui-cta">${glyphe("bookmark", 56, "#fff")}<span>${s.cta}</span></p></section>
<footer class="calque ui-pied">maxmorrys.me</footer>`),
  ],
  story: (s) => doc("interface", "story", s.territoire, `
<div class="ui-nuit"></div>
<header class="calque ui-tete ui-tete--story">${marque("#fff")}<span class="ui-pastille">${s.rubrique}</span></header>
<section class="calque" style="left:80px; top:380px; width:920px">
  <h1 class="ui-titre">Une annonce IA tombe. <span class="ui-accent">Quoi en faire ?</span></h1>
</section>
<div class="calque ui-pile" style="left:80px; top:720px; width:920px">
${s.questions.map(([t, c], i) => `  <div class="ui-case ui-case--ligne"><span class="ui-mono">${i + 1}</span><div><p class="ui-item">${t}</p><p class="ui-corps ui-corps--petit">${c}</p></div></div>`).join("\n")}
</div>`),
  reel: (s) => doc("interface", "story", s.territoire, `
<div class="ui-nuit"></div>
<header class="calque ui-tete ui-tete--story">${marque("#fff")}<span class="ui-pastille">Reel</span></header>
<div class="calque" style="left:80px; top:420px; width:920px">${fenetre("nouvelle annonce", `
  <div class="ui-notif">${glyphe("bell", 60, "currentColor")}<div><p class="ui-item">Nouveau modèle disponible</p><p class="ui-corps ui-corps--petit">Exemple fictif</p></div></div>`)}</div>
<section class="calque" style="left:80px; top:1000px; width:920px">
  <h1 class="ui-titre ui-titre--grand">Quoi en <span class="ui-accent">faire ?</span></h1>
  <p class="ui-corps" style="margin-top:28px">3 questions avant de tout changer.</p>
</section>`),
};

// ════════════════════════════════════════════════════════════════════════════════════
// C — AFFICHE (« Le Manifeste ») : la couleur pleine du territoire, des mots géants.
// ════════════════════════════════════════════════════════════════════════════════════
const arc = (larg, haut) => `<svg class="af-arc" width="${larg}" height="${haut}" viewBox="0 0 ${larg} ${haut}" aria-hidden="true"><defs><linearGradient id="arc" x1="0" x2="1"><stop offset="0" stop-color="#6FB1FF"/><stop offset=".25" stop-color="#B98CFF"/><stop offset=".5" stop-color="#FF6E7F"/><stop offset=".75" stop-color="#FFB24D"/><stop offset="1" stop-color="#3FD9C6"/></linearGradient></defs><path d="M20 ${haut - 20} Q ${larg / 2} -${haut * 0.6} ${larg - 20} ${haut - 20}" fill="none" stroke="url(#arc)" stroke-width="26" stroke-linecap="round"/></svg>`;
const C = {
  nom: "affiche",
  lettre: "C",
  titre: "Affiche — le Manifeste",
  post: (s) => doc("affiche", "feed", s.territoire, `
<div class="af-aplat"></div>
<header class="calque af-tete">${marque()}<span class="af-mono">${s.univers}</span></header>
<section class="calque" style="left:80px; top:230px; width:920px">
  <h1 class="af-geant">Ton site<br>avec l'IA.</h1>
  <p class="af-sous" style="margin-top:34px">En un après-midi, sans coder.</p>
</section>
<div class="calque" style="left:80px; top:960px">${arc(920, 170)}</div>
<footer class="calque af-pied"><span class="af-mono">4 étapes dans le carrousel</span></footer>`),
  carrousel: (s) => [
    doc("affiche", "feed", s.territoire, `
<div class="af-aplat"></div>
<header class="calque af-tete">${marque()}<span class="af-mono">1 / 3</span></header>
<section class="calque" style="left:80px; top:230px; width:920px">
  <h1 class="af-geant">Ton site<br>avec l'IA.</h1>
  <p class="af-sous" style="margin-top:34px">En un après-midi, sans coder.</p>
</section>
<div class="calque" style="left:80px; top:960px">${arc(920, 170)}</div>
<footer class="calque af-pied"><span class="af-mono">Glisse</span></footer>`),
    doc("affiche", "feed", s.territoire, `
<div class="af-aplat"></div>
<header class="calque af-tete"><span class="af-mono">La méthode</span><span class="af-mono">2 / 3</span></header>
<ol class="calque af-liste" style="left:80px; top:200px; width:920px">
${s.etapes.map(([t], i) => `  <li><span class="af-chiffre">${i + 1}</span><span class="af-item">${t}</span></li>`).join("\n")}
</ol>`),
    doc("affiche", "feed", s.territoire, `
<div class="af-aplat"></div>
<header class="calque af-tete"><span class="af-mono">À retenir</span><span class="af-mono">3 / 3</span></header>
<section class="calque" style="left:80px; top:240px; width:920px">
  <p class="af-geant af-geant--moyen">L'IA écrit vite.</p>
  <p class="af-geant af-geant--moyen af-contraste" style="margin-top:20px">Le vrai, c'est toi.</p>
</section>
<section class="calque" style="left:80px; top:1010px; width:920px"><p class="af-bouton">${s.cta}</p></section>`),
  ],
  story: (s) => doc("affiche", "story", s.territoire, `
<div class="af-aplat"></div>
<header class="calque af-tete af-tete--story">${marque()}<span class="af-mono">${s.rubrique}</span></header>
<section class="calque" style="left:80px; top:380px; width:920px">
  <h1 class="af-geant af-geant--story">Une annonce IA tombe.</h1>
  <p class="af-sous af-sous--story" style="margin-top:40px">Avant de tout changer :</p>
</section>
<ol class="calque af-liste af-liste--story" style="left:80px; top:1010px; width:920px">
${s.questions.map(([t], i) => `  <li><span class="af-chiffre">${i + 1}</span><span class="af-item">${t}</span></li>`).join("\n")}
</ol>`),
  reel: (s) => doc("affiche", "story", s.territoire, `
<div class="af-aplat"></div>
<header class="calque af-tete af-tete--story">${marque()}<span class="af-mono">Reel</span></header>
<section class="calque" style="left:80px; top:470px; width:920px">
  <p class="af-mono">${s.rubrique}</p>
  <h1 class="af-geant af-geant--reel" style="margin-top:30px">Quoi en faire ?</h1>
</section>
<div class="calque" style="left:80px; top:1180px">${arc(920, 200)}</div>`),
};

// ════════════════════════════════════════════════════════════════════════════════════
// D — CARNET (« L'Atelier ») : collage annoté, papier, polaroid, surligneur, motif.
// ════════════════════════════════════════════════════════════════════════════════════
const fleche = (l = 220, rot = 0) => `<svg class="ca-fleche" width="${l}" height="120" viewBox="0 0 220 120" style="transform:rotate(${rot}deg)" aria-hidden="true"><path d="M10 90 C 60 20, 140 10, 196 48" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M168 30 L 200 50 L 172 76" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const motif = (larg) => `<svg class="ca-motif" width="${larg}" height="64" viewBox="0 0 ${larg} 64" aria-hidden="true"><defs><pattern id="m" width="96" height="64" patternUnits="userSpaceOnUse"><path d="M0 32 L24 8 L48 32 L24 56 Z" fill="var(--teinte)"/><circle cx="72" cy="32" r="12" fill="none" stroke="var(--teinte)" stroke-width="6"/><circle cx="72" cy="32" r="3" fill="var(--teinte)"/></pattern></defs><rect width="${larg}" height="64" fill="url(#m)"/></svg>`;
const polaroid = (src, l, t, w, h, rot, pos = "50% 50%") => `<figure class="calque ca-polaroid" data-recouvre style="left:${l}px; top:${t}px; width:${w}px; transform:rotate(${rot}deg)"><img src="${src}" alt="" style="height:${h}px; object-position:${pos}"><span class="ca-scotch"></span></figure>`;
const D = {
  nom: "carnet",
  lettre: "D",
  titre: "Carnet — l'Atelier",
  post: (s) => doc("carnet", "feed", s.territoire, `
<div class="ca-papier"></div>
<div class="calque" style="left:0; top:0">${motif(1080)}</div>
<section class="calque" style="left:80px; top:150px; width:920px">
  <p class="sourcil">${s.rubrique}</p>
  <h1 class="ca-titre" style="margin-top:24px">Ton site avec l'IA, en un <span class="ca-surligne">après-midi</span></h1>
</section>
${polaroid(PHOTO_BUREAU, 100, 600, 430, 360, -4)}
<section class="calque" style="left:600px; top:640px; width:400px">
  <p class="ca-note">Sans coder.</p>
  <div class="ca-teinte" style="margin:6px 0 0 -40px">${fleche(220, 160)}</div>
  <p class="corps corps--fort" style="margin-top:6px">4 étapes simples, glisse.</p>
</section>
<footer class="calque ca-pied">${marque()}</footer>`),
  carrousel: (s) => [
    doc("carnet", "feed", s.territoire, `
<div class="ca-papier"></div>
<div class="calque" style="left:0; top:0">${motif(1080)}</div>
<section class="calque" style="left:80px; top:150px; width:920px">
  <p class="sourcil">${s.rubrique} · 1 / 3</p>
  <h1 class="ca-titre" style="margin-top:24px">Ton site avec l'IA, en un <span class="ca-surligne">après-midi</span></h1>
</section>
${polaroid(PHOTO_BUREAU, 120, 610, 560, 380, -3)}
<section class="calque" style="left:730px; top:700px; width:280px"><p class="ca-note">Glisse</p><div class="ca-teinte">${fleche(200, 10)}</div></section>`),
    doc("carnet", "feed", s.territoire, `
<div class="ca-papier"></div>
<section class="calque" style="left:80px; top:110px; width:920px"><p class="sourcil">La méthode · 2 / 3</p></section>
<ol class="calque ca-liste" style="left:80px; top:200px; width:920px">
${s.etapes.map(([t, c], i) => `  <li><span class="ca-rond">${i + 1}</span><div><p class="ca-item">${i === 2 ? `<span class="ca-surligne">${t}</span>` : t}</p><p class="corps">${c}</p></div></li>`).join("\n")}
</ol>`),
    doc("carnet", "feed", s.territoire, `
<div class="ca-papier"></div>
<div class="calque" style="left:0; top:1286px">${motif(1080)}</div>
<section class="calque" style="left:80px; top:150px; width:920px"><p class="sourcil">À retenir · 3 / 3</p></section>
<section class="calque ca-fiche" style="left:110px; top:250px; width:860px">
  <p class="ca-citation">L'IA écrit vite. Le vrai et le juste restent <span class="ca-surligne">ton travail</span>.</p>
</section>
<section class="calque" style="left:80px; top:900px; width:920px"><p class="ca-note">${s.cta}</p></section>
<footer class="calque ca-pied">${marque()}</footer>`),
  ],
  story: (s) => doc("carnet", "story", s.territoire, `
<div class="ca-papier"></div>
<section class="calque" style="left:80px; top:300px; width:920px">
  <p class="sourcil">${s.rubrique}</p>
  <h1 class="ca-titre" style="margin-top:24px">Une annonce IA tombe. <span class="ca-surligne">Quoi en faire ?</span></h1>
</section>
<ol class="calque ca-liste ca-liste--story" style="left:80px; top:860px; width:920px">
${s.questions.map(([t, c], i) => `  <li><span class="ca-rond">${i + 1}</span><div><p class="ca-item">${t}</p><p class="corps">${c}</p></div></li>`).join("\n")}
</ol>
<div class="calque" style="left:0; top:1600px">${motif(1080)}</div>`),
  reel: (s) => doc("carnet", "story", s.territoire, `
<div class="ca-papier"></div>
${polaroid(PHOTO_ETUDE, 190, 280, 700, 480, 3, "50% 35%")}
<section class="calque" style="left:80px; top:930px; width:900px">
  <p class="sourcil">${s.rubrique} · Reel</p>
  <h1 class="ca-titre" style="margin-top:20px">Une annonce IA tombe. <span class="ca-surligne">Quoi en faire ?</span></h1>
</section>`),
};

const DIRECTIONS = [A, B, C, D];

// ── Écriture et rendu ────────────────────────────────────────────────────────────
const rendre = process.argv.includes("--rendre");
const seule = process.argv.find((a) => /^--seule=/.test(a))?.split("=")[1];
for (const d of DIRECTIONS) {
  if (seule && d.nom !== seule) continue;
  const pieces = [
    ["post", [["feed.html", d.post(S1)]]],
    ["carrousel", d.carrousel(S1).map((h, i) => [`feed-${i + 1}.html`, h])],
    ["story", [["story.html", d.story(S2)]]],
    ["reel", [["story.html", d.reel(S2)]]],
  ];
  for (const [piece, fichiers] of pieces) {
    const dossier = join(ICI, d.nom, piece);
    mkdirSync(dossier, { recursive: true });
    for (const [nom, html] of fichiers) {
      const chemin = join(dossier, nom);
      writeFileSync(chemin, html);
      if (rendre) {
        try {
          execFileSync("node", [join(ICI, "..", "rendre.mjs"), chemin, "--fixe", "--sortie", join(SORTIE, d.nom, piece)], { stdio: "pipe" });
          console.log(`✔ ${d.lettre} ${piece}/${nom}`);
        } catch (e) {
          const sortie = String(e.stdout || "") + String(e.stderr || "");
          const ok = /Image rendue/.test(sortie);
          console.log(`${ok ? "✔" : "✖"} ${d.lettre} ${piece}/${nom}${ok ? "" : "\n" + sortie.split("\n").filter((l) => /✖|défaut|px|chevauch|contraste|zone|interdit|Erreur|Error/i.test(l)).slice(0, 12).join("\n")}`);
        }
      }
    }
  }
}
if (!rendre) console.log("Créas écrites dans design/studio/directions/<direction>/<pièce>/ — ajoute --rendre pour les PNG.");
