#!/usr/bin/env node
// Stories des « À la une » Instagram (story 9:16, render-card kit DS). Rien n'est écrit dans NocoDB.
//   node scripts/growth/a-la-une-stories.mjs tarifs|commence-ici
// Tarifs : prix relus dans le code le 27/11/2026 (src/lib/club/pricing.ts, src/lib/presence/offer.ts,
// worker/apps/api/src/lib/bictorys.ts) — un prix change là-bas → corriger ici et relancer.
import { writeFileSync, mkdirSync } from 'node:fs';
import { construireCharges, renderVps } from './nayo.mjs';

const PAIEMENT = 'Wave · Orange Money · carte';
const JEUX = {};
JEUX.tarifs = [
  { nom: '1-tarifs', Offre: 'Non-produit', Serie: 'COULISSES', Gabarit: 'affiche', slide: {
    titre: 'Mes tarifs, affichés', sourcil: 'Tarifs', territoire: 'digitalise',
    corps: 'Club, Rysmo, commerces : tout est là, sans surprise. Paiement par Wave, Orange Money ou carte.' } },
  { nom: '2-club', Offre: 'Club Digitos', Serie: 'OFFRE', Gabarit: 'offre', slide: {
    titre: 'Le Club des Digitos', prix: '19 900 F', prixUnite: 'par an',
    prixNote: 'payés une fois, soit environ 1 658 F par mois',
    points: ['2 lives par mois avec moi', '5 questions par jour à Rysmo', 'Une communauté qui avance avec toi'], paiement: PAIEMENT } },
  { nom: '3-rysmo', Offre: 'Rysmo', Serie: 'OFFRE', Gabarit: 'offre', slide: {
    titre: 'Rysmo, ton répétiteur IA', prix: '0 F', prixUnite: '2 questions par jour',
    prixNote: 'Rysmo+ : 3 000 F ou 7 500 F par mois',
    points: ['Pack 30 questions : 500 F', 'Pack 100 questions : 1 500 F', 'Pack 300 questions : 3 500 F'], paiement: PAIEMENT } },
  { nom: '4-packs-commerces', Offre: 'Agence', Cible: 'Commerçants', Serie: 'OFFRE', Gabarit: 'offre', slide: {
    titre: 'Packs commerces', prix: 'dès 250 000 F', prixUnite: 'HT',
    prixNote: 'TVA 18 % en sus · acompte 60 % au démarrage',
    points: ['Présence Locale : 250 000 F HT (au lieu de 295 000)', 'Commerce Visible : 495 000 F HT', 'Boutique Digitale : 895 000 F HT'], paiement: PAIEMENT } },
  { nom: '5-accompagnement', Offre: 'Agence', Cible: 'Commerçants', Serie: 'OFFRE', Gabarit: 'offre', slide: {
    titre: 'Accompagnement mensuel', prix: 'dès 175 000 F', prixUnite: 'HT par mois',
    prixNote: 'plus la mise en place · TVA 18 % en sus',
    points: ['Croissance Automatisée : 375 000 F HT, puis 175 000 F HT par mois', 'Commerce 360 : 750 000 F HT, puis 225 000 F HT par mois (6 mois)'], paiement: PAIEMENT } },
  { nom: '6-question', Offre: 'Non-produit', Serie: 'CERCLE', Gabarit: 'affiche', slide: {
    titre: 'Une question sur un tarif ?', sourcil: 'Tarifs', territoire: 'digitalise',
    corps: 'Écris-moi en message, je te réponds. Le détail de chaque offre est sur maxmorrys.me.', cta: 'Lien dans ma bio' } },
];

// « Commence ici » : la piste Apprendre se tutoie ; la signature et la phrase d'accroche
// viennent du site (docs/growth-kb/00-essentiel.md). Aucune preuve sociale chiffrée.
JEUX['commence-ici'] = [
  { nom: '1-je-suis', Offre: 'Non-produit', Serie: 'COULISSES', Gabarit: 'affiche', slide: {
    // Le nom dans le titre se coupait au trait d'union (« Max- / Morrys ») : il passe dans le corps.
    titre: 'Enchanté.', sourcil: 'Commence ici', territoire: 'forme',
    corps: "Je suis Max-Morrys. J'aide les entrepreneurs et les marques d'Afrique francophone à exister en ligne : en les formant, et en construisant avec eux." } },
  { nom: '2-ici-tu-trouves', Offre: 'Non-produit', Serie: 'ATELIER', Gabarit: 'etapes', slide: {
    titre: 'Ici, tu trouves', sourcil: 'Commence ici', territoire: 'forme',
    etapes: ['Des astuces concrètes, à tester le jour même', "L'actu digitale décryptée : Wave, PI-SPI, Meta…", 'Des réponses à tes questions, en message'] } },
  { nom: '3-deux-chemins', Offre: 'Non-produit', Serie: 'ATELIER', Gabarit: 'comparatif', slide: {
    titre: 'Apprendre ou construire ?', sourcil: 'Commence ici', territoire: 'forme',
    gaucheTitre: 'Apprendre', gauche: ['Le blog et les astuces', 'Le Club des Digitos', 'Rysmo, le répétiteur IA'],
    droiteTitre: 'Construire', droite: ['Ta fiche Google', 'Ton WhatsApp Business', 'Ton site ou ta boutique'],
    verdict: 'Les deux chemins sont dans ma bio.' } },
  { nom: '4-par-ou-commencer', Offre: 'Non-produit', Serie: 'CERCLE', Gabarit: 'affiche', slide: {
    titre: 'Par où commencer ?', sourcil: 'Commence ici', territoire: 'forme',
    corps: "Ouvre l'« À la une » Astuces, puis écris-moi ta question en message. Je te réponds." } },
  { nom: '5-signature', Offre: 'Non-produit', Serie: 'COULISSES', Gabarit: 'affiche', slide: {
    // « Transmettre. » touchait le bord droit en titre : la signature passe dans le corps.
    titre: 'Bienvenue.', sourcil: 'Commence ici', territoire: 'forme',
    corps: 'Former. Construire. Transmettre. Ici, tu es au bon endroit.', cta: 'Lien dans ma bio' } },
];

// « Astuces » : reprises de posts DÉJÀ validés et publiés par Max (Ids NocoDB 122, 178, 170, 177,
// 185, 202, 219), condensés en une story chacun ; intemporels (rien de daté ni de saisonnier).
const ASTUCE = { Offre: 'Non-produit', Serie: 'ATELIER' };
JEUX.astuces = [
  { nom: '0-mes-astuces', ...ASTUCE, Gabarit: 'affiche', slide: {
    titre: 'Mes astuces, à tester [aujourd\'hui]', sourcil: 'Astuces', territoire: 'forme',
    corps: 'Une astuce par story. Teste, puis raconte-moi le résultat en message.' } },
  { nom: '1-reponses-rapides', ...ASTUCE, Cible: 'Apprenants', Gabarit: 'etapes', slide: {
    titre: 'Le même message, tapé [une fois]', sourcil: 'Astuce · WhatsApp Business', territoire: 'forme',
    etapes: ['Outils professionnels, puis Réponses rapides', 'Écris ta réponse : horaires, paiement, livraison', 'Donne-lui un raccourci : /horaires', 'Dans une discussion, tape « / »'] } },
  { nom: '2-etiquettes', ...ASTUCE, Cible: 'Commerçants', Gabarit: 'etapes', slide: {
    titre: 'Aucune commande [oubliée]', sourcil: 'Astuce · WhatsApp Business', territoire: 'forme',
    corps: 'Les étiquettes, en 3 gestes.', etapes: ['Appui long sur la discussion', 'Icône étiquette', 'Commande, Payé, Livré'] } },
  { nom: '3-legende', ...ASTUCE, Cible: 'Mixte', Gabarit: 'etapes', slide: {
    titre: 'Une légende qui vend [sans forcer]', sourcil: 'Astuce · Légende', territoire: 'forme',
    etapes: ["L'accroche : le problème du client, pas toi", 'La preuve : une vraie photo, un détail', 'Le pratique : prix, délai, livraison', 'Une seule action : « Écris-moi sur WhatsApp »'] } },
  // Avant/après donnait un texte trop petit en story (retour de Max) : format « erreur ».
  { nom: '4-question-ia', ...ASTUCE, Cible: 'Apprenants', Gabarit: 'erreur', slide: {
    titre: "Une bonne question à l'[IA]", sourcil: 'Astuce · IA · Exemple fictif', territoire: 'forme',
    erreur: '« Explique-moi le marketing. »',
    correction: '« Je vends des tissus à Dakar, je débute. Explique le ciblage en 3 points, avec un exemple. »',
    pourquoi: 'Qui tu es, ce que tu veux, sous quelle forme : la réponse devient utile.' } },
  { nom: '5-ecris-ton-prix', ...ASTUCE, Cible: 'Commerçants', Gabarit: 'erreur', slide: {
    titre: 'Écris ton [prix]', sourcil: 'Astuce · Exemple fictif', territoire: 'forme',
    erreur: '« Prix en inbox »', correction: '« 12 000 F, livraison à Dakar comprise »',
    pourquoi: 'Un prix affiché, c\'est une question en moins avant de commander.' } },
  { nom: '6-snapseed', ...ASTUCE, Cible: 'Apprenants', Gabarit: 'etapes', slide: {
    titre: 'Ta photo produit en [3 réglages]', sourcil: "Astuce · L'outil à 0 F : Snapseed", territoire: 'forme',
    etapes: ["Ajuster : un peu plus d'exposition, moins d'ombres", 'Balance des blancs : retrouve le vrai blanc', 'Recadrer : ton produit au centre, en 4:5'],
    corps: "Le vrai secret : photographie de jour, près d'une fenêtre." } },
  { nom: '7-booster-ou-ads', ...ASTUCE, Cible: 'Commerçants', Gabarit: 'comparatif', slide: {
    titre: 'Booster ou Ads Manager ?', sourcil: 'Astuce · Publicité', territoire: 'forme',
    gaucheTitre: 'Booster', gauche: ['Pousse un post qui marche déjà', 'Peu de réglages'],
    droiteTitre: 'Ads Manager', droite: ['Campagne depuis zéro', 'Ciblage fin, budget ajustable'],
    verdict: 'Budget serré : Booster suffit souvent.' } },
];

// « Décryptages » : une story par article d'actu PUBLIÉ, faits repris de l'article (sources dans
// l'article). Ajouter une entrée à chaque nouveau Décryptage publié. Pas de promesse de cadence.
const DECRYPT = { Offre: 'Non-produit', Serie: 'RADAR', Cible: 'Mixte' };
const LIEN = "L'article complet : lien en story";
JEUX.decryptages = [
  { nom: '0-l-actu-decryptee', ...DECRYPT, Gabarit: 'affiche', slide: {
    titre: "L'actu digitale, [décryptée]", sourcil: 'Décryptages', territoire: 'informe',
    corps: "Un fait récent, et ce qu'il change pour toi, concrètement. L'article complet est sur le blog." } },
  { nom: '1-pi-spi-wave-orange-money', ...DECRYPT, Gabarit: 'etapes', slide: {
    titre: 'PI-SPI : Wave et [Orange Money]', sourcil: 'Décryptage · BCEAO', territoire: 'informe',
    etapes: ['Depuis le 2 novembre, les transferts entre opérateurs passent par PI-SPI', "Envoi gratuit jusqu'à 8 000 F par jour", 'Wave est connecté depuis le 6 novembre'],
    cta: LIEN } },
  { nom: '2-pi-spi-34-api', ...DECRYPT, Gabarit: 'chiffre', slide: {
    titre: 'API homologuées sur PI-SPI', sourcil: 'Décryptage · BCEAO', territoire: 'informe',
    chiffre: '34', source: 'BCEAO, liste du 12/11/2026',
    corps: 'Contre 24 en septembre : de plus en plus de logiciels pro peuvent se brancher directement sur PI-SPI.' } },
  { nom: '3-mise-a-jour-google', ...DECRYPT, Gabarit: 'erreur', slide: {
    titre: 'Mise à jour [Google]', sourcil: 'Décryptage · Google', territoire: 'informe',
    erreur: 'Tout changer sur ton site dès que ton classement bouge',
    correction: 'Attendre la fin du déploiement, puis vérifier calmement',
    pourquoi: 'Une « core update » rebat les cartes pour tout le monde, pas seulement pour toi.' } },
  { nom: '4-ton-sujet', ...DECRYPT, Serie: 'CERCLE', Gabarit: 'affiche', slide: {
    titre: 'Une actu à [décrypter] ?', sourcil: 'Décryptages', territoire: 'informe',
    corps: "Envoie-moi en message le sujet qui t'intrigue. Le prochain Décryptage pourrait être le tien.", cta: 'Écris-moi en message' } },
];

// « Apparitions » : conférences, ateliers, voyages. ⛔ Rien d'inventé : chaque intervention vient
// de Max (événement, ville, date, rôle, photo). Ajouter une ligne à APPARITIONS par intervention ;
// la photo doit être une URL https (R2 media), la story utilise le gabarit `coulisses`.
// La story de fin s'adresse aux organisateurs (B2B) : vouvoiement (00-essentiel, règle sociale).
const APPARITIONS = [
  // { nom: '1-<slug>', evenement: '…', lieu: 'Dakar', quand: 'novembre 2026', role: 'Intervenant : « … »', photo: 'https://media.maxmorrys.me/…' },
];
const APPA = { Offre: 'Non-produit', Serie: 'COULISSES', Cible: 'Mixte' };
JEUX.apparitions = [
  { nom: '0-sur-le-terrain', ...APPA, Gabarit: 'affiche', slide: {
    titre: 'Là où je [transmets]', sourcil: 'Apparitions', territoire: 'transforme',
    corps: 'Conférences, ateliers, voyages : là où je partage le digital, en vrai.' } },
  ...APPARITIONS.map((x) => ({ nom: x.nom, ...APPA, Gabarit: 'coulisses', slide: {
    titre: x.evenement, sourcil: `Apparitions · ${x.lieu}, ${x.quand}`, territoire: 'transforme', corps: x.role, photo: x.photo } })),
  { nom: '9-inviter', ...APPA, Serie: 'CERCLE', Gabarit: 'affiche', slide: {
    titre: 'Vous organisez un [événement] ?', sourcil: 'Apparitions', territoire: 'transforme',
    corps: 'Conférence, atelier, panel sur le digital en Afrique francophone : écrivez-moi en message.', cta: 'Écrivez-moi en message' } },
];

const jeu = process.argv[2];
const S = JEUX[jeu];
if (!S) { console.error(`✖ jeu inconnu « ${jeu || ''} » : ${Object.keys(JEUX).join(', ')}`); process.exit(2); }
const OUT = `_bmad-output/growth/a-la-une/${jeu}`;
mkdirSync(OUT, { recursive: true });

// Un montant ne se coupe jamais en fin de ligne : espace insécable dans les milliers (la fine U+202F n'existe pas dans les polices du kit : carré vide),
// insécable avant « F » et « % ».
const insecable = (t) => typeof t === 'string'
  ? t.replace(/(\d) (?=\d{3}\b)/g, '$1\u00A0').replace(/(\d) (F|%)/g, '$1\u00A0$2') : t;
for (const x of S) for (const k of Object.keys(x.slide)) {
  x.slide[k] = Array.isArray(x.slide[k]) ? x.slide[k].map(insecable) : insecable(x.slide[k]);
}

for (const x of S) {
  const post = { Titre: x.slide.titre, Format_Post: 'story', Reseau: 'ig', Offre: x.Offre, Serie: x.Serie, Cible: x.Cible || 'Mixte', Gabarit: x.Gabarit };
  const { charges, avertissements } = construireCharges(post, { slides: [{ ...x.slide, gabarit: x.Gabarit }] });
  for (const a of avertissements || []) console.error(`⚠ ${x.nom} : ${a}`);
  // Le port 22 depuis la box est intermittent : jusqu'à 5 essais espacés.
  let r;
  for (let k = 1; ; k++) {
    try { r = renderVps(charges[0]); break; }
    catch (e) { if (k >= 5) throw e; console.error(`… ${x.nom} : essai ${k} raté (${String(e.message).split('\n')[0].slice(0, 80)}), nouvel essai`); await new Promise((res) => setTimeout(res, 8000)); }
  }
  const png = Buffer.from(await (await fetch(r.url)).arrayBuffer());
  writeFileSync(`${OUT}/${x.nom}.png`, png);
  console.log(`${OUT}/${x.nom}.png`);
}
