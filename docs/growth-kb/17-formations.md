# 17 — Formations en ligne : benchmark, règles, catalogue (15/12/2026)

> Équipe : `mm-agent-rokhaya` (direction de l'académie), `mm-agent-modou` (production), `mm-agent-khady` (lancements et ventes), avec `mm-agent-adjoa` (rédaction des leçons) et `mm-agent-josiane` (accompagnement). Salle : `studio-formations`.
> Décision de Max (15/12/2026) : une équipe proactive pour que l'académie Max-Morrys soit parmi les meilleures en 2027.
> Les chiffres ci-dessous viennent surtout de **vendeurs de plateformes** (ils ont intérêt à certains résultats) : on les lit comme des ordres de grandeur, jamais comme des promesses.

## 1. Ce que font les meilleurs (benchmark daté)

| Sujet | Ce qu'on observe | Source (consultée le 15/12/2026) |
|---|---|---|
| **Complétion selon le format** | Sur 27 156 cours, les cohortes programmées finissent à 53,4 % en moyenne, contre 41,9 % pour l'auto-formation en accès libre et 42,9 % pour le contenu « goutte à goutte ». Étude observationnelle, publiée par un vendeur d'outils de cohortes. | [Ruzuku, étude complétion](https://www.ruzuku.com/learn/articles/cohort-vs-self-paced-completion-study) |
| | Des vendeurs annoncent 85-95 % en cohorte et 3-15 % en auto-formation ; aucune source vérifiable donnée. À ne pas citer. | [Disco](https://disco.co/the-learning-community-playbook-access), [Circle](https://circle.so/fr/blog/cohort-based-courses) |
| | Étude MIT citée : passer d'un cours rythmé par l'enseignant à l'auto-formation a fait baisser la complétion de 6 points et la réussite de 10. Le dénominateur (inscrits, actifs, payants) change tout. | [Rework, cohorte vs auto-formation](https://resources.rework.com/libraries/edtech-growth/cohort-based-vs-self-paced-learning) |
| **Cohortes « expert »** | Maven : cours en cohortes à dates fixes mêlant ateliers live, vidéos, lectures et projets ; formats « Classic », « Weekend Seminar », « Hybrid » ; prix souvent 800-2 500 $. | [Maven, formats](https://help.maven.com/en/articles/8178672-course-formats), [revue 2026](https://skillscouter.com/maven-review/) |
| **Créateur à forte audience** | Ali Abdaal (Part-Time YouTuber Academy) : programme live de 4 semaines en cohortes, système, modèles et checklists ; prix affichés entre 849 et 995 $, une offre « accélérateur » à 4 995 $ ; la dernière page annonce « la dernière cohorte live ». | [aliabdaal.com, académie](https://aliabdaal.com/courses/part-time-youtuber-accelerator/) |
| **Prix moyens (international)** | Podia, sur 130 000+ cours : prix moyen 137 $, premier cours moyen 157 $, médian 89 $. Ruzuku : médiane 110 $, moyenne 416 $. | [Podia](https://podia.com/articles/how-much-should-you-charge-for-your-online-course), [Ruzuku](https://www.ruzuku.com/learn/articles/online-course-statistics) |
| **Lancements** | Modèle « Product Launch Formula » (Jeff Walker) : pré-prélancement, prélancement (contenu gratuit de valeur), lancement, après-lancement. Ordres de grandeur webinaires (tiers) : 40-56 % des inscrits viennent ; achat 3-5 % sur audience froide, 5-10 % sur une liste chaude. | [systeme.io, résumé PLF](https://systeme.io/blog/product-launch-summary), [calculateur systeme.io](https://systeme.io/free-tools/webinar-attendance-calculator/), [ClickMeeting](https://blog.clickmeeting.com/webinars-that-convert) |
| **Francophone** | SchoolMaker vend la « formation avec résultats » : parcours structuré, accompagnement, communauté intégrée ; Systeme.io mise sur le marketing tout-en-un (plan gratuit : 1 formation, 2 000 contacts). | [SchoolMaker](https://schoolmaker.com/fr), [comparatif SchoolMaker / Systeme.io](https://www.schoolmaker.com/fr/alternatives/systeme-io) |
| **Afrique francophone** | Peu de chiffres publics de résultats. Repères : Bakeli (Sénégal), Etudesk (Côte d'Ivoire, étude EdTech UEMOA pour la Fondation Mastercard), projet D-CLIC passé à l'échelle en 2025 via une plateforme en ligne ; 3e conférence EdTech UEMOA à Dakar en 2026. | [ITC, Etudesk et Bakeli](https://www.intracen.org/es/node/357948), [Étude EdTech UEMOA](https://mastercardfdn.org/wp-content/uploads/2024/10/Approved_FR_WAEMU_Edtech_Study_Final.pdf), [AllAfrica, EdTech UEMOA 2026](https://fr.allafrica.com/stories/202612030113.html) |

**Pas de chiffre fiable trouvé** sur la durée idéale d'une leçon (les « vidéos de moins de 10 minutes » circulent sans source primaire) : on garde notre règle de terrain, 3 à 7 minutes par leçon, une mission par leçon.

## 2. Ce qu'on adopte (et ce qu'on écarte)

1. **Hybride « à vie + cohorte de lancement »** : chaque formation se vend en accès à vie, et s'ouvre par une **cohorte de lancement de 4 semaines** (dates fixes, 1 live par semaine avec Max, groupe d'entraide). La cohorte vise la complétion ; l'accès à vie, la vente continue. Les sessions live s'appuient sur les 2 lives mensuels du Club quand c'est possible.
2. **Leçons courtes, mission par leçon, preuve par mission** (déjà la doctrine d'Adjoa) ; quiz par module ; certificat délivré par le serveur à la complétion réelle (`certificates.ts`).
3. **Lancement en 4 temps** : liste d'attente (callable `joinWaitlist`, compteur réel `waitlistCount` = seule preuve sociale chiffrée permise) → masterclass gratuite qui apprend vraiment quelque chose → ouverture 72 h (prix de lancement seulement si Max le décide, vraie date de fin) → bilan à J+7.
4. **Bêta payante réduite** : 15-20 premiers apprenants à un prix de bêta, en échange de retours écrits — c'est la seule façon d'obtenir des témoignages RÉELS (accord écrit) avant de les afficher.
5. **Prix** : nos repères internationaux (≈ 90-140 $ pour un premier cours) ne s'appliquent pas tels quels au pouvoir d'achat ouest-africain ; on part des prix déjà affichés (25 000 F et 55 000 F, à relire dans Firestore), −20 % Club, Wave / Orange Money / carte. Toujours 3 options à Max.
6. **Écartés** : les témoignages ou chiffres de « réussite » sans preuve, les comptes à rebours factices, les cohortes à 800 $ (hors marché), toute promesse de remboursement ou de garantie (CGV art. 6).

## 3. Diagnostic des 2 formations existantes (Firestore, 15/12/2026)

| | Community Manager Freelance en Afrique | Automatisation WhatsApp Business |
|---|---|---|
| Niveau | débutant | intermédiaire |
| Structure | 5 modules, **20 leçons** (8 vidéos, 4 textes, 4 quiz… + 5 missions) | 5 modules, **37 leçons** (27 vidéos, 5 quiz, 5 missions) |
| Contenu | **100 % vide** (0 caractère) | **100 % vide** |
| Leçon gratuite | 1 (M1 L1) | 1 (M1 L1) |
| Défauts | titre « C'est quoi un CM en 2024 ? » daté ; aucun module IA alors que c'est l'outil n°1 d'un CM en 2026 | M3 « installer une application d'auto-réponse » et « Éviter le bannissement » : sujets à risque (outils tiers, règles Meta changeantes) ; 37 leçons = gros tournage ; univers « fondamentaux commerçants », minoritaire dans la nouvelle ligne |
| Charge estimée | ≈ 20 h de production agents + **2 sessions de tournage de 3 h** pour Max | ≈ 35 h agents + **4 sessions de 3 h** |
| Verdict | **À finir en premier**, avec une légère refonte (2026 + un module IA) | Après, refondue et resserrée (≈ 22-25 leçons) |

Ce qui manque pour ouvrir à la vente (les deux) : contenu de toutes les leçons, vidéos et transcriptions, quiz, missions avec exemples, page de vente, test du module 1 sur 5 apprenants réels, réponses types de Josiane, validation du prix par Max. Détail : `_bmad-output/formations/2026-12-15-diagnostic.md`.

## 4. Catalogue proposé 2027 (EN PROJET — rien n'est publié, prix indicatifs à valider par Max)

Version 2 du 15/12/2026, **révisée selon les tendances** à la demande de Max (« vraiment tendance, besoins actuels, contexte africain ») : `_bmad-output/formations/2026-12-15-catalogue.md` — 5 formations du socle choisi par Max (carte 124) + 4 nouvelles (vidéo courte avec l'IA et CapCut, automatisation IA, freelance international en devises, produits numériques) ; « Personal branding LinkedIn » retirée faute de demande mesurée ; pas de formation TikTok Shop (non ouvert en Afrique au 15/12/2026). Calendrier en **2027** (la v1 disait 2026 par erreur).

## 5. Demande réelle : la règle et le protocole (15/12/2026)

- **Règle d'entrée** : une formation n'entre au catalogue qu'avec **au moins 2 signaux de demande** (un mesuré, un publié), **un angle africain concret** (mobile d'abord, data chère, FCFA, mobile money, cas locaux) et **un résultat professionnel mesurable** (« à la fin tu sais / tu peux facturer… »).
- **Protocole mesuré** : saisie semi-automatique Google (web) et YouTube, `hl=fr`, `gl=sn` et `gl=ci`, sur une liste fixe de requêtes ; données brutes datées dans `_bmad-output/formations/signaux/`. À refaire avant chaque production et chaque année.
- **Constat du 15/12/2026** (détail et sources : `_bmad-output/formations/2026-12-15-demande-tendances.md`) : demande la plus vive = **l'IA pour gagner de l'argent** (Claude et ChatGPT nommés), puis freelance (Fiverr, montage vidéo), vidéo courte (CapCut + IA), sites avec l'IA, vente en ligne locale (WhatsApp, Facebook, Chariow, Jumia) ; forte recherche « gratuite avec certificat » → porte d'entrée gratuite certifiante. Rapports : WEF 2025 (IA n°1), Upwork 2026 (IA +109 %, vidéo IA +329 %, prime IA +34 %/h), Fiverr 06/2026 (vidéo IA +278 %, Claude Code +938 %). Concurrent le plus visible : CM Freelance en ligne à 100 000 F (Kolonell, Dakar).

## Identité visuelle retenue le 15/12

Hors charte réseaux. **Une identité par formation**, tenue sur toutes ses pièces :
- **A, masterclass N&B** → formations premium ou longues (ex. CM Freelance 2027) ;
- **B, aplat orange + portrait souriant + manuscrit** → formations grand public ou courtes ;
- **C, cinéma néon** → lancements, masterclasses gratuites, cohortes.

Pièces, toutes depuis un même JSON (`design/studio/packaging-v2/exemples/formation-cm-freelance-2027.json`) :
- couverture du site, 16:9 (1600 × 900) : `node design/studio/packaging-v2/generer.mjs formation-couverture <A|B|C> <contenu.json>` ;
- post de lancement 1080 × 1350 : `formation-lancement` ;
- story 1080 × 1920 : `formation-story`.
Les posts de lancement prennent l'identité de la formation, ou C pour une annonce de lancement. Le générateur bloque textes illisibles, chevauchements et sorties de cadre. Aucune promesse de remboursement, aucun nombre de leçons non arrêté.
