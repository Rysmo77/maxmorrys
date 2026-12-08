# Musiques du studio vidéo — licences

Seules des pistes à licence **vérifiée sur la page source** entrent ici (champ « License(s) » de la page OpenGameArt). Vérifié le 29/11/2026 pour toutes les pistes ci-dessous.

| Fichier | Titre · auteur | Source | Licence | Durée |
|---|---|---|---|---|
| `hella-bumps.mp3` | « Hella Bumps » · The Cynic Project (cynicmusic) | https://opengameart.org/content/hella-bumps-menu-music | **CC0** (domaine public, champ « License(s) : CC0 » de la page) | 23,4 s |
| `lofi-chill.mp3` | « Chill Lofi Inspired » · omfgdude | https://opengameart.org/content/chill-lofi-inspired | **CC0** | 45 s (extrait), 105 BPM — lo-fi |
| `funky-house.mp3` | « Funky House » · Of Far Different Nature | https://opengameart.org/content/funky-house | **CC0** | 45 s (extrait), 128 BPM — house / électro douce |
| `a-chill-fever.mp3` | « A Chill Fever (loopable) » · Pro Sensory | https://opengameart.org/content/a-chill-fever-loopable | **CC0** | 45 s (extrait), 130 BPM — électro chill |
| `feel-good-island.mp3` | « Feel Good Island Loop » · AntumDeluge | https://opengameart.org/content/feel-good-island-loop | **CC0** (double licence CC0 / OGA-BY 3.0 : on utilise la CC0) | 45 s (extrait), 128 BPM — tropical, solaire |
| `tropical-loop.mp3` | « Tropical Loop » · wipics | https://opengameart.org/content/tropical-loop | **CC0** | 17,8 s (boucle), 111 BPM — tropical |
| `darbuka-delight.mp3` | « Darbuka Delight » (blow the day with a darbuka) · adiutorium | https://opengameart.org/content/darbuka-delight | **CC0** (champ « License(s) : CC0 » de la page) | 7,8 s, bouclée par le rendu |

CC0 : aucune attribution exigée, usage commercial permis. On cite quand même l'auteur ici, par
courtoisie et pour la traçabilité. Une piste dont la licence n'est pas vérifiable sur sa page
n'entre pas (FreePD, source envisagée, a fermé en 2025 ; la licence Pixabay n'est pas CC0 et
son téléchargement exige un compte).

Le rendu mixe la piste bas (volume 0,3), avec un fondu d'entrée de 0,3 s et un fondu de sortie
d'1,5 s ; `--sans-musique` revient à la piste muette. La musique proposée par Instagram au
moment de publier peut toujours la remplacer.

## Ambiances par axe (recettes de `video-motion.md`)

| Piste | Ambiance | Axes conseillés |
|---|---|---|
| `hella-bumps` | rythmée, nerveuse | Ton argent, Décryptage, alertes |
| `funky-house` | énergique, positive | Astuce, Erreur, Offre (commerces) |
| `a-chill-fever` | électro chill | Mythe ou réalité, Le mot du digital, Offre (Club, Rysmo) |
| `lofi-chill` | calme, studieuse | Coulisses, Cercle, apprenants |
| `feel-good-island` / `tropical-loop` | solaire, tropicale | Scène de quartier, commerçants |

Aucune piste afrobeat ou amapiano à licence CC0 vérifiable n'a été trouvée le 29/11/2026 :
la piste tropicale est le plus proche. Les sons tendance d'Instagram (licence intégrée à
l'appli, ni téléchargeables ni utilisables par l'API) passent par la publication manuelle de
Max (`Son_Tendance`, docs/growth-kb/13-studio-video.md).

Tempo de chaque piste : `<nom>.json`, mesuré par `python3 design/studio/tempo.py <piste>.mp3`.
