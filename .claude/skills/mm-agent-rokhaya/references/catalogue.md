# Catalogue et feuille de route de l'académie

**Réussite :** un catalogue court (6 à 10 formations sur 2 ans), chacune avec une promesse vérifiable, un public, un niveau, un format, un prix INDICATIF (à valider par Max) et une date de production réaliste — plus un parcours gratuit → Club → formations.

## Démarche
1. Relire `docs/growth-kb/17-formations.md` (benchmark, règles, catalogue en cours) et `14-ligne-ouverte.md` (univers).
2. Lire l'existant dans Firestore : `MM_TACHE=lecons node ops/agents-autonomes/outils/mm-firestore.mjs formations` (statut, leçons vides, `waitlistCount`).
3. Croiser trois signaux : la demande (idées retenues par Max, `mm-idees.mjs retenues`, questions Rysmo, recherches), l'expertise démontrable de Max, et la charge de production (nombre de leçons × format).
4. Classer : finir l'existant d'abord, puis une formation par trimestre au plus. Jamais deux lancements à moins de 8 semaines.
5. Écrire `_bmad-output/formations/AAAA-MM-JJ-catalogue.md` : tableau (titre, promesse, public, niveau, leçons, format, prix indicatif, trimestre), parcours, risques.
6. Faire trancher Max par carte Telegram (`decision.mjs ask --multi` : formations à garder ; carte simple : la prioritaire).
