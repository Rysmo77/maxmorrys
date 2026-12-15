---
title: 'Traduction anglaise des articles stockée, plus produite à chaque visite'
type: 'bugfix'
created: '2026-12-08'
status: 'done'
baseline_commit: '8a6e16b3b390f1d1fb7d56143e41720a66ebf8d6'
route: 'dispatch'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `/en/blog/:slug` traduit titre, chapô, corps et métas dans le navigateur à chaque visite (`useTranslatedText` → callable `translateContent`). Gemini est coupé à 8 s ; un corps de ~8 000 caractères à froid échoue, la page retombe en français sans réessayer. Google voit un doublon du français : 17 « Soft 404 » et une majorité de pages EN non indexées (mesure GSC du 08/12/2026).

**Approach:** produire l'anglais d'un article UNE fois côté serveur et le stocker sur le document (`en`) ; la page et le pré-rendu le lisent directement. Production à la publication depuis l'admin, rattrapage quotidien (existant, champs manquants ou périmés), repli sur la traduction à la volée tant que `en` est absent.

## Boundaries & Constraints

**Always:** un repli en français n'est JAMAIS écrit dans `en` (tout ou rien) ; `en` porte l'empreinte de ses sources FR et n'est plus utilisé dès qu'elle ne correspond plus ; la publication réussit même si la traduction échoue ; réutiliser `translateCachedDetaille` et le cache `translations/` (aucune retraduction de ce qui y est déjà).

**Never:** édition manuelle de l'anglais dans l'admin ; listes, cartes, recherche, formations, podcasts, vidéos (hors périmètre) ; modifier `firestore.rules` ; changer `slug_en`.

## I/O & Edge-Case Matrix

| Scénario | État | Résultat attendu | Erreur |
|---|---|---|---|
| Article avec `en` à jour | visite `/en/blog/x` | titre/corps EN dès le premier rendu, aucun appel `translateContent` pour ces champs | — |
| Article sans `en` | visite EN | comportement actuel (traduction à la volée) | repli FR inchangé |
| Admin enregistre | FR modifié | `en` effacé dans la même écriture, puis régénéré | échec → toast d'avertissement, publication conservée, cron rattrape |
| Traduction partielle | un champ en repli | rien n'est écrit dans `en` | réessai au prochain passage |
| Cron | `en` absent ou empreinte ≠ sources | traduit et écrit, borné par passage | erreur par article isolée, bilan en `console.error` |
| Pré-rendu EN | `en` à jour | métas EN tirées de `en`, sans appel Gemini | sinon traduction actuelle |

</frozen-after-approval>

## Code Map

- `worker/packages/shared/src/translate.ts` -- `TIMEOUT_MS` 8 s figé ; `translateCachedDetaille` renvoie `replis` ; `sha256Hex` dans `./crypto`. Ajouter un `timeoutMs?` optionnel à `TranslateConfig` (défaut 8 s inchangé).
- `worker/apps/api/src/handlers/backfillSlugEn.ts` -- modèle : `requireAdmin`, requête `status == published`, `buildWrite(..., { mask: true })`, borne par appel.
- `worker/apps/api/src/registry.ts` + `wrangler.jsonc` (`MIGRATED`, DEUX occurrences : racine et preview) -- une callable n'est servie que listée dans les deux.
- `worker/apps/api/src/index.ts` `scheduled` cron `0 8 * * *` -- tableau `etapes` à `try` isolés : y ajouter l'étape.
- `src/pages/admin/articles/useArticles.ts` `handleSave` -- `savePost` = `setDoc(merge: true)` : un `en` resterait périmé sans `deleteField()`.
- `src/pages/BlogPost.tsx` l.170-180 -- `useTranslatedText` sur title/excerpt/content/metaTitle/metaDescription.
- `src/types/index.ts` `BlogPost` -- ajouter `en?`.
- `worker/apps/site/src/prerender/content.ts` branche blog + `prerender/index.ts` l.187 -- `PageMeta.en` (écrit > traduit) existe déjà ; sauter `translateMetaToEnDetaille` quand `en` couvre title/description/h1/bodyText.

## Tasks & Acceptance

**Execution:**
- [x] `worker/packages/shared/src/translate.ts` -- `timeoutMs?` dans `TranslateConfig`, utilisé par Gemini et Claude ; exporter `empreinteArticleEn(sources)` (sha256 de `JSON.stringify([title, excerpt, content, metaTitle, metaDescription])`) -- même calcul côté api et site.
- [x] `worker/apps/api/src/lib/article-en.ts` (nouveau) -- `traduireArticles(db, config, { id?, limite })` : sélectionne les publiés sans `en` ou à empreinte périmée, traduit les 5 champs (timeout 45 s), écrit `en = { title, excerpt, content, metaTitle, metaDescription, sourceHash, translatedAt }` seulement si aucun repli ; bilan `{ traduits, echecs, restants }`.
- [x] `worker/apps/api/src/handlers/traduireArticle.ts` + registry + `MIGRATED` ×2 -- callable admin `{ id? }` ; sans `id` = rattrapage borné à 10.
- [x] `worker/apps/api/src/index.ts` -- étape « Traduction anglaise des articles » (limite 25) dans le cron 08:00.
- [x] `src/types/index.ts`, `src/lib/firestore/blog.ts` -- type `BlogPostEn` ; `savePost` accepte l'effacement de `en`.
- [x] `useArticles.ts` -- chaque enregistrement efface `en` ; si publié, appelle `traduireArticle({ id })` après `savePost` ; échec = toast d'avertissement i18n FR/EN.
- [x] `BlogPost.tsx` -- si `post.en` présent, ses champs sont utilisés directement et les hooks de traduction reçoivent `undefined`.
- [x] `worker/apps/site/src/prerender/content.ts` + `index.ts` -- `en` à jour (empreinte vérifiée) → `meta.en`, sans appel Gemini.
- [x] Tests : `article-en` (sélection, tout-ou-rien, empreinte), pré-rendu avec/sans `en`, `timeoutMs`.

**Acceptance Criteria:**
- Given le rattrapage exécuté en production, when on rend `/en/blog/50-000-fcfa-maximize-your-facebook-ad-budget` sans cache navigateur, then le h1 est anglais dès le premier rendu et aucune requête `translateContent` ne porte le corps.
- Given un article modifié depuis l'admin, when l'enregistrement aboutit, then l'ancien `en` n'est plus jamais servi.

## Design Notes

L'empreinte rend l'état vérifiable côté serveur sans dépendre de l'admin : toute modification hors admin (script, console Firestore) rend `en` périmé, le pré-rendu l'ignore et le cron le régénère. Côté navigateur, l'effacement à l'enregistrement suffit (l'admin est le seul chemin de publication : `blog-publish.mjs` ne dépose que des brouillons).

## Verification

**Commands:**
- `cd worker && npm run typecheck && npx vitest run` -- vert
- `npm run typecheck && npm run build` (racine) -- vert
- `npx vitest run tests/unit` (racine) -- vert

**Manual checks:**
- Après déploiement api → hosting → site et rattrapage : rendu CDP de 3 articles EN (h1 anglais à 2 s), puis inspection GSC de 3 URL ex-Soft 404 avec demande d'indexation.

## Implementation Notes

- `empreinteArticleEn` normalise chaque source non textuelle en `''` (même calcul api/site).
- `traduireArticles` : écriture `en` avec précondition `currentDocument.updateTime` (lu) — un enregistrement admin pendant la traduction fait échouer l'écriture au lieu de recouvrir l'effacement ; option `echeance` (cron : 8 min) pour ne plus commencer d'article au-delà, l'étape est placée en DERNIER dans le cron 08:00.
- Une source > 20 000 caractères est ignorée par le cache `translations/` → comptée en échec à chaque passage (jamais écrite).
- Callable client `traduireArticle` avec `timeout: 120_000` (45 s Gemini + 45 s Claude possibles) ; toast `warning` `articles.toastTranslateError` si échec ou `echecs > 0`.
- Pré-rendu : `enCouvreLaMeta` saute `translateMetaToEnDetaille` ; jsonLd/breadcrumbs restent FR comme avant (non traduits auparavant non plus).

- (Orchestrateur, vérification du diff) Logique navigateur extraite dans `src/lib/blogEn.ts` (`anglaisStocke`, `sourceATraduire`, `ecritureArticle`, `produireVersionAnglaise`) pour couvrir les lignes « en à jour », « sans en » et « admin enregistre » de la matrice : `tests/unit/blog-en.test.ts` (8 tests). Pas de bibliothèque de rendu React dans le dépôt.
- (Orchestrateur) L'appel `traduireArticle` depuis l'admin n'est plus ATTENDU : il bloquait la fenêtre jusqu'à 120 s sur un corps neuf. Lancé sans attente, échec signalé par toast.
- ⚠️ La Design Note « l'admin est le seul chemin de publication » est FAUSSE : `worker/apps/api/src/lib/blog-validation.ts` (bouton Telegram) publie aussi — corrigé en revue (constat 1).
- Vérifié : typecheck + build racine, `tests/unit` 1205 ✓, ESLint ✓ ; worker typecheck ✓, vitest 1127 ✓.

## Spec Change Log

## Review Triage Log

| # | Source | Constat | Verdict | Preuve / route |
|---|---|---|---|---|
| 1 | blind, verif-gap | La publication Telegram (`blog-validation.ts`) ne produit pas `en` | medium | Vérifié : `executerValidation` passe en `published` l.213 sans traduction ; la spec affirmait à tort « seul l'admin publie ». patch (waitUntil) |
| 2 | edge | Une vue pendant la traduction change `updateTime` → écriture refusée | medium | `incrementBlogViews` met à jour le doc ; l'alerte abonnés part juste avant la traduction. patch (relecture + empreinte) |
| 3 | blind, edge | Rattrapage `{}` sans échéance, dépasse tout délai d'appel | medium | 10 × ~90 s possibles, client à 120 s. patch (échéance 60 s) |
| 4 | blind, verif-gap | Callable `traduireArticle` sans test (admin, id, clés) | medium | grep : aucun test n'importe le handler. patch |
| 5 | verif-gap | `{ mask: true }` non vérifié : un `mask: false` écraserait l'article | medium | Le faux `buildWrite` ignore l'option. patch (assertion) |
| 6 | verif-gap | Garde `!enCouvreLaMeta` de `resolvePageMeta` non testée | medium | Aucun test n'appelle `resolvePageMeta`. patch |
| 7 | verif-gap | `effacerEn: true` au site d'appel non vérifié | medium | Option oubliable ; supprimée : toute mise à jour efface `en`. patch |
| 8 | blind | Toast « demain matin » inexact, sans indication de réessai | low | Cron 08:00 UTC = Dakar ; correction directe du texte. patch |
| 9 | blind | Commentaire « la traduction continue côté serveur » non garanti | low | Fermer l'onglet peut annuler la requête ; correction directe. patch |
| 10 | blind, edge, verif-gap | Le navigateur ne vérifie pas l'empreinte | low | Seuls l'admin (efface `en`) et Telegram (statut seul) écrivent un article publié ; `blog-publish.mjs` ne touche que les brouillons. Correction = hachage synchrone dupliqué. rejeté |
| 11 | blind | Chaque enregistrement efface un `en` valide | low | Régénéré en secondes depuis le cache `translations/`. rejeté |
| 12 | blind, edge | Corps > 20 000 caractères jamais traduit, échec quotidien | low | Mesuré en prod : 55 publiés, max 11 089 caractères, 0 au-delà. rejeté |
| 13 | blind | Budget du cron mesuré depuis l'étape, pas le début | low | Étapes précédentes brèves ; un article ≤ 90 s au-delà de 8 min. rejeté |
| 14 | blind | Mode `{ id }` muet si article absent/non publié | false | Appelé seulement après un enregistrement publié réussi. rejeté |
| 15 | blind | Jeu de test en HTML au lieu de Markdown | false | Le contenu en prod EST du HTML (`<h1>` relevé le 08/12). rejeté |
| 16 | blind | JSON-LD et fil d'Ariane restent en français | low | Préexistant (jamais traduits). defer |
| 17 | edge | Deux enregistrements rapprochés → toast parasite | low | Rare, correction = suivi des appels en vol. rejeté |
| 18 | edge | `translatedPole` appelle encore `translateContent` | low | Hors des cinq champs ; libellé de catégorie seulement. rejeté |
| 19 | edge | Méta EN en cache edge 5 min après modification | low | Même TTL que pour le français, préexistant. rejeté |
| 20 | verif-gap | Délai 45 s non testé sur le secours Claude | low | Repli visible en `echecs`, rattrapé. defer |
| 21 | verif-gap | Étape cron non testée telle que câblée | low | Aucune étape cron n'est testée à ce niveau. defer |

