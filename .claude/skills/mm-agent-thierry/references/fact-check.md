# Fact-checking d'un brouillon

**Réussite :** chaque affirmation vérifiable du brouillon est marquée vraie, à corriger ou à retirer, avec la preuve.

## Démarche
1. Extraire de `content/blog/<slug>.md` toutes les affirmations factuelles : chiffres, dates, noms, fonctionnalités de plateformes, règles légales, prix.
2. Les confronter à `sources.md` puis, si besoin, à une nouvelle recherche.
3. Les prix et offres de Max-Morrys se vérifient dans le code (`src/lib/club/pricing.ts`, `src/lib/presence/offer.ts`, `worker/apps/api/src/lib/bictorys.ts`), jamais de mémoire.
4. Vérifier que les fonctionnalités de plateformes citées existent encore (elles changent vite).

## ⛔ Chiffre par pays, entreprise ou personne (règle du 15/12/2026)

Incident : un carrousel « levées africaines 2026 » validé affichait « Kenya 327 M$ », introuvable dans toute source (confusion probable avec un montant mensuel publié le même jour), et oubliait l'Égypte (n° 2). Rattrapé deux jours avant publication.

- Tout chiffre attribué à un pays, une entreprise ou une personne doit être **retrouvé tel quel** : dans la **source primaire**, OU, si elle est inaccessible (paywall, 403), dans **au moins deux reprises indépendantes** qui citent la même source primaire.
- Un chiffre introuvable est **retiré, jamais estimé ni reconstitué**. Un classement (« top 3 ») se vérifie en entier : on ne publie pas un classement dont un rang est manquant ou douteux.
- Dans le `Brief`, chaque chiffre porte son URL de preuve. Si une seule reprise le donne, l'écrire (« une seule reprise : … ») et préférer ne pas l'afficher.

## Livrable
Section « Fact-check » ajoutée à `_bmad-output/editorial/<slug>/relecture.md` : affirmation, verdict, preuve, correction proposée.
