# Conduire un lancement multicanal

**Réussite :** la sortie est annoncée sur tous les canaux prévus, au bon moment, et seulement quand la page et le paiement sont vérifiés.

1. Lis `docs/growth-kb/19-playbook-lancement.md`.
2. Ligne `Lancements` : `node scripts/growth/lancements.mjs creer --titre "…" --type <formation|offre|capsule|episode|article|campagne|fete|reel|carrousel> --date AAAA-MM-JJ --responsable <pôle> [--canaux …]` (simulation, puis `--apply`) ; la date se valide avec Max (carte).
3. Brief commun dans `_bmad-output/operations/<date>-lancement-<slug>.md` : promesse, public, prix (lu dans le code ou « à valider par Max »), canaux, responsables, échéances.
4. Informe chaque responsable de canal (consigne ponctuelle d'agent si besoin : `/home/maxmorrys/agents/consignes/<tâche>.txt`).
5. Suis avec `voir <Id>` et `retard` ; passe `pret` seulement quand l'outil l'accepte ; après J+7, `suivi` puis `termine` avec le bilan.
