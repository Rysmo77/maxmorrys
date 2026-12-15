#!/usr/bin/env node
/* IMAGES DU STUDIO — photos 9:16 générées par Workers AI (FLUX.2 [dev]), mises en cache par prompt.

       node design/studio/images.mjs "<scène en anglais>" [--lieu "<lieu à Dakar>"]   → chemin du fichier

   Route : POST https://media-api.maxmorrys.me/internal/generate-image (Worker media, même chemin
   que scripts/growth/couverture.mjs). Le Worker IMPOSE le suffixe « No text, no letters, no logos,
   no signs, no watermark » et borne les dimensions (multiples de 16, 1 536 px au plus) : 864 × 1536.
   La clé n'est jamais affichée : MEDIA_INTERNAL_KEY sur le VPS (/etc/mm-agents/env) ; sur le Mac,
   l'appel passe par SSH et le VPS lit sa clé dans /etc/render-card/env.

   Cache : design/studio/medias/<empreinte du prompt>.<ext> (+ .json avec le prompt et l'URL R2).
   Même prompt = même fichier, jamais regénéré : le rendu reste reproductible et ne coûte rien
   la deuxième fois. Pour une autre image, changer la scène.

   Charte (00-essentiel § 5, 07-editorial-seo § Couverture) : personnes FICTIVES d'Afrique de
   l'Ouest, jamais présentées comme un client, un élève ou Max ; aucune enseigne, aucun logo
   d'opérateur (Wave, Orange…), aucun texte ; écrans abstraits. */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = fileURLToPath(new URL(".", import.meta.url));
export const MEDIAS = join(ICI, "medias");
const API = (process.env.MEDIA_API_URL || "https://media-api.maxmorrys.me").replace(/\/$/, "") + "/internal/generate-image";

/** Prompt anglais, déterministe, d'une photo verticale de Reel. */
export function promptReel(scene, lieu = "Dakar, Senegal", { plein = false } = {}) {
  return [
    "Realistic vertical photograph for a short educational social media video.",
    `Scene: ${String(scene).trim().replace(/\.$/, "")}.`,
    `Location: ${String(lieu).trim().replace(/\.$/, "")}, in Dakar, Senegal.`,
    "Any person is fictional, West African, natural and calm, not looking at the camera.",
    // plein : la photo remplit le cadre de bord à bord (ouverture plein cadre réel) ; sinon on
    // garde un tiers haut dégagé pour le texte.
    plein
      ? "Soft natural daylight, warm tones, shallow depth of field, 35mm lens; the scene fills the whole frame edge to edge, rich detail from top to bottom, no blank sky or empty wall."
      : "Soft natural daylight, warm tones, shallow depth of field, 35mm lens, uncluttered composition, generous empty space in the upper third.",
    "Phones and screens show only abstract shapes. No brand, no shop sign, no mobile money logo.",
  ].join(" ");
}

const empreinte = (p) => createHash("sha256").update(p).digest("hex").slice(0, 16);

function appeler(corps) {
  if (process.env.MEDIA_INTERNAL_KEY) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json", "X-Internal-Key": process.env.MEDIA_INTERNAL_KEY }, body: corps })
      .then((r) => r.text());
  }
  const cmd = 'K=$(grep ^MEDIA_INTERNAL_KEY= /etc/render-card/env | cut -d= -f2-); ' +
    `curl -sS -m 170 -X POST ${API} -H "Content-Type: application/json" -H "X-Internal-Key: $K" --data-binary @-`;
  return execFileSync("ssh", ["-i", join(process.env.HOME || "", ".ssh", "maxmorrys_vps"), "-o", "ConnectTimeout=15", "root@158.220.124.185", cmd],
    { input: corps, encoding: "utf8", maxBuffer: 1 << 20 });
}

/** Renvoie le chemin local de la photo (générée une seule fois par prompt). */
export async function imageDe(prompt, { largeur = 864, hauteur = 1536 } = {}) {
  mkdirSync(MEDIAS, { recursive: true });
  const id = empreinte(`${prompt}|${largeur}x${hauteur}`);
  const deja = readdirSync(MEDIAS).find((f) => f.startsWith(id + ".") && !f.endsWith(".json"));
  if (deja) return join(MEDIAS, deja);
  let j;
  for (let essai = 1; ; essai++) {
    try {
      j = JSON.parse(await appeler(JSON.stringify({ prompt, width: largeur, height: hauteur })));
      if (!j.url) throw new Error(j.error || "sans URL");
      break;
    } catch (e) {
      // Port 22 intermittent depuis la box, ou limite de débit du Worker (10/min) : on réessaie.
      if (essai >= 4) throw new Error(`génération impossible : ${String(e.message).split("\n")[0]}`);
      await new Promise((ok) => setTimeout(ok, 10000));
    }
  }
  const ext = (j.url.match(/\.(jpe?g|png|webp)$/i)?.[1] || "jpg").toLowerCase().replace("jpeg", "jpg");
  const octets = Buffer.from(await (await fetch(j.url)).arrayBuffer());
  const fichier = join(MEDIAS, `${id}.${ext}`);
  writeFileSync(fichier, octets);
  writeFileSync(join(MEDIAS, `${id}.json`), JSON.stringify({ prompt, largeur, hauteur, url: j.url, genere: new Date().toISOString(), modele: "Workers AI FLUX.2 [dev]" }, null, 2) + "\n");
  return fichier;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2);
  const i = a.indexOf("--lieu");
  const lieu = i >= 0 ? a.splice(i, 2)[1] : undefined;
  if (!a[0]) { console.error('usage : node design/studio/images.mjs "<scène en anglais>" [--lieu "<lieu>"]'); process.exit(2); }
  console.log(await imageDe(promptReel(a[0], lieu)));
}
export { readFileSync };
