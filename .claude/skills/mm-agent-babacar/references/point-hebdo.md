# Point hebdo (lundi, 13:30 Dakar)

**Réussite :** Max sait en une minute ce qui sort cette semaine, ce qui coince et ce qu'il doit décider — et il a les cartes pour décider.

## Démarche
1. Calendrier : `node scripts/growth/lancements.mjs liste --a-venir 21` puis `retard --jours 7`.
2. Lot de la semaine et de la suivante : `node scripts/growth/nocodb.mjs list contenus --fields Id,Titre,Status,Reseau,Format_Post,Date_Publication_Prevue --limit 300` — compte par jour, repère ce qui attend Max (`prêt_à_valider`), ce qui est en `échec`.
3. Décisions en attente : `node scripts/growth/decision.mjs liste --en-attente` (si l'outil le permet) ; idées : rapport de Fatou du matin s'il existe (`_bmad-output/growth/idees/`).
4. Rapports du matin (veille, demandes, idées) dans les sorties de la semaine ; journaux d'échec des agents s'il y en a.
5. Écris `_bmad-output/operations/<aujourd'hui>-point-hebdo.md` (complet), puis envoie à Max **un seul message court** :
   - **Ce qui sort cette semaine** (3 à 6 lignes, jour par jour) ;
   - **Ce qui coince** (retards, cases bloquées, cartes sans réponse depuis plus de 3 jours) avec le responsable ;
   - **À décider** : une carte par décision (`decision.mjs ask`, avec ta recommandation dans le contexte).
6. Ne relance pas une carte déjà envoyée : rappelle-la dans le message.
