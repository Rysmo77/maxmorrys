# Titres, miniatures, description

- 3 titres < 60 caractères : un bénéfice concret, le mot-clé recherché au début, aucune promesse intenable ni majuscules criardes.
- 3 miniatures 1280 × 720 dans l'**identité retenue par Max le 15/12/2026** (hors charte réseaux, voir `docs/growth-kb/15-youtube.md` § Identité visuelle) : `node design/studio/packaging-v2/generer.mjs youtube <B|C|D> <contenu.json>`. 3 ou 4 mots, le visage de Max (détourages privés `design/studio/visage/detoure/`, jamais versionnés), aucun logo tiers. Le générateur bloque tout texte illisible à 160 px, tout chevauchement de textes et toute sortie du cadre ; regarder quand même chaque rendu (un texte sur le visage n'est pas détecté).
- **Rotation des concepts** (obligatoire) :
  - **B, portrait couleur + pastille façon notification** → tutoriels et outils : « j'ai testé », outil de la semaine, pas-à-pas ;
  - **C, éditorial serif + écriture manuscrite** → décryptages, tendances, « Ils performent » ;
  - **D, mot ou nombre géant derrière le portrait N&B** → grandes promesses et listes chiffrées (« 7 tendances », « 2027 »).
  Jamais trois capsules de suite dans le même concept. Le concept A (N&B + ellipse) est abandonné.
- Bannière de chaîne : `node design/studio/packaging-v2/generer.mjs banniere <B|C> <contenu.json>` (2560 × 1440, textes dans la zone sûre 1546 × 423 vérifiée). Aucune promesse de cadence sur la bannière.
- Exemples de contenu JSON : `design/studio/packaging-v2/exemples/`.
- YouTube permet de tester jusqu'à 3 titres et 3 miniatures (A/B) : en profiter à chaque capsule.
- Description : modèle dans `15-youtube.md` § Description type.
