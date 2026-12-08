/* RENDRE UNE CRÉA — une page HTML animée devient une vidéo publiable (Reel, story).

       node design/studio/rendre.mjs design/studio/creas/<slug>/story.html
       node design/studio/rendre.mjs <fichier> --fps 30 --sans-son
       node design/studio/rendre.mjs <fichier> --fixe          # l'affiche seule (PNG + WebP)
       node design/studio/rendre.mjs --apercu <fichier>        # aperçu en boucle dans Chrome

   Sorties : _bmad-output/growth/videos/<AAAA-MM-JJ>-<slug>/
       <format>.mp4    H.264 High, yuv420p, BT.709, faststart, 30 i/s, piste AAC muette
       <format>.png    l'affiche fixe, à l'instant data-affiche, sans perte
       <format>.webp   la même, légère (< 150 Ko visé)

   ─── Dans l'ordre ────────────────────────────────────────────────────────
   1. Le dépôt est servi en local, Chrome (headless) ouvre la page au viewport exact.
   2. Échec si Fraunces, Schibsted Grotesk ou JetBrains Mono ne sont pas chargées.
   3. `verifier.mjs` passe : un défaut bloquant arrête tout, rien n'est écrit.
   4. Chaque image est posée par `Animation.currentTime` puis capturée : le rendu ne
      dépend pas de la vitesse de la machine (même fichier, même vidéo).
   5. ffmpeg encode, couleurs converties ET étiquetées en BT.709 (sinon les teintes du
      DS dérivent dans les lecteurs qui lisent l'étiquette).

   La piste son : une piste AAC MUETTE par défaut (certaines plateformes traitent mal
   une vidéo sans audio). La musique se pose dans l'appli au moment de publier.

   Rien de ce que produit ce script n'est publié : un Reel part sur un réseau seulement
   après le ✅ de Max sur sa carte Telegram (WF-SOCIAL-07 → WF-SOCIAL-05). */

import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import sharp from "sharp";

import {
  RACINE,
  dateDuJour,
  demarrerServeur,
  join,
  ko,
  lancerNavigateur,
  ouvrirCrea,
  placerAuTemps,
  slugDe,
} from "./outils.mjs";
import { afficherRapport, verifierCrea } from "./verifier.mjs";

const args = process.argv.slice(2);
const option = (nom) => {
  const i = args.indexOf(nom);
  return i >= 0 ? args[i + 1] : undefined;
};
const apercu = args.includes("--apercu");
// --fixe : post image, story fixe ou diapositive de carrousel — l'affiche seule, sans vidéo.
const fixe = args.includes("--fixe");
const fichier = args.find((a, i) => !a.startsWith("--") && !["--fps", "--sortie"].includes(args[i - 1]));
const fps = Number(option("--fps") ?? 30);
const avecSon = !args.includes("--sans-son");
const sansMusique = args.includes("--sans-musique");

if (!fichier) {
  console.error("Usage : node design/studio/rendre.mjs design/studio/creas/<slug>/story.html [--fps 30] [--sans-son] [--apercu] [--fixe] [--sortie <dossier>]");
  process.exit(2);
}

const { serveur, urlDe } = await demarrerServeur();

if (apercu) {
  const url = urlDe(resolve(fichier));
  console.log(`Aperçu : ${url}\n(l'animation joue en boucle ; Ctrl+C pour arrêter le serveur)`);
  try {
    execFileSync("open", ["-a", "Google Chrome", url]);
  } catch {
    /* ouvrir l'adresse à la main */
  }
  await new Promise(() => {});
}

const navigateur = await lancerNavigateur();
let code = 0;
try {
  const crea = await ouvrirCrea(navigateur, urlDe, resolve(fichier));
  const { page, format, duree, affiche } = crea;
  // Musique : <body data-musique="hella-bumps"> (design/studio/musique/, licences dans CREDITS.md).
  const nomMusique = sansMusique ? "" : (await page.evaluate(() => document.body.dataset.musique || "")).trim();
  const musique = nomMusique ? join(RACINE, "design/studio/musique", `${nomMusique}.mp3`) : "";
  if (musique && !existsSync(musique)) throw new Error(`musique introuvable : design/studio/musique/${nomMusique}.mp3`);
  const standard = await page.evaluate(() => document.body.dataset.standard || "");
  if (standard === "v3" && !musique && !sansMusique) throw new Error("standard v3 : musique absente (data-musique) — la poser dans le script, ou --sans-musique explicite");
  // Tempo (musique/<nom>.json) : la piste démarre sur le premier temps et boucle sur un nombre
  // entier de temps, pour que les coupes de scène (calées par scene.mjs) tombent sur la musique.
  const fTempo = musique ? musique.replace(/\.mp3$/, ".json") : "";
  const tempo = fTempo && existsSync(fTempo) ? (() => { const j = JSON.parse(readFileSync(fTempo, "utf8")); return { phase: j.phase || 0, boucle: (j.boucleTemps || 0) * 60 / j.bpm }; })() : null;

  const rapport = await verifierCrea(crea);
  afficherRapport(rapport, fichier);
  if (rapport.erreurs.length) throw new Error("Rendu annulé : corriger les défauts bloquants ci-dessus.");

  const dossier = option("--sortie") ? resolve(option("--sortie")) : join(RACINE, "_bmad-output/growth/videos", `${dateDuJour()}-${slugDe(fichier)}`);
  mkdirSync(dossier, { recursive: true });
  const base = join(dossier, format.nom);
  const client = await page.createCDPSession();
  const capturer = async () =>
    Buffer.from((await client.send("Page.captureScreenshot", { format: "png", fromSurface: true })).data, "base64");

  // L'affiche fixe.
  await placerAuTemps(page, affiche);
  const png = await capturer();
  writeFileSync(`${base}.png`, png);
  let qualite = 88;
  let webp;
  do {
    webp = await sharp(png).webp({ quality: qualite, effort: 6 }).toBuffer();
    qualite -= 8;
  } while (webp.length > 150 * 1024 && qualite >= 48);
  writeFileSync(`${base}.webp`, webp);

  if (fixe) {
    console.log(`\nImage rendue — ${format.largeur} × ${format.hauteur} (${format.ratio})`);
    console.log(`  ${base}.png   ${ko(png.length)} · instant ${affiche} s`);
    console.log(`  ${base}.webp  ${ko(webp.length)}${webp.length > 150 * 1024 ? "  ⚠ au-dessus de 150 Ko" : ""}`);
    throw Object.assign(new Error(""), { fini: true });
  }

  // La vidéo. Avec une musique, DEUX fichiers sortent du même rendu (les images ne sont
  // capturées qu'une fois) : <format>.mp4 avec la musique CC0 (publication automatique) et
  // <format>-sans-musique.mp4 avec une piste muette (Max y pose un son tendance dans l'appli).
  const images = Math.round(duree * fps);
  const encodeur = (sortie, avecMusique) => {
    const p = spawn(
      process.env.FFMPEG || "ffmpeg",
      [
        "-hide_banner", "-loglevel", "error", "-y",
        "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
        ...(avecMusique
          ? ["-stream_loop", "-1", "-i", musique]
          : avecSon ? ["-f", "lavfi", "-t", String(duree), "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"] : []),
        ...(avecMusique
          ? ["-filter_complex", `[1:a]aresample=48000${tempo ? `,atrim=start=${tempo.phase}:end=${(tempo.phase + tempo.boucle).toFixed(3)},asetpts=PTS-STARTPTS,aloop=loop=-1:size=${Math.round(tempo.boucle * 48000)}` : ""},atrim=0:${duree},asetpts=PTS-STARTPTS,volume=0.3,afade=t=in:st=0:d=0.3,afade=t=out:st=${Math.max(0, duree - 1.5)}:d=1.5,aformat=sample_rates=48000:channel_layouts=stereo[a]`, "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "128k"]
          : ["-map", "0:v", ...(avecSon ? ["-map", "1:a", "-c:a", "aac", "-b:a", "64k"] : [])]),
        "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "19", "-tune", "animation",
        "-g", String(fps * 2), "-r", String(fps),
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-movflags", "+faststart", "-shortest",
        sortie,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    return { p, fini: new Promise((ok, ko) => p.on("close", (c) => (c === 0 ? ok() : ko(new Error(`ffmpeg a échoué (code ${c}) pour ${sortie}`))))) };
  };
  const sorties = [encodeur(`${base}.mp4`, Boolean(musique))];
  if (musique) sorties.push(encodeur(`${base}-sans-musique.mp4`, false));
  const debut = Date.now();
  for (let i = 0; i < images; i++) {
    await placerAuTemps(page, i / fps);
    const image = await capturer();
    for (const { p } of sorties) if (!p.stdin.write(image)) await new Promise((ok) => p.stdin.once("drain", ok));
    if (i % fps === 0) process.stdout.write(`\r  rendu ${Math.round((i / images) * 100)} %`);
  }
  for (const { p } of sorties) p.stdin.end();
  await Promise.all(sorties.map((x) => x.fini));
  process.stdout.write("\r  rendu 100 %\n");

  const reel = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${base}.mp4`]).toString(),
  );
  const poids = statSync(`${base}.mp4`).size;
  console.log(`\nCréa rendue en ${Math.round((Date.now() - debut) / 1000)} s — ${format.largeur} × ${format.hauteur} (${format.ratio})`);
  console.log(`  ${base}.mp4   ${ko(poids)} · ${reel.toFixed(2)} s · ${fps} i/s${musique ? ` · musique ${nomMusique} (CC0)` : avecSon ? " · piste muette" : ""}`);
  console.log(`  ${base}.png   ${ko(png.length)} · affiche à ${affiche} s`);
  console.log(`  ${base}.webp  ${ko(webp.length)}${webp.length > 150 * 1024 ? "  ⚠ au-dessus de 150 Ko" : ""}`);
  if (poids > Math.max(4, duree * 0.25) * 1024 * 1024) console.log(`  ⚠ vidéo au-dessus de ${Math.max(4, duree * 0.25).toFixed(1)} Mo (0,25 Mo par seconde) : lourde pour un forfait de données, simplifier les aplats animés.`);
  console.log(`MP4=${base}.mp4`);
  if (musique) console.log(`MP4_SANS_MUSIQUE=${base}-sans-musique.mp4`);
} catch (e) {
  if (!e.fini) {
    console.error(`\n✗ ${e.message}`);
    code = 1;
  }
} finally {
  await navigateur.close();
  serveur.close();
}
process.exit(code);
