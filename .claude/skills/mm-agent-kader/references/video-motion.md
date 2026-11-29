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

## Champs globaux
| Champ | Valeurs | Règle |
|---|---|---|
| `slug` | minuscules, chiffres, tirets | le nom du dossier `design/studio/creas/<slug>/` |
| `format` | `story` (Reel 9:16, défaut) · `feed` (4:5) | un Reel est toujours `story` |
| `territoire` | `forme` · `informe` · `transforme` · `digitalise` | la teinte DIT le territoire : astuce/formation → forme ; actu, Décryptage → informe ; Club, Rysmo → transforme ; commerces, agence → digitalise |
| `sourcil` | texte court | la ligne mono au-dessus de chaque titre (une scène peut le remplacer) |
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

Chaque scène : `duree` en secondes (défaut 3,5). `"affiche": true` sur la scène qui porte tout le
message (l'image fixe du Reel). Un mot entre `[crochets]` dans un titre prend la teinte.

## Rythme et texte
- **7 à 20 s au total**, 3 ou 4 scènes. Compte 1 s de lecture pour 3 mots, plus 1 s.
- Titres : 6 mots au plus. Corps : 15 mots au plus. Pas de paragraphe.
- Aucun emoji, aucun point d'exclamation, tutoiement, chiffres sourcés, montants en francs.
- La légende du post (emojis, hashtags) est à part, dans `Texte` et `Hashtags`.

## Après le rendu
Si le vérificateur refuse : il dit quel texte, à quel instant et pourquoi (trop petit, sous
l'interface, chevauchement, mot interdit). Raccourcis le texte ou découpe la scène en deux, puis
relance. Ensuite : `script-video.md` § « La chaîne » (dépôt, post, carte Telegram).
