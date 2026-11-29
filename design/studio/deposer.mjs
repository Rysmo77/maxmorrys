#!/usr/bin/env node
/* DÉPOSER UN REEL — envoie un MP4 du studio sur media.maxmorrys.me et affiche son URL publique.

       node design/studio/deposer.mjs _bmad-output/growth/videos/<date>-<slug>/story.mp4

   Route : POST https://media-api.maxmorrys.me/internal/upload (Worker media, MP4 ≤ 40 Mo,
   rangé sous social-videos/, clé imposée par le Worker : rien n'est écrasé).
   La clé partagée n'est jamais affichée ni passée en argument :
     · sur le VPS (agents autonomes) : MEDIA_INTERNAL_KEY dans l'environnement
       (/etc/mm-agents/env, posé par ops/agents-autonomes/install.sh) ;
     · sur le Mac : le fichier part par SSH et c'est le VPS qui lit sa clé dans
       /etc/render-card/env.
   Sortie : la dernière ligne est `URL=<https://media.maxmorrys.me/social-videos/…mp4>`.
   L'URL va dans Visuels_URLs du post (Format_Post = reel). Ce dépôt ne publie rien. */

import { readFileSync, statSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const fichier = process.argv[2];
const die = (m) => { console.error(`✖ ${m}`); process.exit(1); };
if (!fichier || !existsSync(fichier)) die("usage : node design/studio/deposer.mjs <fichier.mp4>");
if (!/\.mp4$/i.test(fichier)) die("seul un MP4 se dépose ici");
const taille = statSync(fichier).size;
if (taille > 40 * 1024 * 1024) die(`fichier de ${Math.round(taille / 1048576)} Mo : 40 Mo au plus`);
const API = (process.env.MEDIA_API_URL || "https://media-api.maxmorrys.me").replace(/\/$/, "") + "/internal/upload";

let reponse;
if (process.env.MEDIA_INTERNAL_KEY) {
  const r = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "video/mp4", "Content-Length": String(taille), "X-Internal-Key": process.env.MEDIA_INTERNAL_KEY },
    body: readFileSync(fichier),
  });
  reponse = await r.text();
} else {
  const cmd = 'K=$(grep ^MEDIA_INTERNAL_KEY= /etc/render-card/env | cut -d= -f2-); ' +
    `curl -sS -m 300 -X POST ${API} -H "Content-Type: video/mp4" -H "X-Internal-Key: $K" --data-binary @-`;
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
console.log(`URL=${j.url}`);
