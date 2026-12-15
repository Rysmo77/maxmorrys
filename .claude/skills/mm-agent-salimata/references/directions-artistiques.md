# Directions artistiques (proposées à Max le 15/12/2026 — EN ATTENTE DE SON CHOIX)

> ⛔ Rien ici n'est actif tant que Max n'a pas répondu à la carte « Directions graphiques :
> lesquelles gardes-tu ? » (decision.mjs, choix multiple, agent Salimata). Après son choix :
> créer le champ NocoDB `Direction` (SingleSelect : les directions retenues), puis appliquer
> la rotation ci-dessous. Les directions non retenues restent dans le dépôt, inutilisées.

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
| B | **Interface — le Bureau** | l'outil à l'écran | L'outil de la semaine, Prompt du jour, Ça vient de sortir (IA), tutoriels | fond nuit + lueurs du territoire, cartes en verre (bento 2×2), fenêtre d'application générique (3 points + titre mono), bulles de conversation, accent `--teinte-nuit` | logo ou capture réelle d'un outil (ChatGPT, Claude…), interface qui imite une marque |
| C | **Affiche — le Manifeste** | un message, en grand | Tendance marketing, Mythe ou réalité, chiffre fort, citations, couvertures de Reels | aplat plein de la teinte, mots géants Fraunces 900 (130-230 px), arc de marque, 3 éléments au plus ; texte blanc sur bleu/violet, encre sur orange/teal | photo, plus de 12 mots de titre, deux teintes de territoire |
| D | **Carnet — l'Atelier** | la main qui explique | Astuces, Erreur, Coulisses, Carrière, Prompt du jour | papier quadrillé, photo en polaroid scotchée (légère rotation), flèche dessinée, surligneur de la teinte, liseré à motif (losanges/cercles, inspiré des tissus d'Afrique de l'Ouest) | police manuscrite (hors charte), plus de 2 annotations, photo d'une vraie personne sans accord |

**Rotation (après le choix de Max)** : au moins 3 directions différentes par semaine parmi celles
retenues ; la direction suit la rubrique (tableau) ; jamais la même direction deux posts de
suite sur un réseau. Kader choisit la direction des couvertures de Reels selon la même table.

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
