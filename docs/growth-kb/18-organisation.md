# 18 — Organisation des équipes et coordination (15/12/2026)

> Demande de Max (15/12/2026) : « une équipe pour manager tout ça ; je veux une coordination très bien faite entre toutes les équipes et agents BMad, que tout soit synchronisé : s'il faut communiquer sur une formation mise en ligne, que ce soit fait sur tous les canaux — site web, réseaux, e-mailing… — et s'il faut mettre à jour le site, que tout soit à jour et que le référencement soit OK. »
> Outils : table NocoDB `Lancements` (`node scripts/growth/lancements.mjs`), playbook `19-playbook-lancement.md`, point hebdo autonome (mission `coordination`, lundi 13:30), comité mensuel (mission `comite-direction`, le 1er à 11:00), party `comite-direction`.

## 1. Le choix : une direction des opérations, pas une CMO qui chapeaute tout

**Question de Max : la directrice marketing (Awa) doit-elle chapeauter aussi vidéo, formations et cours ? Non.**
- Awa pilote l'**audience** (réseaux, blog, référencement éditorial, e-mailing, publicité). C'est déjà un périmètre plein, mesuré chaque semaine.
- L'Académie (formations) et les Médias (YouTube, podcast) sont des **productions longues** (des semaines par formation, des saisons de 12 épisodes) avec leurs propres standards. Les ranger sous le marketing ferait arbitrer la qualité pédagogique par les chiffres d'audience de la semaine.
- Ce qui manquait n'était pas un chef de plus au-dessus du marketing : c'était **un chef d'orchestre transversal** qui tient le calendrier commun, vérifie que chaque sortie est déclinée sur tous les canaux et que le site est prêt avant l'annonce.

**Donc : un directeur des opérations (`mm-agent-babacar`, « Babacar »), au-dessus de cinq pôles.** Il ne produit rien lui-même : il planifie, vérifie, relance, et remonte à Max les décisions à prendre. **Max décide.**

## 2. Organigramme

```
                                   MAX (décide, valide, publie)
                                              │
                        BABACAR — Direction des opérations (chef d'orchestre)
                        calendrier maître · checklists de lancement · point hebdo · comité mensuel
          ┌──────────────────┬──────────────────┬──────────────────┬──────────────────┐
   MARKETING & AUDIENCE     MÉDIAS              ACADÉMIE           SITE & PRODUIT      RELATION CLIENT
   Awa (CMO)                Sékou (YouTube)     Rokhaya            Rokia (SEO          Josiane (support,
   Fatou, Thierry, Mariam,  Nafi, Moussa        Modou, Khady,      technique et        Rysmo, FAQ)
   Salimata, Kader, Koffi,  Seynabou (podcast)  Adjoa             éditorial) + agents  Serge (e-mails,
   Ibrahima, Yann, Ndèye    Malick, Ramatou                        dev BMad, Landry    WhatsApp)
   Rédaction : Aminata,     (+ Kader, Omar)                        (application)
   Cheikh, Béatrice, Omar
```

| Pôle | Responsable | Périmètre | Ne décide pas |
|---|---|---|---|
| **Direction des opérations** | Babacar | calendrier maître (`Lancements`), checklists multicanal, retards, arbitrage des dates et priorités entre pôles, point hebdo et comité mensuel | le contenu d'un pôle, les prix, la publication (Max) |
| **Marketing & audience** | Awa | ligne éditoriale ouverte, lots sociaux, blog, référencement éditorial, publicité, idées, conformité ; **consultée sur tout ce qui sort publiquement** | le programme d'une formation, la saison d'une émission |
| **Médias** | Sékou (YouTube), Seynabou (podcast) | saisons, scripts, tournage avec Max, habillage, Shorts, clips, diffusion | les dates de lancement communes (Babacar arbitre) |
| **Académie** | Rokhaya | catalogue, production des cours, lancements et ventes (Khady), réussite des apprenants | prix et ouverture à la vente (Max) |
| **Site & produit** | Rokia (SEO) + agents dev BMad | pages, prix lus dans le code, prérendu SEO (Worker `site`, deux miroirs, `npm run seo:check`), sitemap, paiement, Rysmo ; **toute modification de code passe par une branche et l'accord de Max** | une annonce publique |
| **Relation client** | Josiane, Serge | FAQ, base de connaissance Rysmo, séquences e-mail Brevo (épreuve avant envoi réel), WhatsApp opt-in | un envoi réel sans l'accord de Max |

## 3. Qui fait quoi : matrice RACI

R = réalise · A = rend compte (un seul) · C = consulté · I = informé. Max **approuve** tout ce qui devient public, tout prix et tout envoi réel.

| Activité | Babacar | Awa | Médias | Académie | Site & produit | Relation client | Max |
|---|---|---|---|---|---|---|---|
| Calendrier maître, dates communes | **A/R** | C | C | C | C | I | approuve |
| Lot social de la semaine | I | **A** (Mariam R) | C | C | — | — | valide (cartes) |
| Article de blog, SEO éditorial | I | **A** (Aminata R) | — | — | C (Rokia) | — | publie |
| Capsule YouTube, épisode podcast | C | C | **A/R** | — | — | I | tourne, publie |
| Formation : programme et production | I | C | C | **A/R** | — | C | valide |
| Lancement d'une formation (multicanal) | **A** | R (réseaux, blog) | R (mention) | R (Khady) | R (page, paiement, SEO) | R (e-mails, FAQ, Rysmo) | décide la date, le prix |
| Mise à jour du site et du référencement | C | C | — | C | **A/R** | I | accorde la branche |
| E-mails marketing (Brevo) | I | C | — | C | — | **A/R** (Serge) | valide l'épreuve |
| Point hebdo, comité mensuel | **A/R** | R | R | R | R | R | décide |

## 4. Règles de coordination (valables pour tous les agents)

1. **Tout ce qui sort a une ligne dans `Lancements`** (formation, capsule, épisode, article pilier, offre, fête, campagne, carrousel phare). Le pôle qui produit la crée (`lancements.mjs creer`) dès que la date est connue ; Babacar la crée sinon.
2. **Chacun coche sa case** quand il a fini (`lancements.mjs cocher <Id> <canal>.<n>`), ou la passe `bloque` avec une note. Personne ne coche la case d'un autre pôle.
3. **Aucune annonce publique** (post, e-mail, mention vidéo) d'une formation ou d'une offre **tant que la page du site et le paiement ne sont pas en ligne et vérifiés** (`site.1` et `site.2` « fait » — l'outil refuse le statut `pret` sinon).
4. **Le site d'abord, le référencement ensuite, la communication enfin** : page → prix lus dans le code → prérendu SEO → `seo:check` → Rysmo et FAQ → posts, e-mails, mentions.
5. **Les dates communes sont arbitrées par Babacar** (pas deux sorties majeures la même semaine ; plafonds de la ligne : 3 stories, 2 fondamentaux, 1 offre par semaine).
6. **Les décisions vont à Max par cartes Telegram** (`decision.mjs ask`, `--multi` si plusieurs réponses) ; Max lit Telegram, pas les fichiers.
7. **Rien ne contourne les garde-fous** : aucune publication sans ✅, aucun envoi réel sans accord, aucun chiffre non sourcé, aucun remboursement promis.

## 5. Rituels

| Rituel | Quand | Qui | Sortie |
|---|---|---|---|
| **Point hebdo** | lundi 13:30 (Dakar), après veille, idées et demandes | Babacar (mission autonome `coordination`) | message Telegram court à Max : ce qui sort cette semaine, ce qui coince (`lancements.mjs retard`), décisions en attente → cartes |
| **Comité mensuel** | le 1er à 11:00, après la revue d'Awa (08:00) | Babacar + party `comite-direction` (mission `comite-direction`) | bilan du mois par pôle, calendrier des 6 semaines suivantes, arbitrages → cartes à Max |
| **Lancement** | J-21 → J+7 | selon `19-playbook-lancement.md` | checklist complète dans `Lancements` |
