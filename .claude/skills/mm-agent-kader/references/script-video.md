# Reel animé (motion design), 7 à 20 s — rien à filmer

**Réussite :** un Reel qui apprend une chose concrète dès les 2 premières secondes, entièrement
produit par le studio vidéo (`design/studio/`) aux couleurs du site, sans que Max ait à tourner,
monter ou poser sa voix.

> ⛔ **Aucun Reel FILMÉ** : Max n'a pas le temps de tourner (décision du 04/11/2026). Le studio
> (29/11/2026) lève l'objection : la vidéo est une page animée filmée image par image. Un script
> qui demande un tournage, une caméra ou Max face caméra est refusé par `qa-lot.mjs`.

## La chaîne, de l'idée au post
1. **Le script JSON** dans `design/studio/scripts/<slug>.json` — mode d'emploi complet, types de
   scène et exemples : `video-motion.md` (même dossier).
2. **Le rendu** : `node design/studio/scene.mjs design/studio/scripts/<slug>.json --rendre`.
   Le vérificateur passe d'abord (emoji, point d'exclamation, lexique de la charte, contraste,
   taille de texte, chevauchements, zone de l'interface du Reel) : un défaut bloquant = corriger
   le JSON et relancer. Sortie : `_bmad-output/growth/videos/<date>-<slug>/story.mp4` (+ affiche).
3. **Le regard** : extraire 3 images clés (`ffmpeg -ss <s> -i story.mp4 -frames:v 1 f.png`) et les
   lire. Le texte tient-il dans la zone ? Chaque scène se lit-elle en entier ? Sinon, raccourcir.
0. **Le standard v3** (validé par Max le 29/11/2026) : `node design/studio/scene.mjs <script.json> --valider` refuse un script en dessous ; recette de l'axe dans `video-motion.md` § « Par série ».
4. **Le dépôt des fichiers** : le rendu sort `story.mp4` (musique CC0) et `story-sans-musique.mp4` ; `node design/studio/deposer.mjs <story.mp4> <story-sans-musique.mp4>` → `URL=…` et `URL_SANS_MUSIQUE=…`.
5. **Le post** (NocoDB `Contenus`, via `nocodb.mjs create contenus`) :
   - `Format_Post = reel`, `Reseau = ig` (le même Reel peut avoir une ligne `fb`), un créneau du soir ;
   - **`Status = prêt_à_valider`** (la vidéo est le visuel complet ; WF-SOCIAL-04 ne rend jamais une
     carte par-dessus un MP4) ;
   - `Visuels_URLs = ["<URL du MP4 avec musique>"]`, `Video_Sans_Musique = <URL sans musique>` ;
   - `Son_Tendance` (facultatif) : un son tendance adapté au sujet, trouvé par recherche web datée, avec « à vérifier dans l'appli : disponibilité pour un compte pro » — Max peut alors publier lui-même (bouton 🎵 de sa carte) ;
   - `Brief` = le chemin du script (`design/studio/scripts/<slug>.json`) et ses sources ;
   - `Texte` = la légende (`10-community-management.md` : accroche, 1 à 3 emojis, un seul appel à
     l'action), `Hashtags` selon le réseau ; `Slides_JSON` et `Gabarit` vides.
   Max reçoit la vidéo puis la carte sur Telegram (WF-SOCIAL-07) et valide ; WF-SOCIAL-05 publie un
   Reel Instagram et une vidéo Facebook.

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

## Formes qui marchent (et leurs scènes)
| Forme | Scènes | Fin |
|---|---|---|
| **Le réglage en 3 gestes** | `titre` → `etapes` → `cta` | « Enregistre ce Reel » |
| **L'erreur en 2 temps** | `titre` → `erreur` (affiche) → `cta` | « Envoie-le à un ami commerçant » |
| **Mythe ou réalité** | `titre` → `mythe_realite` → `cta` | « Dis-moi en commentaire » |
| **Le chiffre décrypté** | `chiffre` (source !) → `etapes` « ce que ça change » → `cta` | « Enregistre pour plus tard » |
| **Le duel** | `titre` → `comparatif` → `cta` | « Toi, c'est A ou B ? » |
| **Le quiz** | `quiz` (réponse révélée à mi-scène) → `cta` | « Tu avais trouvé ? » |

## Règles
- 1 Reel animé par semaine au plus pour commencer (`qa-lot.mjs` le compte).
- Les faits viennent d'une source datée (citée dans `sources` et dans `Brief`) ; un prix se lit dans
  le code ; aucune preuve sociale chiffrée ; aucun client identifiable.
- La musique se choisit dans l'appli au moment de publier ; le MP4 porte une piste muette.
