/* Outils communs du studio vidéo Max-Morrys : serveur local, navigateur, maîtrise du temps.
   Moteur repris du studio créa d'un autre projet de Max (même auteur), adapté à la charte
   Max-Morrys : polices Fraunces + Schibsted Grotesk, formats story/reel et feed.

   ─── Pourquoi un serveur local et pas file:// ────────────────────────────
   Chrome traite chaque fichier ouvert en file:// comme une origine opaque, et
   refuse les polices chargées par @font-face depuis un autre fichier : la créa
   se rend alors dans la police de secours, SANS ERREUR. C'est exactement le
   piège déjà vécu avec sharp. On sert donc le dépôt entier sur 127.0.0.1, et les
   chemins relatifs des créas (`../../../../public/icone-mm.png`,
   `../../../mobile/assets/fonts/…`) se résolvent comme sur disque.

   ─── Pourquoi on pose le viewport ────────────────────────────────────────
   `--window-size` ne fixe PAS le viewport de mise en page (piège écrit en
   la doc de puppeteer). On passe par page.setViewport, au pixel,
   avec deviceScaleFactor 1 : une créa de 1080 × 1920 se rend en 1080 × 1920.

   ─── Pourquoi le temps est piloté ────────────────────────────────────────
   Une capture « en direct » d'une animation dépend de la charge de la machine :
   images sautées, rendu différent d'une fois sur l'autre. Ici, toutes les
   animations sont mises en pause et placées à l'instant voulu par
   `Animation.currentTime`. Le rendu est déterministe : même fichier, même
   vidéo, image pour image. Conséquence : seules les animations CSS et Web
   Animations API existant dès le chargement sont pilotées. Une animation
   déclenchée plus tard par du JavaScript (minuterie, classe ajoutée) ne l'est
   pas — c'est interdit dans une créa. */

import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import puppeteer from "puppeteer-core";

export const RACINE = resolve(fileURLToPath(new URL("../..", import.meta.url)));

/** Les formats. Le nom du fichier (`story.html`…) choisit le format.
 *  `story` sert aux Reels ET aux stories (9:16) ; la zone protégée par défaut est
 *  celle des Reels Instagram/Facebook organiques (`reel`, voir verifier.mjs). */
export const FORMATS = {
  story: { largeur: 1080, hauteur: 1920, ratio: "9:16", zone: "reel" },
  feed: { largeur: 1080, hauteur: 1350, ratio: "4:5", zone: "marges" },
};

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".json": "application/json",
};

/** Sert le dépôt en lecture seule sur 127.0.0.1, port libre. */
export async function demarrerServeur() {
  const serveur = createServer((req, res) => {
    const chemin = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const fichier = resolve(RACINE, "." + chemin);
    // Jamais hors du dépôt, et jamais les fichiers de secrets.
    if (!fichier.startsWith(RACINE + sep) || /\/\.env/.test(fichier)) {
      res.writeHead(403).end();
      return;
    }
    if (!existsSync(fichier) || statSync(fichier).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      "content-type": TYPES[extname(fichier).toLowerCase()] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    res.end(readFileSync(fichier));
  });
  await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
  const { port } = serveur.address();
  return {
    serveur,
    urlDe: (fichier) => `http://127.0.0.1:${port}/${relative(RACINE, resolve(fichier)).split(sep).join("/")}`,
  };
}

export function cheminChrome() {
  const candidats = [
    process.env.MM_CHROME_PATH, // posé dans /etc/mm-agents/env sur le VPS (install.sh)
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/local/bin/chrome-headless-shell",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  const trouve = candidats.find((c) => existsSync(c));
  if (!trouve) throw new Error("Chrome introuvable. Indiquer son chemin dans la variable MM_CHROME_PATH.");
  return trouve;
}

export async function lancerNavigateur() {
  return puppeteer.launch({
    executablePath: cheminChrome(),
    headless: true,
    // Sur le VPS (Linux, utilisateur maxmorrys sans espace de noms) chrome-headless-shell exige
    // --no-sandbox : la page rendue est notre propre HTML, servi en local.
    args: ["--force-color-profile=srgb", "--hide-scrollbars", "--font-render-hinting=none", "--disable-lcd-text",
      ...(process.platform === "linux" ? ["--no-sandbox", "--disable-dev-shm-usage"] : [])],
  });
}

/**
 * Lit le format d'après le nom du fichier : story.html, feed.html, carre.html.
 * Un suffixe numéroté désigne une diapositive de carrousel : feed-1.html,
 * feed-2.html… (même format, un rendu par diapositive).
 */
export function formatDe(fichier) {
  const nom = fichier.split(sep).pop().replace(/\.html$/, "");
  const type = nom.match(/^([a-z]+)(?:-\d+)?$/)?.[1];
  const format = FORMATS[type];
  if (!format) {
    throw new Error(`Format inconnu « ${nom} » : le fichier doit s'appeler ${Object.keys(FORMATS).map((f) => f + ".html").join(", ")} (ou feed-1.html… pour un carrousel).`);
  }
  return { nom, type, ...format };
}

/**
 * Ouvre une créa, prête à être pilotée : viewport exact, polices de la charte
 * chargées (sinon échec), images décodées, animations en pause à 0.
 */
export async function ouvrirCrea(navigateur, urlDe, fichier) {
  const format = formatDe(fichier);
  const page = await navigateur.newPage();
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(String(e)));
  // Chrome demande /favicon.ico de lui-même : ce n'est pas une ressource de la créa.
  const propre = (url) => !url.endsWith("/favicon.ico");
  page.on("requestfailed", (r) => propre(r.url()) && erreurs.push(`ressource introuvable : ${r.url()}`));
  page.on("response", (r) => {
    if (r.status() >= 400 && propre(r.url())) erreurs.push(`ressource ${r.status()} : ${r.url()}`);
  });
  await page.evaluateOnNewDocument(() => {
    window.__RENDU__ = true;
  });
  await page.setViewport({ width: format.largeur, height: format.hauteur, deviceScaleFactor: 1 });
  await page.goto(urlDe(fichier), { waitUntil: "load" });

  const etat = await page.evaluate(async () => {
    // Charger les trois familles même si la page n'en utilise qu'une : on vérifie
    // ainsi que les fichiers existent et se décodent.
    await Promise.all(['900 80px "Fraunces"', '400 40px "Schibsted Grotesk"', '700 36px "JetBrains Mono"'].map((f) => document.fonts.load(f).catch(() => null)));
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => null)));
    const b = document.body;
    return {
      duree: Number(b.dataset.duree),
      affiche: Number(b.dataset.affiche),
      fraunces: document.fonts.check('900 80px "Fraunces"'),
      schibsted: document.fonts.check('400 40px "Schibsted Grotesk"'),
      mono: document.fonts.check('700 36px "JetBrains Mono"'),
      largeur: document.documentElement.scrollWidth,
      hauteur: document.documentElement.scrollHeight,
    };
  });
  if (erreurs.length) throw new Error(`La page a des erreurs :\n  ${erreurs.join("\n  ")}`);
  if (!etat.fraunces || !etat.schibsted || !etat.mono) {
    throw new Error(
      `Police de la charte non chargée (Fraunces : ${etat.fraunces ? "oui" : "NON"}, Schibsted Grotesk : ${etat.schibsted ? "oui" : "NON"}, JetBrains Mono : ${etat.mono ? "oui" : "NON"}). ` +
        "Le rendu partirait dans une police de secours. Vérifier le lien vers socle/marque.css.",
    );
  }
  if (!(etat.duree > 0)) throw new Error('La page doit déclarer sa durée en secondes : <body data-duree="7">.');
  if (!(etat.affiche >= 0 && etat.affiche <= etat.duree)) {
    throw new Error(`data-affiche (${etat.affiche}) doit être compris entre 0 et la durée (${etat.duree}).`);
  }
  await placerAuTemps(page, 0);
  return { page, format, duree: etat.duree, affiche: etat.affiche };
}

/** Place toutes les animations de la page à `secondes`, en pause, puis attend un rendu. */
export async function placerAuTemps(page, secondes) {
  await page.evaluate(async (ms) => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = ms;
    }
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  }, secondes * 1000);
}

export function dateDuJour() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Dakar" }).format(new Date());
}

export function slugDe(fichier) {
  const morceaux = resolve(fichier).split(sep);
  return morceaux[morceaux.length - 2];
}

export function ko(octets) {
  return octets >= 1024 * 1024 ? `${(octets / 1024 / 1024).toFixed(2)} Mo` : `${Math.round(octets / 1024)} Ko`;
}

export { join };
