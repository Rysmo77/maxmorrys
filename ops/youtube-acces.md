# Donner à l'équipe l'accès à la chaîne YouTube — pas-à-pas pour Max (une seule fois, ~15 minutes)

Ce que ça permet : lire les statistiques, mettre à jour titres, descriptions, mots-clés, miniatures et playlists, et téléverser des vidéos **en privé**. Aucune vidéo n'est rendue publique par l'équipe : tu publies toi-même dans YouTube Studio. Tu peux retirer l'accès à tout moment (étape 7).

> Fais-le avec le compte Google **propriétaire de la chaîne @maxmorrys-me**.

1. **Créer un projet Google Cloud** — va sur https://console.cloud.google.com/ , en haut « Sélectionner un projet » → « Nouveau projet » → nom : `maxmorrys-youtube` → Créer.
2. **Activer les deux API** — menu « API et services » → « Bibliothèque » → cherche et active **YouTube Data API v3**, puis **YouTube Analytics API**.
3. **Écran de consentement** — « API et services » → « Écran de consentement OAuth » (ou « Google Auth Platform ») → type **Externe** → nom de l'application : `Max-Morrys équipe` → ton adresse e-mail en assistance et en contact → Enregistrer. Dans « Audience » (ou « Utilisateurs test »), **ajoute ton adresse** comme utilisateur test. Laisse l'application en mode « Test » : pas besoin de vérification Google pour ton propre usage.
4. **Créer les identifiants** — « Identifiants » → « Créer des identifiants » → « ID client OAuth » → type **Application de bureau** → nom : `equipe-youtube` → Créer → **Télécharger le JSON**. Renomme le fichier `youtube-client.json` et place-le dans le dossier `~/.config/maxmorrys/` de ton Mac (crée le dossier s'il n'existe pas). Ce fichier ne va jamais dans le dépôt.
5. **Autoriser** — dans le Terminal du Mac :
   ```
   cd /Users/macbookair/maxmorrys.me-main && node scripts/growth/youtube.mjs auth
   ```
   Ouvre le lien affiché, choisis le compte de la chaîne. Google prévient que l'application n'est pas vérifiée : clique « Continuer » (c'est la tienne). Coche les autorisations → Continuer. Le Terminal affiche « ✔ autorisation enregistrée ».
6. **Vérifier** — `node scripts/growth/youtube.mjs chaine` doit afficher le nom de la chaîne et ses chiffres. Dis « c'est fait » à Claude.
7. **Retirer l'accès** (si tu le souhaites un jour) — https://myaccount.google.com/permissions → `Max-Morrys équipe` → Supprimer l'accès.

À savoir :
- En mode « Test », Google peut demander de refaire l'étape 5 environ toutes les semaines ; si c'est gênant, on publiera l'application (vérification légère, sans audit, pour un usage personnel).
- Google indique que les vidéos téléversées par un projet non audité peuvent être verrouillées en privé : ce n'est pas un problème ici, l'équipe téléverse toujours en privé et tu publies toi-même.
