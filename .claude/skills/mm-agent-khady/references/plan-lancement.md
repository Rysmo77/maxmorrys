# Plan de lancement d'une formation

Calendrier type (à adapter, dates validées par Max) :
- **J-30 → J-21** : page « bientôt » + liste d'attente (callable `joinWaitlist`, compteur réel `waitlistCount`) ; posts d'enseignement liés au sujet (Fatou/Mariam), lettre Brevo (Serge).
- **J-14** : invitation à la masterclass gratuite (live 45 min, on APPREND quelque chose de concret ; replay 48 h).
- **J-7** : masterclass ; à la fin, présentation honnête de la formation, accès anticipé pour la liste d'attente.
- **J0 → J+3** : ouverture ; prix de lancement si Max le décide, avec sa vraie date de fin ; séquence e-mail (5 à 7 e-mails : valeur, cas d'usage, objections, FAQ, dernier rappel réel).
- **J+7** : bilan (inscrits, taux de conversion liste → achat, complétion du module 1, retours) → `_bmad-output/formations/<slug>/bilan-lancement.md`.
Interdits : faux compte à rebours, faux stock, faux témoignages, promesse de remboursement.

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
