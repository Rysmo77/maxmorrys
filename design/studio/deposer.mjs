#!/usr/bin/env node
/* DÉPOSER UN REEL OU DES IMAGES — envoie des fichiers du studio sur media.maxmorrys.me et
   affiche leur URL publique.

       node design/studio/deposer.mjs <dossier>/story.mp4 [<dossier>/story-sans-musique.mp4]
       node design/studio/deposer.mjs <slide-1>.jpg <slide-2>.jpg …     (carrousel, dans l'ordre)

   Images (15/12/2026) : JPEG, PNG ou WebP, rangées sous social-cards/ ; une ligne `URL=` par
   fichier, dans l'ordre reçu. ⚠️ Instagram ne publie que du JPEG : déposer des .jpg pour un post.

   Route : POST https://media-api.maxmorrys.me/internal/upload (Worker media, MP4 ≤ 40 Mo,
   rangé sous social-videos/, clé imposée par le Worker : rien n'est écrasé).
   La clé partagée n'est jamais affichée ni passée en argument :
     · sur le VPS (agents autonomes) : MEDIA_INTERNAL_KEY dans l'environnement
       (/etc/mm-agents/env, posé par ops/agents-autonomes/install.sh) ;
     · sur le Mac : le fichier part par SSH et c'est le VPS qui lit sa clé dans
       /etc/render-card/env.
   Sortie : `URL=<…mp4>` (version avec musique → Visuels_URLs du post, Format_Post = reel) et,
   si on lui passe aussi la version sans musique, `URL_SANS_MUSIQUE=<…mp4>` (→ champ
   Video_Sans_Musique, pour la publication manuelle avec un son tendance). Ce dépôt ne publie rien. */

import { readFileSync, statSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const fichiers = process.argv.slice(2);
const die = (m) => { console.error(`✖ ${m}`); process.exit(1); };
if (!fichiers.length) die("usage : node design/studio/deposer.mjs <fichier.mp4> [<fichier-sans-musique.mp4>]");
const API = (process.env.MEDIA_API_URL || "https://media-api.maxmorrys.me").replace(/\/$/, "") + "/internal/upload";
for (const fichier of fichiers) {
  if (!existsSync(fichier)) die(`introuvable : ${fichier}`);
  const type = typeDe(fichier);
  if (!type) die(`type non pris en charge (MP4, JPEG, PNG ou WebP) : ${fichier}`);
  const taille = statSync(fichier).size;
  const max = type === "video/mp4" ? 40 : 10;
  if (taille > max * 1024 * 1024) die(`fichier de ${Math.round(taille / 1048576)} Mo : ${max} Mo au plus`);
  const url = await deposer(fichier, taille, type);
  console.log(`${/sans-musique/.test(fichier) ? "URL_SANS_MUSIQUE" : "URL"}=${url}`);
}

function typeDe(f) {
  if (/\.mp4$/i.test(f)) return "video/mp4";
  if (/\.jpe?g$/i.test(f)) return "image/jpeg";
  if (/\.png$/i.test(f)) return "image/png";
  if (/\.webp$/i.test(f)) return "image/webp";
  return null;
}

async function deposer(fichier, taille, type) {
let reponse;
if (process.env.MEDIA_INTERNAL_KEY) {
  const r = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": type, "Content-Length": String(taille), "X-Internal-Key": process.env.MEDIA_INTERNAL_KEY },
    body: readFileSync(fichier),
  });
  reponse = await r.text();
} else {
  const cmd = 'K=$(grep ^MEDIA_INTERNAL_KEY= /etc/render-card/env | cut -d= -f2-); ' +
    `curl -sS -m 300 -X POST ${API} -H "Content-Type: ${type}" -H "X-Internal-Key: $K" --data-binary @-`;
  let essais = 0;
  for (;;) {
    try {
      reponse = execFileSync("ssh", ["-i", join(process.env.HOME || "", ".ssh", "maxmorrys_vps"), "-o", "ConnectTimeout=15", "root@158.220.124.185", cmd],
        { input: readFileSync(fichier), encoding: "utf8", maxBuffer: 1 << 20 });
      break;
    } catch (e) {
      // Le port 22 depuis la box est intermittent : quelques essais espacés.
      if (++essais >= 4) die(`envoi impossible : ${String(e.stderr || e.message).split("\n")[0]}`);
      await new Promise((ok) => setTimeout(ok, 8000));
    }
  }
}
let j;
try { j = JSON.parse(reponse); } catch { die(`réponse illisible : ${String(reponse).slice(0, 200)}`); }
if (!j.url) die(`dépôt refusé : ${j.error || "sans URL"}`);
return j.url;
}
