# 13 — Le studio vidéo : le standard v3 des Reels (validé par Max le 29/11/2026)

> Une page. Détail technique : `design/studio/README.md` ; écriture des scripts et recettes :
> `.claude/skills/mm-agent-kader/references/video-motion.md`.

## Ce que c'est
Les Reels de Max-Morrys sont **animés, jamais filmés** : un script JSON devient une vidéo en
motion design aux couleurs du design system produit (Fraunces, Schibsted, teinte = territoire).
Rien à tourner pour Max. Référence validée : « Ton argent — 5 réflexes » (v3, 28 s).

## Le standard v3 (refusé en dessous par `scene.mjs`)
Ouverture photo plein cadre · aucun fond plat · au moins une mini-scène de téléphone ou une
illustration qui se dessine · respiration photo au-delà de 18 s · fermeture `cta` sur photo ·
musique CC0 · au moins 3 types de plans · mots-clés surlignés. Grille fixe (marges 96 px, zone
sûre 240 / 400 px), 3 tailles de texte par scène, 1,8 s de lecture par ligne, aucun emoji, pas
de point d'exclamation, rien sous l'interface Instagram. Le vérificateur bloque le reste
(lexique de la charte, contraste, chevauchements, composition).

## Les recettes par axe
| Série | Durée | Territoire | Écran clé | Musique |
|---|---|---|---|---|
| Astuce | 15-18 s | forme (digitalise si commerçants) | `reponses`, `fiche`, `avis`, `post` | funky-house |
| Décryptage | 20-25 s | informe | `historique`, `pub` | hella-bumps |
| Ton argent | 25-28 s | informe | `boutique`, `lien`, `appel`, `pin`, `historique` | hella-bumps |
| Mythe ou réalité | 12-14 s | forme | `pub`, `fiche` | a-chill-fever |
| Erreur | 13-18 s | forme | `catalogue`, `avis`, `lien` | funky-house |
| Scène de quartier | 20-25 s | digitalise | `etiquettes`, `catalogue` | feel-good-island |
| Le mot du digital | 10-13 s | forme | `fiche`, `ia` | a-chill-fever |
| Coulisses | 15-18 s | forme | `ia`, `post` (jamais le visage de Max sans photo fournie) | lofi-chill |
| Offre (1 / semaine) | 15-18 s | Club, Rysmo : transforme ; commerces : digitalise | `ia`, `catalogue`, `fiche` (apprend d'abord ; prix lus dans le code) | a-chill-fever / funky-house |
Un script exemple par recette : `design/studio/scripts/recette-*.json`.

## La chaîne, de bout en bout
1. **Fatou** propose l'idée (déclinaison `reel`), **Max** la retient sur sa carte.
2. **Kader** (lot social du mercredi) écrit le JSON selon la recette de l'axe, vérifie
   (`--valider`), rend (`--rendre` : vidéo AVEC musique + vidéo SANS musique), regarde des images
   clés, dépose les deux (`deposer.mjs`), et propose, si c'est pertinent, **un son tendance**
   trouvé par recherche web datée (« à vérifier dans l'appli : disponibilité pour un compte pro »).
3. La ligne `Format_Post = reel` part en `prêt_à_valider` : `Visuels_URLs` (avec musique),
   `Video_Sans_Musique`, `Son_Tendance`. `qa-lot` bloque un Reel hors standard.
4. **Telegram** : la vidéo, puis la carte. Boutons : ✅ (publication automatique avec la musique
   CC0 par WF-SOCIAL-05), ❌, et, si un son tendance est proposé, **🎵 Je publie moi-même**.

## Ce que fait Max
- ✅ : rien d'autre, le Reel part à sa date avec la musique libre de droits.
- 🎵 : il reçoit la vidéo SANS musique, le nom du son, la légende et les hashtags à copier ;
  il publie dans l'appli Instagram avec le son tendance (seule l'appli y donne accès : licence
  intégrée, ni téléchargeable ni utilisable par l'API), puis appuie sur **« C'est publié »**.
  Sans ce clic, rappel au bout de 48 h (WF-HEALTH).
- ❌ : il choisit un motif en un clic ; Kader en tient compte la semaine suivante.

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

