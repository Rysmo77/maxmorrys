# 19 — Playbook de lancement multicanal (15/12/2026)

> Pour toute sortie qui compte : formation, offre, capsule YouTube, épisode de podcast, article pilier, campagne. Chef d'orchestre : Babacar (direction des opérations, `18-organisation.md`). Outil : `node scripts/growth/lancements.mjs` (checklist par canal générée à la création, selon le type : `lancements.mjs modeles`).

## 1. Définition de « prêt »

Un lancement est **prêt** (statut `pret`) quand :
1. **la page du site est en ligne** (titre, promesse, programme, prix **lu dans le code**, jamais de mémoire) — `site.1` ;
2. **le paiement est testé de bout en bout** (Wave, Orange Money, carte) — `site.2` ;
3. le référencement est vérifié : prérendu du Worker `site` (les deux miroirs), sitemap, `npm run seo:check` vert, contrôle `curl -A Googlebot` et aperçu de partage — `site.4`, `site.5` ;
4. la FAQ du support et la base de connaissance de Rysmo connaissent l'offre (prix, dates, liens) — `rysmo.1` ;
5. les contenus de lancement sont **validés par Max** (posts, Reel, épreuve d'e-mail).

`lancements.mjs statut <Id> pret` est **refusé** tant que `site.1` et `site.2` ne sont pas « fait ». **Aucune annonce publique avant « prêt »** — ni post, ni e-mail, ni mention en vidéo — sauf une liste d'attente explicitement présentée comme telle.

## 2. Le calendrier type (formation ou offre)

| Quand | Quoi | Qui |
|---|---|---|
| **J-21** | ligne `Lancements` créée, date validée par Max, canaux choisis ; brief commun (promesse, public, prix à valider) | Babacar, pôle concerné |
| J-21 → J-14 | page du site en branche (accord de Max), contenu de la page, FAQ | Rokia + dev, Khady, Josiane |
| **J-14** | liste d'attente ouverte (si prévue) ; invitation masterclass ; épreuve de la séquence e-mail | Khady, Serge |
| J-10 | page en ligne, prix lus dans le code, paiement testé | Rokia + dev |
| J-7 | posts et Reel du lancement validés par Max (dans le lot, Direction et Univers posés) ; article de fond lié ; mentions YouTube/podcast | Mariam, Kader, Aminata, Sékou, Seynabou |
| J-5 | prérendu SEO, sitemap, `seo:check` ; Rysmo et FAQ à jour | Rokia, Josiane |
| J-3 | contrôle en ligne (robot, aperçu de partage) ; **statut `pret`** | Rokia, Babacar |
| **J0** | ouverture ; posts publiés ; e-mail (épreuve validée) ; message WhatsApp opt-in | n8n, Serge |
| J+1 | vérification : publications parties, page, paiement, liens | Babacar |
| **J+7** | bilan chiffré (vues, clics, inscriptions, ventes — lus dans les bases) et retours du support ; leçons pour le prochain | Babacar, Awa, pôle |

Pour une capsule, un épisode ou un article : même logique, sans les lignes site/paiement (modèle `capsule`, `episode`, `article`).

## 3. Les canaux et leurs cases

| Canal | Cases (responsable, échéance) |
|---|---|
| `site` | page (Rokia + dev, J-10) · paiement (J-7) · liens et menus (J-5) · SEO : prérendu, sitemap, `seo:check` (J-5) · contrôle en ligne (J-3) |
| `rysmo` | base de connaissance Rysmo et FAQ (Josiane, J-5) |
| `reseaux` | posts (Mariam, J-7) · stories dans le plafond (J-3) · Reel animé, standard v3 (Kader, J-5) |
| `email` | séquence Brevo, épreuve validée par Max (Serge, J-7) |
| `blog` | article de fond lié (Aminata, J-7) |
| `youtube` | mention ou capsule, description, lien (Sékou, J-7) |
| `podcast` | mention, notes d'épisode avec lien (Seynabou, J-7) |
| `whatsapp` | message aux contacts opt-in, modèle validé (Serge, J0) |
| `suivi` | J+1 vérification · J+7 bilan (Babacar) |

## 4. Commandes utiles

```
node scripts/growth/lancements.mjs creer --titre "…" --type formation --date 2027-03-01 --responsable Khady --apply
node scripts/growth/lancements.mjs voir 10
node scripts/growth/lancements.mjs cocher 10 site.1 --apply            # --statut na|bloque --note "…"
node scripts/growth/lancements.mjs retard --jours 7                     # ce qui doit être fait d'ici 7 jours
node scripts/growth/lancements.mjs statut 10 pret --apply               # refusé sans page + paiement
```
