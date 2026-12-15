# Plan de production d'une formation

Pour chaque leçon : format, durée, qui produit (agent / Max au tournage), dépendances (captures d'écran, comptes de démonstration), statut. Regrouper les tournages de Max en **sessions de 2 à 3 heures** (8 à 12 leçons face caméra par session), avec la liste des tenues/lieux et le matériel (téléphone, lumière de fenêtre, micro-cravate). Écrans commentés : enregistrés par Max (ou script détaillé pour qu'il le fasse en une fois). Inserts animés : Kader via `design/studio`. Estimer la charge en heures (agents vs Max) et un calendrier en semaines. Sortie : `_bmad-output/formations/<slug>/production.md`.

## Identité visuelle des formations (retenue par Max le 15/12/2026, carte 151)

Hors charte réseaux. **Une identité par formation**, tenue sur toutes ses pièces :
- **A, masterclass N&B** → formations premium ou longues (ex. CM Freelance 2027) ;
- **B, aplat orange + portrait souriant + manuscrit** → formations grand public ou courtes ;
- **C, cinéma néon** → lancements, masterclasses gratuites, cohortes.

Pièces, toutes depuis un même JSON (`design/studio/packaging-v2/exemples/formation-cm-freelance-2027.json`) :
- couverture du site, 16:9 (1600 × 900) : `node design/studio/packaging-v2/generer.mjs formation-couverture <A|B|C> <contenu.json>` ;
- post de lancement 1080 × 1350 : `formation-lancement` ;
- story 1080 × 1920 : `formation-story`.
Les posts de lancement prennent l'identité de la formation, ou C pour une annonce de lancement. Le générateur bloque textes illisibles, chevauchements et sorties de cadre. Aucune promesse de remboursement, aucun nombre de leçons non arrêté.
