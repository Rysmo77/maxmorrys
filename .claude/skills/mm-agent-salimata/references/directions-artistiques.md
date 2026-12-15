# Directions artistiques — A Éditorial et D Carnet ACTIVES (choix de Max, carte 119, 15/12/2026)

> ✅ Max a retenu **A Éditorial « le Journal »** et **D Carnet « l'Atelier »**. ⛔ **B Interface et C
> Affiche sont écartées par Max le 15/12** : leurs fichiers restent dans le dépôt, hors rotation.
> Champ NocoDB `Direction` (Contenus) : `editorial` | `carnet`, obligatoire sur les posts et carrousels.

Quatre manières de mettre en page, UNE charte : couleurs du DS produit = territoires
(bleu forme, orange informe, violet transforme, teal digitalise), Fraunces / Schibsted Grotesk /
JetBrains Mono, aucun emoji dans le visuel, texte ≥ 36 px sur 1080, lisible au pouce. Le
vérificateur du studio (`design/studio/verifier.mjs`) s'applique à toutes.

Gabarits réutilisables : `design/studio/directions/<nom>/{post,carrousel,story,reel}/` +
`direction.css`. Générateur et exemples : `node design/studio/directions/planche.mjs --rendre`.
Planches : `_bmad-output/growth/directions/` (planche-comparative, planche-<nom>).

| | Direction | Intention | Pour (rubriques / univers) | Règles clés | Interdit |
|---|---|---|---|---|---|
| A | **Éditorial — le Journal** | la page de magazine | Ils performent, Business Afrique, Tendance marketing, Décryptages, portraits | papier blanc, filet encre 6 px sous le folio mono, grand titre Fraunces 900, photo cadrée 3 px + légende mono, listes numérotées Fraunces dans la teinte, un seul mot accentué | fond coloré plein, cartes arrondies, plus d'une photo |
| ~~B~~ | ~~**Interface — le Bureau**~~ ⛔ écartée par Max le 15/12 | l'outil à l'écran | L'outil de la semaine, Prompt du jour, Ça vient de sortir (IA), tutoriels | fond nuit + lueurs du territoire, cartes en verre (bento 2×2), fenêtre d'application générique (3 points + titre mono), bulles de conversation, accent `--teinte-nuit` | logo ou capture réelle d'un outil (ChatGPT, Claude…), interface qui imite une marque |
| ~~C~~ | ~~**Affiche — le Manifeste**~~ ⛔ écartée par Max le 15/12 | un message, en grand | Tendance marketing, Mythe ou réalité, chiffre fort, citations, couvertures de Reels | aplat plein de la teinte, mots géants Fraunces 900 (130-230 px), arc de marque, 3 éléments au plus ; texte blanc sur bleu/violet, encre sur orange/teal | photo, plus de 12 mots de titre, deux teintes de territoire |
| D | **Carnet — l'Atelier** | la main qui explique | Astuces, Erreur, Coulisses, Carrière, Prompt du jour | papier quadrillé, photo en polaroid scotchée (légère rotation), flèche dessinée, surligneur de la teinte, liseré à motif (losanges/cercles, inspiré des tissus d'Afrique de l'Ouest) | police manuscrite (hors charte), plus de 2 annotations, photo d'une vraie personne sans accord |

**Rotation (active depuis le 15/12/2026)** : A et D en alternance, **au moins 1 post de chaque par
semaine** (contrôlé par `qa-lot.mjs`), jamais la même direction trois posts de suite sur un réseau.
La direction suit la rubrique :
- **A Éditorial** : Ils performent, Business Afrique, Tendance marketing, Décryptages, Ça vient de sortir, Campagne décortiquée ;
- **D Carnet** : L'outil de la semaine, Prompt du jour, Astuces, Erreurs, Carrière, Création de contenu.
Kader applique la même table aux couvertures de Reels.

## Carrousels panoramiques (15/12/2026 — demande de Max : « qu'on sente qu'on passe d'une slide à l'autre »)

Un carrousel est conçu comme **une seule bande** de N × 1080 px, découpée en slides 1080 × 1350 :
- des **champs de couleur pâle** dont les frontières tombent au milieu des slides : la couleur suivante arrive toujours sur le bord droit ;
- un **fil conducteur** continu (A : filet + repères carrés ; D : trait de crayon pointillé + ronds) qui se referme sur la dernière slide par un sceau coché ;
- à chaque coupure, un **élément à cheval** (photo, polaroid, pastille avec un glyphe du DS) : moitié sur une slide, moitié sur la suivante ;
- les **textes n'appartiennent qu'à leur slide** (zone 110-860 px, marges 80 px) ; un texte qui déborde est refusé par le vérificateur.

Outil : `node design/studio/directions/carrousel-panorama.mjs <script.json> --rendre` → slides, story et
couverture de Reel assorties, plus `bande.png` (la bande entière). Exemples :
`design/studio/directions/panoramas/scripts/*.json` (site vitrine avec Claude — D ; Chowdeck — A ; levées
africaines 2026 — A). Types de slides : couverture, etape, chiffre (source obligatoire), liste, barres, lecon, fin.

## Palette élargie, toujours sobre (15/12/2026 — Max : « plus de couleurs, mais sobre »)

Toutes les couleurs viennent du DS produit : bleu #0057BC (forme), orange #F38B0A (informe), violet
#6C23DD (transforme), teal #02AC9C (digitalise), corail #FF6E7F, et leurs surfaces pâles (gForme, gInforme,
gTransforme, gDigitalise). Système par carrousel :
- **1 teinte dominante** = le territoire du sujet ;
- **1 ou 2 teintes d'accent** qui **alternent de slide en slide** (dominante, accent 1, dominante, accent 2…) : fond pâle, numéro, repère du fil, bordure de l'élément à cheval ;
- toujours sur **fond clair ou papier** ; **3 teintes au plus par slide** ; texte dans la version « texte » AA de chaque teinte (orange #A35400, violet #5B1BC0, teal #00756A).

## Références (recherche du 15/12/2026)
- Adobe Express, *Graphic design trends 2026* — mises en page éditoriales « zine », maximalisme : https://www.adobe.com/express/learn/blog/graphic-design-trends-2026
- Canva, *Design Trends 2026 : Imperfect by Design* (déc. 2025) — collage/DIY +90 % de recherches, textures tactiles : https://www.businesswire.com/news/home/20251210696597/en · https://www.creativebloq.com/design/canvas-2026-trend-predictions-have-filled-me-with-hope
- Pinterest Predicts 2026 — « FunHaus » (textiles et artisanat de Dakar, Lagos, Addis-Abeba), Neo Deco, maximalisme : https://newsroom.pinterest.com/news/pinterest-predicts-nonconformity-self-preservation-and-escapism-drive-21-trends-for-2026/
- Picsart, *Design trends 2026* — collages superposés pour carrousels, couleurs plus douces : https://picsart.com/blog/design-trends-2026/
- Kittl, *Graphic design trends 2026* — preuve de la main humaine face au rendu « IA lisse » : https://www.kittl.com/blogs/graphic-design-trends-2026/
- Vistaprint, *Graphic design trends 2026* — retour aux héritages et motifs : https://www.vistaprint.com/hub/graphic-design-trends
- ManyPixels, *Social media design trends 2026* — interactivité, IA sans perte de confiance : https://www.manypixels.co/blog/social-media-design/trends-2021
- Metricool, *Instagram carousels 2026* — une idée par slide, accroche puis CTA : https://metricool.com/instagram-carousels/
- Sprout Social, *Instagram carousel* — éducatif, données, tutoriels : https://sproutsocial.com/insights/instagram-carousel/
- Dribbble et Behance n'ont pas été consultés directement (pages non lisibles par l'outil) : leurs tendances sont relayées par les rapports ci-dessus. Aucune création copiée.
