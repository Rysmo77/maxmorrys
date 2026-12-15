# 16 — Podcast : benchmark, formats, paramétrage (15/12/2026)

> Équipe : `mm-agent-seynabou` (productrice & showrunner), `mm-agent-malick` (recherche & écriture audio), `mm-agent-ramatou` (habillage sonore, pochettes & clips) ; renforts Kader (clips animés), Omar (diffusion), Sékou (lien avec la chaîne YouTube, `15-youtube.md`). Party : `studio-podcast`.
> Demande de Max (15/12/2026) : une équipe force de proposition, des formats variés, être parmi les meilleurs en 2027.

## 0. L'existant (vérifié le 15/12/2026)

- **Une émission Spotify existe déjà** : show `5WV1QSOWsOBZoddNyPxwjc` (lu par `worker/apps/api/src/lib/media-sync.ts`). Épisode connu : « 5 tendances Marketing Digital en Afrique en 2025 » (février 2025), le même sujet que la vidéo YouTube la plus engageante. Rien de publié depuis.
- `podcastPlatform` vaut `null` dans `src/lib/brand/company.ts` : le site n'annonce aucune plateforme d'écoute tant qu'on ne la renseigne pas.
- ⚠️ À corriger côté site (hors de l'équipe, à faire par un chantier code) : la page /podcasts promet « un nouvel épisode chaque semaine » (`media.json`, `heroText`, `subscribeText`, `episodesEyebrow`) — promesse de cadence fausse aujourd'hui ; un bloc « Ils adorent le podcast » (témoignages) à vérifier ; `/podcast.xml` déclare comme `enclosure` une page `open.spotify.com` au lieu d'un fichier audio (flux invalide pour Apple Podcasts).

## 1. Benchmark (sources consultées le 15/12/2026 ; chiffres de tiers, non audités)

| Émission | Format | Ce qui la fait marcher | Source |
|---|---|---|---|
| The Diary of a CEO (Steven Bartlett) | Longues interviews filmées (1 h 30 – 2 h), vidéo d'abord | Une chaîne de clips séparée (> 2 M d'abonnés selon une étude de cas) ; par épisode, bande-annonce, ~10 Shorts, extraits de 3 et 10 min (estimation d'un analyste) ; clips avec arc narratif et accroche immédiate ; miniatures et titres testés à grande échelle ; une personne dédiée à l'expérimentation | [Opus](https://opus.pro/how-doac-scaled-to-2m-subscribers-using-opuslip), [Callum McDonnell](https://callummcdonnell.substack.com/p/exposing-big-podcast-marketing-secrets), [Nathan Barry Show](https://thenathanbarryshow.transistor.fm/episodes/grace-miller), [journalism.co.uk sur les bandes-annonces](https://www.journalism.co.uk/doacs-anthony-smith-on-creating-podcast-trailers/) ; critique : [Mediaweek](https://mediaweek.com.au/podcasts-2/diary-of-a-ceo-clickbait-fear-podcast-thumbnails) |
| Génération Do It Yourself (Matthieu Stefani) | Longues interviews d'entrepreneurs (≈ 1 h à 2 h 30) | Invités de premier plan, préparation par une équipe (fiches d'invité), régularité, notoriété construite par l'invité suivant ; 700 000 à 1 M d'écoutes par mois selon des sources de 2023-2024 | [Maddyness](https://www.maddyness.com/2024/06/24/emmanuel-macron-les-coulisses-de-generation-do-it-yourself/), [Podnews](https://podnews.net/podcast/1209142994), [Ausha](https://podcast.ausha.co/l-academie-du-podcast-avec-marco-bernard-formateur-en-podcasting/comment-attirer-250000-auditeurs-par-mois-sur-le-podcast-generation-do-it-yourself-avec-mon-invite-matthieu-stefani) |
| My First Million, The Game (Hormozi) | Duo qui brainstorme des idées business ; solo expert court | Un format reconnaissable, une promesse nette (idées, méthodes), des épisodes découpés en dizaines de clips | connaissance générale — à revérifier avant de citer un chiffre |
| Afrique francophone : Entrepreneur State of Africa, Investir au Pays (Philippe Simo), Afropod, AgriStories (Fondation Mastercard) | Interviews d'entrepreneurs, vidéo sur YouTube | Le terrain africain et les parcours concrets ; Investir au Pays est d'abord une chaîne YouTube (plus de 370 000 abonnés selon un guide de 2026) | [Erooamba, guide 2026](https://erooamba.com/posts/meilleurs-podcasts-entrepreneuriat-afrique-2026), [Podnews](https://podnews.net/podcast/ib83o), [Fondation Mastercard](https://mastercardfdn.org/fr/podcast-agristories/), [Adweknow](https://adweknow.com/?p=33249) |
| Spotify (règles de la plateforme) | — | Page d'émission claire et cherchable ; chapitres manuels dans la description (« (00:00) Intro ») ; vignette vidéo lisible ; clips courts dans Spotify pour la découverte ; vidéo-podcast mis en avant | [Playbook d'optimisation](https://creators.spotify.com/resources/download-the-optimization-playbook), [Chapitres](https://support.spotify.com/us/creators/article/creating-and-managing-chapters/), [Clips](https://creators.spotify.com/resources/spotify-clips-drive-discovery), [Vidéo-podcast](https://creators.spotify.com/resources/grow/video-podcast), [Bande-annonce](https://support.spotify.com/creators/article/trailer-tips/) |

## 2. Ce qu'on adopte

1. **Vidéo d'abord quand c'est possible** : un vidéo-podcast se publie sur Spotify ET sur YouTube (playlist « Podcast » de @maxmorrys-me), l'audio part partout ailleurs. Décision à prendre par Max (carte « vidéo-podcast »).
2. **Chaque épisode produit 3 à 5 clips verticaux** (accroche immédiate, sous-titres) : c'est le moteur de découverte, pas l'épisode entier.
3. **Une promesse claire et un format reconnaissable** par émission ; plusieurs formats, mais toujours sous le même nom.
4. **Les invités font venir les auditeurs des invités** : une interview par mois avec un entrepreneur ou une entrepreneuse d'Afrique francophone qui construit vraiment, préparée par fiche.
5. **Page d'émission travaillée** (description cherchable, catégories, bande-annonce, chapitres) et **packaging testé** (titres, vignettes), sans titres anxiogènes ni putaclic (la critique faite à DOAC).
6. **La régularité avant le volume** : un rythme qu'on tient toute l'année.

## 3. Formats proposés

| Format | Promesse | Structure | Durée | Fréquence | Ce que Max fait |
|---|---|---|---|---|---|
| **Le solo de Max** | Une méthode ou une tendance expliquée simplement, applicable cette semaine | accroche, 3 parties, ce que tu retiens, un appel à l'action | 15-25 min | 2/mois | enregistre seul (script de Malick en appui) |
| **Ceux qui construisent** (interview) | Le parcours d'un entrepreneur africain, ses erreurs, ses chiffres, ce qu'il ferait aujourd'hui | présentation, 12 questions, 5 relances, le conseil final | 40-60 min | 1/mois | reçoit l'invité (présentiel ou à distance) |
| **Le débrief** (actu) | L'actu digitale, IA et business du mois décryptée en duo | 3 sujets, avis contradictoires, « ce que ça change pour toi » | 20-30 min | 1/mois (plus tard) | enregistre avec un co-animateur ou un invité régulier |
| **La série documentaire** (voix off) | Une histoire vraie racontée (une marque africaine, une campagne, un pivot) | narration en épisodes de 12-15 min, archives sourcées, habillage sonore | 3-4 × 12-15 min | 1 série/trimestre | lit la voix off (texte de Malick) |
| **Tu demandes, je réponds** | Les vraies questions des auditeurs (messages, Rysmo, commentaires) | 5 questions, réponses directes | 10-15 min | ponctuel | enregistre seul |

**Rythme de départ recommandé : 2 épisodes par mois** (un solo et une interview, ou deux solos), puis 3 par mois à partir du 2e trimestre si la régularité tient. C'est ce que montre l'existant : rien n'a été publié depuis février 2025 ; la priorité est de tenir.

**Articulation** : un épisode = un article de blog (Omar), un carrousel, 3-5 clips (Ramatou, Kader), une lettre. Le solo peut reprendre le sujet d'une capsule YouTube (en plus long) ou l'inverse : Sékou et Seynabou coordonnent leurs calendriers pour ne jamais sortir deux fois la même chose la même semaine.

## 4. Pochette et habillage

Pochette 3000×3000 lisible à 300 px, charte DS produit (directions A Éditorial ou D Carnet), photo réelle de Max ou version typographique — rendu : `node design/studio/podcast/pochettes.mjs`. Générique de 5 à 8 s et virgules à licence vérifiée (`design/studio/musique/CREDITS.md`).

## 5. Accès et paramétrage Spotify : ce qui est possible

- **Spotify for Creators n'a pas d'API publique de mise en ligne** : la publication d'un épisode se fait à la main par Max, dans l'application ou le site Spotify for Creators. L'équipe prépare tout (fichier audio ou vidéo, titre, description avec chapitres, vignette) dans `_bmad-output/podcast/episodes/<n>/`.
- **Le flux RSS** de l'émission (fourni par Spotify for Creators, ou par un hébergeur si on en change) se soumet une fois à Apple Podcasts, Deezer, Amazon Music et YouTube ; les épisodes suivent seuls.
- **Statistiques** : consultables dans Spotify for Creators ; Max les exporte chaque mois pour l'équipe (`_bmad-output/podcast/stats/`).
- **Le site** lit déjà les épisodes Spotify (`media-sync.ts`) ; le jour de la relance, renseigner `podcastPlatform` dans `src/lib/brand/company.ts`.

### Pas-à-pas pour Max (une fois)
1. Se connecter sur creators.spotify.com avec le compte qui détient l'émission existante (ou en créer une si l'ancienne ne convient plus).
2. Paramètres de l'émission : nom choisi (carte Telegram), description (proposée par Seynabou), catégories Business › Marketing et Business › Entrepreneuriat, langue français, pochette 3000×3000.
3. Publier la bande-annonce (conducteur fourni).
4. Récupérer le lien RSS de l'émission (Paramètres › Disponibilité) et le soumettre à Apple Podcasts Connect, YouTube Studio (Contenu › Podcasts › flux RSS, si on choisit l'audio sur YouTube) et Deezer.
5. Pour chaque épisode : téléverser le fichier préparé, coller titre et description (chapitres inclus), choisir la vignette, programmer la date.

## Identité visuelle retenue le 15/12

Carte 150 : Max a retenu trois concepts **hors charte réseaux** : **A** aplat bleu + portrait N&B, **B** papier crème + titre orange, **C** titre fluo sur le visage.
- **Pochette d'émission : une seule**, choisie par Max (carte dédiée), puis figée.
- **Vignettes d'épisode : rotation** A interview · B solo · C débrief/actu.
Production : `node design/studio/packaging-v2/generer.mjs podcast-pochette|podcast-episode <A|B|C> <contenu.json>` (3000 × 3000, vérifiée à 300 px). Remplace le § 4 pour le visuel.
