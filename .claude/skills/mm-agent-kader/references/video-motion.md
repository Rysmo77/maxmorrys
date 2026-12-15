# Écrire le script JSON d'un Reel animé (`design/studio/scene.mjs`)

Tu n'écris jamais de HTML : un JSON suffit, le générateur compose les scènes avec le design system
(Fraunces, Schibsted Grotesk, JetBrains Mono, teintes de territoire, cartes blanches) et les anime
sobrement. Mode d'emploi technique du studio : `design/studio/README.md`.

## Squelette
```json
{
  "slug": "ecris-ton-prix",
  "format": "story",
  "territoire": "forme",
  "sourcil": "Astuce · Exemple fictif",
  "registre": "tu",
  "sources": ["post NocoDB 185, validé par Max le 06/11/2026"],
  "scenes": [
    { "type": "titre", "titre": "Écris ton [prix]", "corps": "Le petit détail qui évite de perdre un client.", "duree": 3 },
    { "type": "erreur", "erreur": "« Prix en inbox »", "correction": "« 12 000 F, livraison à Dakar comprise »", "pourquoi": "Un prix affiché, c'est une question en moins avant de commander.", "duree": 5, "affiche": true },
    { "type": "etapes", "titre": "Ce que ton prix doit dire", "etapes": ["Le montant, en francs", "Ce qui est compris : livraison, retouche", "Comment payer et se faire livrer"], "duree": 4.5 },
    { "type": "cta", "titre": "Essaie sur ton prochain post", "corps": "Puis dis-moi en message si les questions baissent.", "bouton": "Enregistre ce Reel", "duree": 3.5 }
  ]
}
```
C'est le Reel d'essai du 29/11/2026 (`design/studio/scripts/ecris-ton-prix.json`).

## La grille et les règles de composition (29/11/2026, « version raffinée » — retour de Max)
Le générateur pose tout seul la mise en page ; ton JSON doit lui laisser de l'air :
- **Grille** 1080 × 1920, marges 96 px, zone sûre 240 px en haut et 400 px en bas (interface
  Instagram / TikTok), base 8 px. **Un seul point focal par scène** : titre au tiers haut et
  support (illustration, téléphone, cartes, nombre) au tiers bas, ou un bloc centré.
  `verifier.mjs` refuse un Reel dont tout le contenu reste dans la moitié haute plus d'une
  seconde, et signale une zone sûre occupée à moins de 35 %.
- **Échelle** : display 128 px (112 sur photo), titre 84 px, corps 40 px, étiquette mono 30 px —
  trois tailles au plus par scène, 22 caractères au plus par ligne de display, jamais de mot seul.
- **Habillage** : logo et nom en ouverture et en fermeture seulement. L'`etiquette` globale (« Ton
  argent · Alerte du 09/10/2026 ») apparaît une fois, en ouverture, sur une ligne. Entre les deux,
  les scènes `reflexe` ont un indicateur de progression (segments) toujours au même endroit.
- **Transitions** : un volet au dégradé de marque couvre chaque changement de scène ; les entrées
  sont échelonnées de 0,38 s ; rien n'apparaît vide (le téléphone entre déjà rempli, le tracé
  démarre à l'entrée).
- **Temps de lecture** : 1,8 s par ligne lue ; `scene.mjs` avertit si une scène est trop courte
  pour son texte. Allège le texte avant d'allonger : 28 s au plus.
- **Photos** : plein cadre, sujet dans un tiers, texte blanc sur le dégradé sombre du bas ;
  `"cadre": "65% 40%"` règle le point de recadrage (object-position).

### Le gabarit `reflexe` (série en N points)
`{ "type": "reflexe", "numero": "01", "titre": "≤ 6 mots", "corps": "une ligne", "glyphe": "lock" }`
— ou `"appel": {…}` / `"messages": […]` à la place du glyphe pour un téléphone. Grand numéro
mono, titre, une ligne de corps, illustration au tiers bas : même position d'une scène à l'autre.

### `chiffre` avec `"pulse": true`
Un grand nombre POSÉ qui pulse légèrement : pour un numéro (« 17 ») ou un chiffre clé. Le
`compteur` (nombre qui défile) est réservé à une quantité ; jamais pour un numéro d'urgence.

## Version 3 « riche et organisé » (29/11/2026) — la grille reste, la profondeur arrive
Max : v1 chargée mais brouillonne, v2 propre mais plate. La v3 garde la grille et ajoute :
- **Trois plans par scène** : fond (dégradé de marque animé, ou `"fond": { scene, lieu }` =
  photo du même univers floutée sous un lavis de la teinte — plus jamais un aplat), plan moyen
  (téléphone, illustration) qui dérive légèrement, premier plan (texte) fixe et lisible. Les
  photos plein cadre ont un travelling avant 1,00 → 1,06.
- **Mini-scènes d'interface** dans un téléphone générique (aucun logo d'opérateur ni de
  messagerie, noms, montants et numéros manifestement fictifs), via `"ecran"` sur une scène
  `reflexe` ou `telephone` :
  | `ecran` | Champs | Ce qui se joue |
  |---|---|---|
  | `boutique` | `boutique: { message, fichier, nom, boutique }` | la bulle « installe cette appli » se fait barrer, la fiche de la boutique officielle monte, « Installer » se presse |
  | `lien` | `lien: { avant[], message, url, tampon }` | un message à lien piégé (« gagne 50 000 F », URL en `.example`) arrive, le tampon s'imprime, le message glisse hors cadre |
  | `appel` | `appel: { nom, numero, tampon }` | le téléphone vibre, ondes de sonnerie, bouton rouge pressé, nom rayé, tampon |
  | `pin` | `code` (4 chiffres fictifs) | les touches se pressent, les chiffres deviennent des points, un cadenas se ferme par-dessus |
  | `historique` | `lignes: [{ libelle, montant, inconnu? }]`, `alerte` | la liste défile, la ligne inconnue s'allume en surbrillance de marque, pastille d'alerte |
- **Typographie cinétique** : chaque titre se révèle mot par mot (masque) ; le mot entre
  `[crochets]` prend la teinte et un trait de surligneur qui se trace ; les étiquettes sont des
  pastilles qui rebondissent ; les numéros mono défilent.
- **Rythme** : alterne photo plein cadre (ouverture, une respiration au milieu, fin), plan
  d'interface et plan typographique. Avec `"musique"`, les durées sont arrondies à un nombre
  entier de temps (`musique/<nom>.json` : BPM et phase) : les coupes tombent sur la musique.
  Écris des durées de 2,5 à 4,5 s, le générateur les cale.
- **Matière** : grain léger, cartes en verre dépoli, flou de mouvement, arrivées amorties et
  sorties rapides, fil de l'arc de marque (4 teintes) qui court d'une scène à l'autre.
- Superposition voulue (tampon sur un message, cadenas sur un clavier) : `data-recouvre`, déjà
  posé par le générateur — le vérificateur n'y voit pas une collision.
Démo de référence : `design/studio/scripts/ton-argent-5-reflexes.json` (v3, 27,9 s, 57 temps à 122 BPM).

## Champs globaux
| Champ | Valeurs | Règle |
|---|---|---|
| `slug` | minuscules, chiffres, tirets | le nom du dossier `design/studio/creas/<slug>/` |
| `format` | `story` (Reel 9:16, défaut) · `feed` (4:5) | un Reel est toujours `story` |
| `territoire` | `forme` · `informe` · `transforme` · `digitalise` | la teinte DIT le territoire : astuce/formation → forme ; actu, Décryptage → informe ; Club, Rysmo → transforme ; commerces, agence → digitalise |
| `etiquette` | texte court, une ligne | la ligne mono de l'ouverture (série · date), une seule fois ; une scène peut avoir la sienne |
| `registre` | `tu` (défaut) · `vous` | `vous` seulement pour la Conception sur mesure (B2B) |
| `sources` | liste | d'où vient chaque fait : post validé, article publié, page officielle datée |

## Les scènes
| Type | Champs | Quand |
|---|---|---|
| `titre` | `titre`, `corps?` | l'accroche, TOUJOURS en premier, 2,5 à 3 s : elle doit tomber avant 2 s |
| `etapes` | `titre`, `etapes` (2 à 4, 7 mots maxi chacune) | un réglage, une méthode |
| `chiffre` | `chiffre`, `titre`, `corps?`, `source` (obligatoire) | un fait chiffré daté (« 34 », « 8 000 F ») |
| `mythe_realite` | `titre?`, `mythe`, `realite` | casser une idée reçue ; le mythe se barre tout seul |
| `erreur` | `titre?`, `erreur`, `correction`, `pourquoi?` | la mauvaise pratique barrée, puis « Fais plutôt » |
| `comparatif` | `titre`, `gaucheTitre`, `gauche[]`, `droiteTitre`, `droite[]`, `verdict?` | deux outils, deux façons ; 2 lignes par colonne |
| `quiz` | `question`, `options` (2 à 4), `reponse` (A-D), `explication?` | la réponse apparaît aux 3/5 de la scène |
| `citation` | `citation`, `auteur` | une phrase de Max, jamais d'un client sans accord |
| `cta` | `titre`, `corps?`, `bouton` | la fin, UNE seule par Reel ; appel d'engagement (« Enregistre ce Reel », « Dis-moi en commentaire »), pas de vente |

### Scènes « Reel maker » (29/11/2026) — pour du mouvement, pas un diaporama
| Type | Champs | Quand |
|---|---|---|
| `photo` | `photo: { scene, lieu }` (anglais) ou `image` (chemin), `titre`, `corps?` | ouvrir sur une vraie scène de Dakar : photo plein cadre en Ken Burns (zoom et glissement lents), volet au dégradé de marque à l'entrée, texte dans une carte de verre |
| `mots` | `texte` (mots séparés par des espaces, `[mot]` accentué), `tempo?` (0,22 s) | la tension, le « comment ça arrive » : un mot à la fois, au rythme de la musique |
| `illustration` | `glyphe` (un glyphe de `src/design-system/icons.ts` : `lock`, `shield`, `phone`, `card`, `bell`, `alert`, `check-circle`, `send`, `chat`, `store`, `zap`, `target`…), `titre`, `corps?` | une idée-clé : le glyphe se dessine trait par trait |
| `telephone` | `titre?` + `appel: { nom, numero?, tampon?, barre? }` · `messages: [{ de: "moi"|"autre", texte }]` · `notification: { titre, texte }` · `bouton` | montrer la situation : faux appel barré et refusé, conversation qui s'écrit, notification qui tombe, bouton pressé. Téléphone GÉNÉRIQUE : aucun logo ni écran de marque (ni WhatsApp, ni Wave, ni Orange) |
| `compteur` | `valeur` (entier < 1 000 000), `prefixe?`, `suffixe?`, `titre`, `corps?`, `source` (obligatoire) | un chiffre sourcé qui défile jusqu'à sa valeur (« 17 », « 8 000 F ») |
| `barre` | `titre`, `barres: [{ label, valeur, affiche? }]`, `source?` | comparer des grandeurs : les barres montent ; la dernière est en couleur pleine |
| `bokeh` | comme `titre` | une scène d'ambiance ; ou `"bokeh": true` sur N'IMPORTE QUELLE scène (halos dans les teintes du DS derrière le texte), ou sur tout le Reel au niveau global |

Options valables sur toute scène : `"photo": { … }` (fond photo plein cadre), `"volet": true`, `"bokeh": true`.
Option globale : `"musique": "hella-bumps"` (CC0, `design/studio/musique/CREDITS.md`) ; `--sans-musique` au rendu.

**Photos** : générées par Workers AI (FLUX.2) via `design/studio/images.mjs`, prompt anglais
déterministe (personnes FICTIVES d'Afrique de l'Ouest, lieux de Dakar, aucune enseigne, aucun
texte, aucun logo, écrans abstraits), 9:16, mises en cache par prompt dans `design/studio/medias/`
(même prompt = même image, gratuite la deuxième fois). Décris la scène, pas l'émotion : « close-up
of hands holding a smartphone at a market stall », « a woman counting change at a shop counter ».
Jamais une personne présentée comme un client, un élève ou Max.

## ⭐ Le standard v3 (validé par Max le 29/11/2026 : « juste parfait, je valide »)
`scene.mjs` REFUSE un script qui n'atteint pas ce niveau (code de sortie 3, une ligne par point
manquant). Vérifier sans rien générer : `node design/studio/scene.mjs <script.json> --valider`.
1. Ouverture : `photo` plein cadre (`"plein": true`), ou titre sur fond photo (`"fond"`).
2. Aucun fond plat : dégradé de marque animé partout, photo floutée (`"fond"`) sur les écrans.
3. Au moins une mini-scène d'interface (`"ecran"`) ou une illustration qui se dessine (`"glyphe"`).
4. Au-delà de 18 s : une respiration `photo` entre l'ouverture et la fin.
5. Fermeture : `cta` sur photo.
6. Musique (`"musique"`), sauf `--sans-musique` explicite. Le rendu sort DEUX fichiers : avec
   musique (publication automatique) et sans musique (pour un son tendance posé par Max).
7. Au moins 3 types de plans parmi photo, interface, illustration, typo.
8. Mots-clés : le titre d'ouverture et au moins la moitié des titres portent un `[mot-clé]`.
`"standard": "libre"` lève ces règles pour une créa faite À LA MAIN par un humain ; `qa-lot`
la refuse dans la mission automatique.

### Écrans de téléphone (génériques : aucun logo — ni Google, ni WhatsApp, ni Meta, ni opérateur — données fictives)
| `ecran` | Champs | Ce qui se joue | Axes |
|---|---|---|---|
| `boutique` | `boutique { message, fichier, nom, boutique }` | bulle « installe cette appli » barrée, fiche officielle, « Installer » pressé | Ton argent |
| `lien` | `lien { avant[], message, url (.example), tampon }` | lien piégé, tampon, message qui sort | Ton argent, Erreur |
| `appel` | `appel { nom, numero, tampon }` | vibration, ondes, refus, nom rayé | Ton argent |
| `pin` | `code` | touches, points, cadenas | Ton argent |
| `historique` | `lignes [{ libelle, montant, inconnu? }]`, `alerte` | défilement, ligne surlignée | Ton argent, Décryptage |
| `fiche` | `fiche { nom, categorie, horaire, jour, exception }` | horaire exceptionnel qui se règle, photo ajoutée | Astuce commerçants, SEO local |
| `avis` | `avis { auteur, note, texte, reponse, pas? }` | avis 1 étoile, réponse qui s'écrit | Astuce, Erreur, Preuve |
| `catalogue` | `catalogue { titre, produits [{ nom, prix }], choisi }` | grille de produits, un produit choisi | Erreur (prix), Scène de quartier |
| `reponses` | `reponses { question, raccourci, reponse, liste[] }` | « / », liste de raccourcis, la réponse part | Astuce |
| `etiquettes` | `lignes [{ nom, apercu, etiquette }]` | Commande / Payé / Livré qui se posent | Scène de quartier |
| `post` | `post { nom, legende, enregistrements }` | légende qui s'écrit, compteur d'enregistrements | Atelier légende, Coulisses |
| `pub` | `pub { budget, portee, barres[] }` | budget, portée qui monte | Mythe (booster), Décryptage pub |
| `ia` | `ia { floue, precise, reponse }` | question floue barrée, question précise, réponse | Offre Rysmo, Coulisses |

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

## Par série : la recette v3 de chaque axe
Musique : ambiances dans `design/studio/musique/CREDITS.md`. Photo FLUX type : personnes FICTIVES,
lieux de Dakar, aucun texte ni logo, `"plein": true` pour les photos plein cadre. CTA : toujours
d'engagement (enregistrer, partager, commenter), jamais « achète ». Exemple prêt pour chaque
recette dans `design/studio/scripts/recette-*.json` (et `ton-argent-5-reflexes.json`,
`avis-1-etoile-4-phrases.json`).

| Série (pilier / Serie) | Durée | Territoire | Ordre des scènes | Écran | Photo FLUX type | Musique | CTA |
|---|---|---|---|---|---|---|---|
| **Astuce** (Éducation / ATELIER) | 15-18 s | forme ; digitalise si commerçants | `photo` → `telephone` (écran) → `etapes` → `cta` photo | `reponses`, `fiche`, `avis`, `post` | commerçant à son comptoir, téléphone en main | `funky-house` | « Enregistre-le, essaie ce soir » |
| **Décryptage** (Autorité / RADAR) | 20-25 s | informe | `photo` → `chiffre` (source) → `telephone` → `photo` respiration → `etapes` « ce que tu fais » → `cta` photo | `historique`, `pub` | scène de rue, paiement mobile | `hella-bumps` | « Partage-le à un commerçant » |
| **Ton argent** (Éducation / RADAR) | 25-28 s | informe | `photo` → `reflexe` × 3 → `photo` respiration → `reflexe` × 2 → `chiffre` `pulse` → `cta` photo | `boutique`, `lien`, `appel`, `pin`, `historique` | mains et téléphone au marché, entrée d'agence | `hella-bumps` | « Enregistre-le, partage-le à quelqu'un qui utilise Wave » |
| **Mythe ou réalité** (Éducation / ATELIER) | 12-14 s | forme | `photo` → `mythe_realite` → `telephone` → `cta` photo | `pub`, `fiche` | entrepreneur pensif devant son ordinateur | `a-chill-fever` | « Tu y croyais ? Dis-le en commentaire » |
| **Erreur** (Éducation / ATELIER) | 13-18 s | forme | `photo` → `erreur` → `telephone` (la bonne version) → `cta` photo | `catalogue`, `avis`, `lien` | atelier, boutique, mains au travail | `funky-house` | « Envoie-le à un ami qui fait l'erreur » |
| **Scène de quartier** (Inspiration / PREUVE) | 20-25 s | digitalise | `photo` (scène) → `telephone` → `photo` respiration → `etapes` → `illustration` → `cta` photo | `etiquettes`, `catalogue` | boutique de quartier animée, livreur | `feel-good-island` | « Partage-le à un commerçant débordé » |
| **Le mot du digital** (Éducation / ATELIER) | 10-13 s | forme | `photo` → `illustration` (définition) → `telephone` → `cta` photo | `fiche`, `ia` | rue de quartier, lumière du soir | `a-chill-fever` | « Le mot de la semaine prochaine ? » |
| **Coulisses** (Communauté / COULISSES) | 15-18 s | forme | `photo` (bureau, mains, sans visage) → `etapes` → `telephone` → `photo` → `cta` photo | `ia`, `post` | bureau vu de haut, mains, carnet — **jamais le visage de Max sans photo fournie** | `lofi-chill` | « Pose ta question en commentaire » |
| **Offre** (Produit / OFFRE, 1 par semaine au plus) | 15-18 s | Club / Rysmo → transforme ; commerces → digitalise | `photo` → `telephone` (apprend d'abord quelque chose) → `etapes` → `chiffre` (prix lu dans le code, source) → `cta` photo | `ia` (Rysmo), `catalogue`/`fiche` (commerces) | étudiant ou commerçant au travail | `a-chill-fever` (Club, Rysmo), `funky-house` (commerces) | « Essaie, lien dans ma bio » — jamais d'urgence ni de remise |

## Rythme et texte
- **7 à 25 s au total** selon la série (tableau ci-dessus). Compte 1 s de lecture pour 3 mots, plus 1 s.
- Titres : 6 mots au plus. Corps : 15 mots au plus. Pas de paragraphe.
- Aucun emoji, aucun point d'exclamation, tutoiement, chiffres sourcés, montants en francs.
- La légende du post (emojis, hashtags) est à part, dans `Texte` et `Hashtags`.

## Après le rendu
Si le vérificateur refuse : il dit quel texte, à quel instant et pourquoi (trop petit, sous
l'interface, chevauchement, mot interdit). Raccourcis le texte ou découpe la scène en deux, puis
relance. Ensuite : `script-video.md` § « La chaîne » (dépôt, post, carte Telegram).


## Recettes v3 des rubriques de la ligne ouverte (décision de Max, 15/12/2026)
`docs/growth-kb/14-ligne-ouverte.md`. Même standard v3, même test de compréhension ; écrans génériques, aucun logo d'éditeur ni de plateforme.
| Rubrique | Durée | Territoire | Recette |
|---|---|---|---|
| **Ça vient de sortir** | 18-22 s | informe | `photo` (problème : « Tu as vu passer… ? ») → `chiffre` ou `mots` (la nouveauté, date, source) → écran `ia` ou `post` (ce que ça fait) → `etapes` « comment t'en servir dès aujourd'hui » → `cta` sur photo |
| **L'outil de la semaine** | 20-25 s | forme | `photo` (le besoin) → écran `ia`/`post`/`pub` selon l'outil (le geste, pas à pas) → `etapes` → `chiffre` « 0 F » ou prix vérifié (source) → `cta` |
| **Prompt du jour** | 15 s | forme | `titre` sur fond photo → `erreur` (prompt flou → prompt précis) → écran `ia` (la réponse qui s'écrit) → `cta` « copie-le » |
| **Business Afrique** | 18-22 s | informe | `photo` (une rue, un marché, un bureau à Dakar, Abidjan, Lagos) → `chiffre`/`compteur` sourcé → `mots` (ce que ça dit du marché) → `etapes` « la leçon pour toi » → `cta` |
| **Ils performent** | 20-25 s | transforme | `mots` (le fait marquant) → `etapes` (3 faits sourcés du parcours) → `citation` UNIQUEMENT si elle est publique et sourcée mot pour mot, sinon `titre` « La leçon » → `cta` ; pas de photo de la personne sans droit d'usage |
| **Campagne décortiquée** | 20-25 s | informe | `titre` → `comparatif` ou `etapes` (les 4 ressorts) → `erreur` (ce qu'on copie mal) → `cta` ; aucune capture de la campagne |
| **Tendance marketing** | 15-20 s | informe | `photo` → `signes` ou `barre` (ce qui monte, source) → `etapes` « comment t'en servir sans budget » → `cta` |
