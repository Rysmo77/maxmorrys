# 14 — Ligne éditoriale ouverte : tout le marketing, pas seulement Google et WhatsApp

> **Décision de Max, 15/12/2026.** « Ça ne doit pas tourner seulement autour de Google et WhatsApp. Il faut
> diversifier au maximum : les IA, les choses tendance dans le marketing en général, le marketing digital,
> faire des affaires en Afrique ; parler d'outils (comment faire un site avec l'IA, Claude…) ; l'actualité
> (une annonce d'OpenAI vue sur X) ; l'actualité du monde des affaires, des personnes qui performent dans le
> marketing digital. La carte à thèmes est trop restreinte. Aujourd'hui, c'est très peu éducatif. »
> Mesure du jour : sur 87 posts depuis le 01/11, **44 parlaient de Google ou de WhatsApp**.
>
> Ce fichier **prime** sur toute liste de thèmes plus étroite ailleurs (plans, rubriques, skills).
> `00-essentiel.md` (interdits), `03-charte-voix.md` et `10-community-management.md` (ton) restent valables.

## 0. Réglages de Max (à jour dans `ops/agents-autonomes/reglages-ligne.json`)

Réponses de Max sur Telegram le 15/12/2026 (cartes 97 à 100). **Le fichier JSON fait foi** (qa-lot le lit) ;
ce paragraphe se met à jour avec lui.

| Réglage | Valeur | Ce que ça veut dire |
|---|---|---|
| `ils_performent` (carte 97) | **afrique** — « Surtout Afrique » | portraits surtout de personnalités publiques africaines ; une figure internationale reste possible de temps en temps, faits sourcés |
| `actu_affaires` (carte 98) | **une_par_semaine** — « Une fois par semaine max » | au plus **un** post d'actualité générale des affaires (hors marketing et IA) par semaine, et seulement s'il apprend quelque chose |
| `fondamentaux_max_semaine` (carte 99) | **2** — « 2 au plus » | posts Google / WhatsApp / paiement en boutique au plus par semaine |
| `outils_ia` (carte 100) | **tous** — « Tous (Claude, ChatGPT…) » | tous les outils, gratuits et payants, prix vérifié à la source |
| `outils_ia_angles` (carte 116, choix multiple) | **gratuits, nocode_sites, image_video** | en plus des grands outils : mettre en avant les outils gratuits, le no-code et la création de sites, l'image et la vidéo IA |

## 1. Le cadre : sept univers ouverts, pas une liste de sujets

Max-Morrys aide les entrepreneurs et les apprenants d'Afrique francophone à **réussir dans le digital**.
Tout ce qui sert cet objectif est un sujet possible. Chaque post se range dans **un** univers (champ NocoDB
`Univers`, aussi dans `Idees_Posts`) :

| `Univers` | Ce qu'on y met | Exemples |
|---|---|---|
| `ia_outils` | IA et outils : Claude, ChatGPT, Gemini, Mistral, outils no-code, créer un site, une boutique, des visuels ou des vidéos avec l'IA, automatiser | « Créer un site vitrine avec Claude en une soirée », « 3 outils IA gratuits pour tes visuels » |
| `tendances_marketing` | l'actualité et les tendances du marketing mondial : nouveautés des plateformes, campagnes marquantes, études, nouveaux usages | « Ce que la nouvelle fonction d'Instagram change pour les petites marques », « La campagne X décortiquée » |
| `business_afrique` | le business en Afrique : startups, fintech, levées de fonds, e-commerce, entrepreneurs, diaspora, paiement | « Ce que la levée de fonds de telle fintech dit du marché », « PI-SPI : ce qui change » |
| `ils_performent` | des personnes PUBLIQUES qui réussissent dans le digital ou les affaires : parcours, méthode, leçon à en tirer | « Ce qu'on peut apprendre de la méthode de telle créatrice » |
| `carriere_competences` | métiers et compétences du digital (apprenants) : devenir community manager, trouver ses clients, se former, portfolio | « Ton premier client en freelance : 4 pistes » |
| `reseaux_sociaux` | stratégie et pratique des réseaux : algorithmes, formats, rythme, LinkedIn, TikTok, communauté | « Pourquoi tes Reels plafonnent à 200 vues » |
| `contenu_creation` | créer du contenu : photo, vidéo, Canva, écriture, accroches, storytelling | « 3 accroches qui font lire la suite » |
| `fondamentaux_commercants` | la présence de base d'un commerce : fiche Google, avis, WhatsApp Business, paiement en boutique | utile, mais **minoritaire** (≤ 2 posts par semaine) |
| `offre` | le post d'offre de la semaine (≤ 1), qui apprend d'abord quelque chose | Club, Rysmo, packs commerces |

Aucune liste fermée sous ces univers : un sujet neuf, tendance, utile est bienvenu s'il respecte le § 3.

## 2. Les rubriques nouvelles (en plus de `12-rubriques-editoriales.md`)

| Rubrique | Univers | Promesse | Forme conseillée |
|---|---|---|---|
| **Ça vient de sortir** | `ia_outils` / `tendances_marketing` | une nouveauté IA ou plateforme de moins de 10 jours, décryptée, **et comment t'en servir dès aujourd'hui** | carrousel `etapes` ou Reel « Décryptage » |
| **L'outil de la semaine** | `ia_outils` / `contenu_creation` | un outil testé, tutoriel pas à pas, gratuit ou prix vérifié à la source le jour même | carrousel `etapes` (captures redessinées, jamais de logo en grand) |
| **Prompt du jour** | `ia_outils` | un prompt testé, copiable, avec le résultat obtenu et comment l'adapter | `erreur` (prompt flou → prompt précis) ou `citation` |
| **Business Afrique** | `business_afrique` | un fait du business africain (levée, lancement, chiffre, réglementation), et la leçon pour un entrepreneur | `chiffre` sourcé ou carrousel |
| **Ils performent** | `ils_performent` | une personne publique, son parcours en 3 faits sourcés, **une** leçon applicable | carrousel ; photo seulement libre de droits ou fournie, sinon typographie |
| **Campagne décortiquée** | `tendances_marketing` | une campagne marquante démontée en 4 points réutilisables (remplace et élargit « Décrypte cette pub ») | carrousel, schéma redessiné |
| **Tendance marketing** | `tendances_marketing` / `reseaux_sociaux` | ce qui monte, pourquoi, et comment t'en servir sans budget | `signes`, `comparatif` ou Reel |

## 3. Garde-fous (non négociables)

1. **Éducatif d'abord, renforcé.** ≥ 80 % des posts apprennent quelque chose. **Chaque post écrit dans son
   `Brief` une ligne « Ce que tu apprends : … »** (une phrase concrète). `qa-lot` refuse un post sans elle.
2. **Une actu n'est publiée qu'avec « ce que ça change pour toi / comment t'en servir ».** Jamais une dépêche
   recopiée.
3. **Source primaire obligatoire, datée.** Une info vue sur X/Twitter, LinkedIn ou un groupe WhatsApp n'est
   retenue **qu'une fois confirmée à la source primaire** (blog officiel de l'éditeur, communiqué, texte officiel,
   média de référence). Le lien et la date vont dans le `Brief`.
4. **Ils performent** : personnes **publiques** uniquement, faits sourcés, **aucune citation inventée ni
   reformulée entre guillemets**, jamais présentées comme clientes, élèves ou partenaires de Max-Morrys, aucun
   dénigrement. Pas de photo d'une personne réelle sans droit d'usage.
5. **Outils** : prix et gratuité vérifiés à la source le jour même ; aucun lien d'affiliation ; un outil n'est
   jamais présenté comme partenaire.
6. Interdits de `00-essentiel.md` inchangés (aucun remboursement, aucune preuve sociale inventée, aucune
   formation hors catalogue, rien de politique ni de religieux).

## 4. Variété exigée chaque semaine (contrôlée par `qa-lot.mjs --semaine`)

- `fondamentaux_commercants` : **2 posts au plus**.
- **Au moins 4 univers différents.**
- **Au moins 2 posts** dans `ia_outils`, `tendances_marketing` ou `business_afrique`.
- `offre` : 1 au plus (règle du 04/11).
- Pas de quota par sujet précis : la variété se joue sur les univers.

## 5. Veille élargie (Thierry, Fatou)

Sources primaires et de qualité, toujours datées :
- **IA et plateformes** : blogs officiels d'Anthropic, OpenAI, Google (The Keyword, Google Search Central),
  Meta (Newsroom, Meta for Business), TikTok (Newsroom), LinkedIn (Official Blog), Microsoft.
- **Marketing** : Social Media Today, Search Engine Land, Search Engine Journal, Think with Google,
  The Verge, TechCrunch, Product Hunt.
- **Business Afrique** : TechCabal, Disrupt Africa, Wearetech Africa, Jeune Afrique Business+, Financial Afrik,
  Agence Ecofin, Techpoint Africa, communiqués BCEAO / ARTP.
- **Newsletters reconnues** (marketing, IA) : à citer seulement en renvoyant à leur source primaire.

Deux veilles par semaine : **lundi 07:00** (mission `veille`) et **jeudi 07:00** (mission `veille-jeudi`,
actu fraîche, rubrique « Ça vient de sortir »). Fatou propose chaque lundi 10 à 12 idées dont **au moins 6
hors `fondamentaux_commercants`**, couvrant au moins 5 univers.

## Posts de foi et de fête (décision de Max, 15/12/2026)

Max est chrétien et demande lui-même ses posts de Noël et du Nouvel An (thème de son église locale, Vase d'honneur). Univers `vie_et_valeurs` : message personnel, jamais une offre ni un CTA de vente, verset cité avec sa référence (Louis Segond 1910). Les agents n'en produisent **pas** d'eux-mêmes : seulement sur demande de Max.
