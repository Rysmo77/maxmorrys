# Studio vidéo Max-Morrys — mode d'emploi

Le studio fabrique des **Reels et stories animés** (motion design) sans rien filmer : un
script JSON devient une page HTML animée en CSS, puis une vidéo MP4 publiable et une
affiche fixe. Tout part du **design system produit** (`src/design-system`) : couleurs,
polices (Fraunces, Schibsted Grotesk, JetBrains Mono), rayons, courbes. Le rendu reprend
celui des stories déjà validées par Max (render-card, kit « ds »).

> **Rien de ce qui sort du studio n'est publié sans le ✅ de Max** sur la carte Telegram du
> post (WF-SOCIAL-07). Le studio produit des fichiers dans `_bmad-output/growth/videos/`.

## Ce qu'il y a ici

```
design/studio/
├── scene.mjs              JSON → créa HTML animée (ce que les agents utilisent)
├── rendre.mjs             vérifie, puis rend MP4 + PNG + WebP
├── verifier.mjs           les règles de la charte qu'une machine peut tenir
├── outils.mjs             serveur local, Chrome headless, pilotage du temps
├── socle/marque.css       jetons du DS, polices, composants, primitives de mouvement
├── socle/apercu.js        lecture en boucle dans le navigateur (aucun effet au rendu)
├── images.mjs             photos 9:16 Workers AI (FLUX.2), cache par prompt dans medias/
├── deposer.mjs            MP4 → media.maxmorrys.me/social-videos/ (URL pour Visuels_URLs)
├── medias/                photos générées (+ .json : prompt, URL R2, date)
├── musique/               pistes CC0 vérifiées + CREDITS.md
├── gabarits/              story.html · feed.html — pour une créa faite à la main
├── scripts/<slug>.json    les scripts des Reels
├── creas/<slug>/          les créas générées (story.html, feed.html)
└── controle/story.html    viole la charte exprès : le vérificateur DOIT échouer
```

| Format | Taille | Usage | Zone protégée |
|---|---|---|---|
| `story` | 1080 × 1920 (9:16) | Reels Instagram et Facebook, stories | `reel` (défaut), `vertical`, `statut` |
| `feed` | 1080 × 1350 (4:5) | fil Facebook et Instagram | `marges` (54 px) |

## ⭐ Le standard v3 (validé par Max le 29/11/2026)

Tout Reel atteint le niveau de la v3 de « Ton argent ». `scene.mjs` refuse un script en
dessous (ouverture photo plein cadre, aucun fond plat, une mini-scène d'interface ou une
illustration, respiration photo au-delà de 18 s, fermeture `cta` sur photo, musique, 3 types
de plans, mots-clés surlignés) :

```sh
node design/studio/scene.mjs design/studio/scripts/<slug>.json --valider   # vérifie le script, ne génère rien
```

Le rendu sort **deux vidéos** : `story.mp4` (musique CC0, publication automatique) et
`story-sans-musique.mp4` (pour un son tendance posé par Max dans l'appli). Dépôt des deux :
`node design/studio/deposer.mjs story.mp4 story-sans-musique.mp4` → `URL=…`, `URL_SANS_MUSIQUE=…`.
Écrans de téléphone, recettes par axe, exemples : `video-motion.md` (skill Kader) et
`scripts/recette-*.json`. Vue d'ensemble : `docs/growth-kb/13-studio-video.md`.
Tempo d'une nouvelle piste : `python3 design/studio/tempo.py musique/<piste>.mp3 --titre … --auteur … --licence CC0`.

## Faire un Reel, en trois gestes

1. **Écrire le script** `design/studio/scripts/<slug>.json` (mode d'emploi détaillé et
   exemples : `.claude/skills/mm-agent-kader/references/video-motion.md`) :

   ```json
   {
     "slug": "ecris-ton-prix", "format": "story", "territoire": "forme",
     "sourcil": "Astuce · Exemple fictif",
     "sources": ["post NocoDB 185, validé par Max"],
     "scenes": [
       { "type": "titre", "titre": "Écris ton [prix]", "corps": "…", "duree": 3 },
       { "type": "erreur", "erreur": "« Prix en inbox »", "correction": "« 12 000 F, livraison à Dakar comprise »", "duree": 5, "affiche": true },
       { "type": "cta", "titre": "Essaie sur ton prochain post", "bouton": "Enregistre ce Reel", "duree": 3.5 }
     ]
   }
   ```

   Types : `titre`, `etapes`, `chiffre` (source obligatoire), `mythe_realite`, `erreur`,
   `comparatif`, `quiz`, `citation`, `cta` (un seul), et depuis le 29/11 (« Reel maker ») :
   `photo` (photo plein cadre en Ken Burns + volet), `mots` (typographie cinétique),
   `illustration` (glyphe du DS qui se dessine), `telephone` (téléphone générique : appel barré,
   conversation, notification, bouton pressé), `compteur` (nombre qui défile, source
   obligatoire), `barre` (barres qui montent), `bokeh` (halos des teintes du DS). Un mot entre
   `[crochets]` prend la teinte du territoire. Durée totale : 7 à 25 s selon la série.

   **Photos** : `"photo": { "scene": "…", "lieu": "…" }` → `images.mjs` les génère par Workers
   AI (FLUX.2) en 9:16, personnes fictives, aucun texte ni logo, et les met en cache par prompt
   dans `medias/`. **Musique** : `"musique": "hella-bumps"` (CC0, `musique/CREDITS.md`), mixée
   bas avec fondus ; `--sans-musique` au rendu.

2. **Générer et rendre** :

   ```sh
   node design/studio/scene.mjs design/studio/scripts/<slug>.json --rendre
   ```

   Le vérificateur passe d'abord : un défaut bloquant arrête tout. Un Reel de 16 s se rend
   en 1 min 40 environ sur le Mac.

3. **Regarder** : extraire des images (`ffmpeg -ss 7 -i story.mp4 -frames:v 1 f.png`),
   corriger le JSON, regénérer. Puis l'envoyer à Max :
   `node scripts/growth/tg-envoi.mjs --video <mp4> --legende "…"`.

Aperçu en boucle dans Chrome : `node design/studio/rendre.mjs --apercu design/studio/creas/<slug>/story.html`.
Image fixe seule : `--fixe`. Dossier de sortie imposé : `--sortie <dossier>`.

## Le test de compréhension (obligatoire, retour de Max du 29/11/2026)
Max : « je ne comprends pas le texte, j'ai peur que les visiteurs ne comprennent pas ». Une vidéo
peut être belle, conforme et incompréhensible. Entre le script et le rendu, **Béatrice** (à défaut
Mariam) lit **seulement le texte affiché**, dans l'ordre :

    node design/studio/scene.mjs design/studio/scripts/<slug>.json --texte

et répond par écrit, comme si elle tombait dessus en faisant défiler :
1. **Quel est le problème ?** (vécu, concret, posé dans les 3 premières secondes)
2. **Que dois-je faire, concrètement ?** (le geste, pas le thème)
3. **Qu'est-ce que j'y gagne ?**
4. **Pour qui c'est ?** — et quel savoir préalable cela demande (réponse attendue : aucun).
Une réponse manquante, ou qui demande un savoir préalable → le script repart chez Kader. Les
réponses vont dans `"comprehension": { probleme, geste, gain, pour_qui, savoir_prealable }` du script
et dans le `Brief` du post.

**Structure narrative par défaut** : problème vécu → conséquence → solution en gestes → bénéfice → CTA.
Chaque scène porte un `"role"` : `probleme`, `question`, `consequence`, `solution`, `benefice`, `cta`.

Règles tenues par `scene.mjs` (code 4) : problème ou question dès la 1re scène ; une `solution` ; pas de
date abrégée (« 25 déc. », « le 25 ») ; jargon (fiche Google, SEO, ciblage, PI-SPI…) expliqué à l'écran à
sa première apparition (`"explique": true`) ; le geste montré dans un téléphone `"grand": true` (texte
d'interface ≥ 40 px, contrôlé par `verifier.mjs`).

## La grille (29/11/2026)

1080 × 1920, marges 96 px, zone sûre 240 / 400 px, base 8 px ; display 128 px, titre 84 px,
corps 40 px, étiquette mono 30 px ; un point focal par scène (titre au tiers haut, support au
tiers bas, ou bloc centré) ; habillage en ouverture et en fermeture seulement ; progression
fixe pour les séries `reflexe` ; volet à chaque changement de scène. Le vérificateur refuse un
contenu tassé dans la moitié haute. Détail et recettes : `video-motion.md` (skill Kader).

## Sorties

`_bmad-output/growth/videos/<AAAA-MM-JJ>-<slug>/` : `story.mp4` (H.264 High, yuv420p,
BT.709, faststart, 30 i/s, piste AAC muette), `story.png` (affiche), `story.webp`
(< 150 Ko). Au-delà de 4 Mo, simplifier : la data coûte cher à nos lecteurs.

## Contrôler le vérificateur

```sh
node design/studio/verifier.mjs design/studio/controle/story.html
```

Il **doit** échouer (15 défauts bloquants au 29/11/2026, dont « créa hors standard »). S'il passe, le vérificateur
est cassé : ne rien rendre avant de l'avoir réparé.

## Les règles tenues par la machine

Bloquant : emoji, point d'exclamation, Fraunces en capitales, lexique de la charte
(remboursement, garantie, « 14 jours », « sans risque », My Onoma, offres fantômes,
prélèvement automatique, routes mortes, preuve sociale chiffrée), urgence artificielle,
police hors charte, texte < 36 px, contraste insuffisant, chevauchements, texte sous
l'interface du Reel (haut 220 px, bas 420 px, colonne des boutons à droite).
Avertissement : vouvoiement (sauf `"registre": "vous"`), pourcentage sans `.source`,
jargon commerçant, Reel hors 7-20 s.

Ce que la machine ne voit pas : la justesse des faits (sources dans le JSON), l'absence
de client identifiable, le registre selon la piste — relecture de Béatrice et de Salimata.

## Prérequis

Node ≥ 20, `puppeteer-core` (devDependency du dépôt), Google Chrome (ou `CHROME=<chemin>`),
`ffmpeg` et `ffprobe` (ou `FFMPEG=<chemin>`), `sharp`. Polices : `mobile/assets/fonts/`
(OFL), chargées en local, jamais d'un CDN.

Moteur repris du studio créa d'un autre projet de Max ; socle, lexique, zones et
générateur propres à Max-Morrys.
