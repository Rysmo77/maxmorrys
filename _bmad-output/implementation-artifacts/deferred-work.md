# Travail différé

Objectifs séparés de l'intention « terminer le code natif restant » au titre de la règle
de portée du workflow : un objectif livrable par spécification. Le hors-ligne (téléchargements
+ lecture audio en fond) a été retenu en premier parce que c'est lui qui rallume la majorité
des dix-huit contrôles éteints.

- source_spec: none
  summary: Charger les trois fontes de marque (expo-font) au lieu de retomber sur la police système.
  evidence: Livrable indépendamment — aucune donnée, aucun contrôle, aucun écran ne change de comportement. Séparé du hors-ligne, avec lequel il ne partage ni fichier ni dépendance.

- source_spec: none
  summary: Trancher les notifications (expo-notifications) — les demander vraiment, ou retirer l'écran d'amorce.
  evidence: Décision produit avant d'être du code : brancher le paquet impose une permission Android, une icône de notification et une ligne au formulaire de confidentialité des deux magasins. L'écran `permissions.tsx` est déjà rendu honnête ; il n'y a pas d'urgence technique.

- source_spec: none
  summary: Déverrouillage biométrique (expo-local-authentication) sur `biometrie.tsx`.
  evidence: Dépend de la persistance de session, qui existe désormais, mais ne partage rien avec le hors-ligne. L'écran affiche déjà ce qu'il ne fait pas.

- source_spec: none
  summary: Orientation paysage (expo-screen-orientation) et état du réseau (expo-network).
  evidence: Deux paquets, deux écrans (`plein-ecran`, `hors-connexion`), aucun lien avec le stockage local. `hors-connexion` deviendra utile APRÈS le hors-ligne, mais ne le bloque pas.

## Différés une seconde fois, après investigation (2026-09-04)

- source_spec: none
  summary: Orientation paysage (`expo-screen-orientation`) sur `plein-ecran.tsx`.
  evidence: L'écran fait pivoter un LECTEUR QUI NE LIT RIEN — la vidéo de leçon est un `<iframe>` hébergé ailleurs (voir `constat-hors-ligne.md`). Faire tourner un dégradé statique n'est pas une fonction. À reprendre quand le média sera hébergé, pas avant.

- source_spec: none
  summary: Notifications (`expo-notifications`) — demander la permission et envoyer.
  evidence: Le paquet ne fait que la moitié du travail : il demande une autorisation. Ce qui manque est un SERVEUR QUI ENVOIE, et il n'existe pas. Brancher la demande sans l'envoi produirait une permission accordée pour rien — et une ligne au formulaire Data Safety des deux magasins pour une capacité jamais exercée. `permissions.tsx` et `profil.tsx` sont déjà honnêtes sur ce point depuis la correction du 3 septembre.

## ⛔ Décisions HUMAINES ouvertes par la réécriture Kotlin/Swift (2026-09-05)

Elles ne se tranchent pas depuis le code : chacune a une conséquence commerciale, de marque
ou de conformité magasin. Elles sont listées ici pour être VUES, plutôt qu'enfouies dans les
3 500 lignes des trois spécifications.

- source_spec: spec-ecrans-natif.md § F.1
  summary: ⭐ Nommer le magasin. Le kit affiche le nom du magasin, le prix et un bouton sortant sur QUATRE écrans ; le port React Native l'interdisait par test.
  evidence: Les deux positions sont défendables et incompatibles. Le kit dit l'intention de vente ; le test dit la conformité (App Store 3.1.1, achat de contenu numérique hors application). Le tunnel de paiement a DÉJÀ été supprimé quand l'application a cessé de vendre — c'est le précédent, et c'est la position retenue par défaut. ⚠️ Conséquence assumée : `/formation` et `/club` perdent leur bloc central sans remplacement dessiné. Reprendre cette décision suppose de redessiner ces deux écrans.

- source_spec: spec-ecrans-natif.md § C.4 règle 7
  summary: Le lien profond `/verifier` n'a AUCUN écran dans le kit.
  evidence: Le manifeste et `assetlinks.json` déclarent quatre préfixes ; le kit ne dessine pas d'écran de vérification de certificat. Deux issues : dessiner l'écran, ou retirer le préfixe des DEUX manifestes — ils doivent rester identiques. Position retenue par défaut : DESSINER l'écran, parce que la vérification de certificat est une fonction réelle (le chemin serveur a été réparé le 05/09) et qu'un lien déclaré sans destination s'ouvre en silence dans le navigateur. La destination existe déjà : `navigation/Destinations.kt` → `Verification(code)`.
  ⛔ MESURÉ LE 05/09 — IL MANQUE AUSSI LE SERVEUR. Le web lit `certificate_lookups` DIRECTEMENT dans Firestore (`src/lib/firestore/certificates.ts:38`) ; l'application native ne lit RIEN dans Firestore et ne parle qu'au Worker. Or aucun handler ne sert la vérification, et les 19 vues du contrat exigent TOUTES une session (`session: obligatoire | obligatoire+club | obligatoire+role`) — alors qu'un certificat se vérifie par quelqu'un qui n'a pas de compte, c'est tout son objet. Il faut donc : un niveau `aucune` au vocabulaire de `vues.contrat.json`, un handler public lisant le miroir `certificate_lookups`, et son inscription dans les DEUX listes `MIGRATED`. Lot 4.

- source_spec: spec-ecrans-natif.md § C.5, § F.4
  summary: Le plein écran du lecteur est en paysage, l'activité est verrouillée en portrait.
  evidence: `requestedOrientation` au moment de l'exécution prime sur le manifeste — la contradiction se résout en code, pas en décision. Notée ici pour qu'on ne la « corrige » pas en déverrouillant l'activité entière, ce qui ferait pivoter TOUS les écrans, qui ne sont dessinés qu'en portrait.

- source_spec: —
  summary: ⛔ Le keystore Android vit chez EAS, et son empreinte est déjà PUBLIÉE.
  evidence: `public/.well-known/assetlinks.json` publie l'empreinte du keystore EAS (Build Credentials 8UyPdZw7WS). Construire avec un keystore neuf casserait la vérification des App Links en silence et rendrait le paquet impossible à mettre à jour. Il faut soit l'exporter d'EAS, soit continuer de signer via EAS. Aucune des deux voies n'est engagée.

- source_spec: —
  summary: La lecture audio en fond — l'argument MÊME du virage natif — n'a rien à lire.
  evidence: Les médias ne sont pas hébergés : la vidéo de leçon est une intégration tierce, l'audio est sur Spotify. La décision de ré-hébergement (R2) est prise, le contenu n'est pas déposé. `MediaSession` sur un lecteur qui ne lit rien n'est pas une fonction.

## Constats du groupe Club (06/09/2026) — mesurés, pas tous graves

- source_spec: spec-ecrans-natif.md § A.6
  summary: ⛔ Deux des huit onglets du Club n'ont AUCUN producteur côté serveur.
  evidence: `appClubListe` sert `discussions`, `opportunites` et `membre` (UNE fiche) — pas d'annuaire des membres. Et aucune vue ne sert le digest hebdomadaire. Le kit dessine les deux. Les onglets restent en place — l'ordre de la bande est porteur, l'utilisateur l'apprend par la position — et disent ce qui manque. Les brancher demande DEUX vues serveur de plus, pas du travail d'écran.

- source_spec: —
  summary: « Ajouter à mon agenda » est impossible avec le contrat actuel — et c'était la seule action native GAGNÉE par le portage.
  evidence: `Seance.jour` et `Seance.horaire` arrivent déjà mis en forme en français (« Mardi 12 août », « 18 h »), sans horodatage. Aucun `Intent` d'agenda ne se construit d'une chaîne localisée. Il manque un champ ISO à la vue, pas un bouton à l'écran.

- source_spec: spec-ecrans-natif.md § D
  summary: ⚠️ Les blocages sont invisibles sans abonnement actif — moins grave qu'il n'y paraît.
  evidence: `appClubBlocages` et `bloquerMembre` exigent tous deux un abonnement actif. Un membre dont l'abonnement expire ne peut ni voir ni défaire ses blocages. MAIS ils restent STOCKÉS et reviennent au réabonnement, et pendant l'expiration ils n'ont de toute façon aucun effet puisque le Club est inaccessible. Le seul défaut réel est de confusion : l'écran est atteint depuis le PROFIL, hors du Club, et affiche l'écran verrouillé sur les choix de modération de la personne elle-même.

- source_spec: —
  summary: Les deux phrases de canal du digest sont périmées, en sens contraire.
  evidence: L'une annonce des notifications que rien ne pousse (la permission n'est même pas déclarée) ; l'autre ignore que la plateforme a un canal e-mail depuis le 03/09/2026 (`worker/apps/api/src/lib/email.ts`). Non reprises dans l'écran.

- source_spec: —
  summary: ⚠️ La copie du kit porte des relevés qui ne sont mesurés nulle part.
  evidence: « Sept publications et quarante-et-une réponses », « DEUX SESSIONS », « TROIS MISSIONS » sont écrits dans le kit comme du texte. Sortis de la copie et redescendus dans les compteurs (`Num(null)` → « non relevé ») : un nombre sans source est exactement ce que le dispositif de preuves existe pour empêcher.

## ⛔ Constats du groupe Compte (06/09/2026)

- source_spec: —
  summary: ⭐ Le NOM du titulaire d'un certificat survit à la suppression du compte, et ce n'est déclaré nulle part.
  evidence: `certificate_lookups/{code}` garde `holderName` et n'est PAS dans les onze collections balayées par `deleteUserAccount`. C'est défendable — un certificat effaçable ne prouve rien, et l'employeur qui vérifie doit obtenir une réponse même après fermeture du compte — mais la durée de conservation est ILLIMITÉE et le formulaire de confidentialité des deux magasins la demande. La politique du site dit « vérifiables publiquement via un code unique » sans dire que le nom persiste. Consigné dans `store/confidentialite/inventaire-collecte.md`. **Décision : assumer et l'écrire dans la politique et les deux fiches, ou rendre le miroir effaçable — ce qui change la nature de ce qu'un certificat garantit.**

- source_spec: —
  summary: Les liens légaux de l'application ouvrent toujours les URL françaises.
  evidence: Le site sert un arbre `/en` (`localizeRouteTree`), mais l'application n'a pas de constructeur d'URL sensible à la langue : un anglophone tombe sur le texte français. Les quatre adresses existent bien côté site — c'est la LANGUE qui manque, pas la route.

- source_spec: spec-donnees-natif.md § B.1
  summary: ⚠️ `deleteUserAccount` et `exportUserData` ne sont pas dans le contrat généré.
  evidence: La spécification les compte parmi les 28 callables appelées par le natif ; `Vues.kt` ne les porte pas. Le contrat et la spec divergent — à trancher au moment où l'identification sera branchée, puisque ces deux gestes en dépendent.

- source_spec: —
  summary: ⚠️ Le bouton de connexion Apple du kit est mort par construction sur Android, et sa marque est un emplacement réservé.
  evidence: Le kit le place sous `os === 'ios'`. Et `ds/AppleMark` est un disque plein : les recommandations d'Apple interdisent de redessiner la marque, l'asset officiel est obligatoire avant soumission. À livrer avec la dépendance de connexion tierce — App Store 4.8 exige une option de connexion privée dès qu'une connexion sociale est proposée.

- source_spec: none
  summary: Audit 03/11/2026 P1 — contraste du mode sombre sur les surfaces claires (constats 1, E2, C1) avec contrôle automatique.
  evidence: Scindé de l'audit UI/UX & QA du 03/11/2026 (doc « Audit UI/UX et QA — maxmorrys.me, Edu et Club ») ; traité P1 un par un.
- source_spec: none
  summary: Audit 03/11/2026 P1 — clés i18n brutes dans le devis Commerces et TPE (constat 2) et test anti-clés brutes.
  evidence: Scindé de l'audit UI/UX & QA du 03/11/2026 ; traité P1 un par un.
- source_spec: none
  summary: Audit 03/11/2026 P1 — session partagée entre maxmorrys.me, edu et club, ou avertissement avant changement de domaine (E1).
  evidence: Scindé de l'audit UI/UX & QA du 03/11/2026 ; traité P1 un par un.
- source_spec: none
  summary: Audit 03/11/2026 P1 — parcours Edu sans issue : CTA « Être prévenu·e » et onglet Téléphone (constats 3, 8).
  evidence: Scindé de l'audit UI/UX & QA du 03/11/2026 ; traité P1 un par un.
- source_spec: none
  summary: Audit 03/11/2026 P1 — Club : sessions passées annoncées « à venir », année absente, statut ignoré (C2).
  evidence: Scindé de l'audit UI/UX & QA du 03/11/2026 ; traité P1 un par un.
- source_spec: none
  summary: Audit 03/11/2026 P1 — journal d'audit côté serveur des actions de la console (A1).
  evidence: Scindé de l'audit UI/UX & QA du 03/11/2026 ; traité P1 un par un.
- source_spec: none
  summary: Audit 03/11/2026 P2/P3 — constats restants (4-7, 9-13, E3-E9, C3-C9, M1-M6, A2, W2-W7, X1-X19).
  evidence: Scindé de l'audit UI/UX & QA du 03/11/2026 ; à traiter après les P1.
- source_spec: `_bmad-output/implementation-artifacts/spec-audit-w1-reservation-rdv.md`
  summary: La règle `appointments` borne `type` à 60 caractères mais ne restreint pas ses valeurs à visio|phone|whatsapp.
  evidence: Revue Blind Hunter ; resserrer la règle exige un `firebase deploy --only firestore:rules` manuel.
- source_spec: `_bmad-output/implementation-artifacts/spec-audit-w1-reservation-rdv.md`
  summary: Le recours de l'erreur de réservation (WhatsApp, e-mail) est en texte dans un toast éphémère, pas en liens cliquables.
  evidence: Revue Blind Hunter ; afficher l'erreur dans le formulaire avec liens wa.me/mailto.
- source_spec: `_bmad-output/implementation-artifacts/spec-audit-contraste-mode-sombre.md`
  summary: CoursePlayer.tsx garde un fond `--paper` (l. 570, page entière) et `--paper-2` (l. 533) illisibles en mode sombre ; exclu de la garde `dark-paper-guard`.
  evidence: Fichier exclu car il porte des modifs utilisateur non commitées ; migrer vers `--surface-sheet`/`--surface-band` puis retirer CoursePlayer et RysmoWidget de `EXCLUDED`.
- source_spec: none
  summary: Audit 03/11/2026 — restes hors code après la passe P1-P3 du 03/11 (données en base ou décision humaine).
  evidence: FAQ Firestore promettant l'inscription WhatsApp (n°3) ; article d'infos du Club au vouvoiement (C7, `club_infos`) ; « Session Test » à retirer de la prod (C2) ; slug EN en français et article « matériel vidéo » en double (X6) ; panneaux Chapitres/Transcription vides (X2) ; épisode podcast en double et synchro des vues vidéo (X19) ; 15 réalisations en études de cas (n°7) ; animer le Club (C5) ; 47 brouillons du blog (A2/X4) ; sondes et sauvegardes Infrastructure (X16) ; CSP (X7) ; relances de série produites en double et dans la langue du profil par `worker/apps/api/src/lib/reengagement.ts` (E3) ; ordre de décompte pack/quota gratuit de Prof (W3, choix commercial documenté dans `rysmo-quota.ts`) ; journalisation des écritures de console autres que suppressions et rôles (A1).
- source_spec: none
  summary: Audit 03/11/2026 X16 — AUCUNE sauvegarde automatique de Firestore (vérifié : ni cron d'export dans les Workers, ni export géré GCP — facturation non activée, Functions supprimées). Seul existe un export manuel ponctuel non suivi (`backups/firestore-audit-20261029/`). L'écran Infrastructure le dit désormais.
  evidence: |
    Plan précis (non fait : il faut une ressource nouvelle, et la création de ressources/secrets est hors du mandat de l'agent) :
    1. RESSOURCE À CRÉER — un bucket R2 PRIVÉ dédié : `npx wrangler r2 bucket create maxmorrys-backups` (+ règle de cycle de vie : expiration à 35 jours, `wrangler r2 bucket lifecycle add`). ⛔ NE PAS réutiliser `maxmorrys-lms` (binding `EXPORTS`) : c'est le bucket que `media.maxmorrys.me` sert en lecture publique — un export des `users`/`transactions` y deviendrait lisible à qui devine la clé.
    2. Worker `api` (`worker/apps/api/wrangler.jsonc`) : binding `"r2_buckets": [..., { "binding": "BACKUPS", "bucket_name": "maxmorrys-backups" }]` (aussi dans `env.*`), `BACKUPS?: R2Bucket` dans `src/env.ts`, et un 4e cron `"0 2 * * *"` (avant syncMediaStats de 03:00) routé dans le `scheduled()` existant. Aucun secret nouveau : `GCP_SA_JSON` (déjà posé) lit Firestore.
    3. Handler `src/handlers/backupFirestore.ts` : pour chaque collection clé (`users`, `transactions`, `enrollments`, `club_subscriptions`, `formations`, `blog`, `podcasts`, `videos`, `faq`, `coupons`, `redirects`, `announcements`, `testimonials`, `audit_log`, `settings`, `appointments`, `messages`, `agency_leads`, `engagement_leads`, `club_posts`, `club_events`, `club_sessions`, `club_infos`, `club_challenges`, `club_profiles`), pagination `runQuery`/`listDocuments` par 300, écriture en NDJSON gzip à `firestore/<AAAA-MM-JJ>/<collection>.ndjson.gz`, puis un `manifest.json` (comptes par collection, durée, erreurs). Les sous-collections (`club_posts/*/comments`, `conversations/*/messages`, `users/*/…`) en seconde passe via `collectionGroup`.
    4. Trace lisible par la console : écrire `system/backup_status` { lastRunAt, ok, counts, bytes, manifestKey } (règle : lecture admin, écriture `false` — seul le compte de service écrit). L'écran Infrastructure (`src/pages/admin/AdminInfra.tsx`, carte Sauvegarde) lira ce document au lieu de son état vide.
    5. RESTAURATION TESTÉE (la moitié qui manque toujours) : script `scripts/firestore-restore.mjs --date AAAA-MM-JJ --collection X --project demo-restore` qui rejoue un export dans l'émulateur, + un test d'intégration qui compare les comptes au manifest ; consigner la date du dernier essai dans `system/backup_status.lastRestoreTestAt`.
    Déploiement : `wrangler deploy` du Worker api + `firebase deploy --only firestore:rules` (pour `system/backup_status`).

- source_spec: `_bmad-output/implementation-artifacts/spec-traduction-articles-en.md`
  summary: Le pré-rendu des pages `/en/blog/*` garde le JSON-LD (headline, description, articleBody) et le fil d'Ariane en français, alors que l'anglais stocké (`en`) les fournirait.
  evidence: `worker/apps/site/src/prerender/content.ts` branche blog : `jsonLd.headline = str(post.title)` ; préexistant, `translateMetaToEn` ne les a jamais traduits.
- source_spec: `_bmad-output/implementation-artifacts/spec-traduction-articles-en.md`
  summary: Aucun test ne vérifie que le secours Claude reçoit le délai `timeoutMs` (45 s pour un article).
  evidence: `worker/packages/shared/test/translate.test.ts` ne couvre `timeoutMs` que sur Gemini ; remplacer `delai(config)` par `TIMEOUT_MS` dans `viaClaude` laisse tout vert.
- source_spec: `_bmad-output/implementation-artifacts/spec-traduction-articles-en.md`
  summary: L'étape « Traduction anglaise des articles » du cron 08:00 n'est pas testée telle que câblée dans `scheduled`.
  evidence: aucune étape du cron n'a de test d'intégration ; la retirer laisse tous les tests verts.
