#!/usr/bin/env node
// Contrôle mécanique d'un lot social avant dépôt NocoDB (guide 10 §8 + fiche lot-social de Mariam).
// Aucun réseau, aucune écriture : lit un fichier JSON (tableau de lignes `Contenus`), affiche les
// défauts, sort en 1 s'il y en a. Ne remplace pas la relecture : il attrape ce qu'un script voit.
//
// Usage : node qa-lot.mjs <lot.json> [--semaine AAAA-MM-JJ]   (lundi attendu : vérifie les dates)

import { readFileSync } from 'node:fs';

const [file, ...rest] = process.argv.slice(2);
if (!file) { console.error('usage : qa-lot.mjs <lot.json> [--semaine AAAA-MM-JJ]'); process.exit(2); }
const iSem = rest.indexOf('--semaine');
const lundi = iSem >= 0 ? rest[iSem + 1] : null;

let rows;
try { rows = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.error('✖ JSON illisible : ' + e.message); process.exit(2); }
if (!Array.isArray(rows)) rows = [rows];

const EMOJI = /\p{Extended_Pictographic}/gu;
const SERIES = ['RADAR', 'ATELIER', 'PREUVE', 'COULISSES', 'CERCLE', 'OFFRE'];
const GABARITS = ['affiche', 'citation', 'chiffre', 'avant_apres', 'question', 'etapes', 'coulisses', 'offre', 'studio',
  // Formats variés (04/11/2026) — docs/growth-kb/11-visuels-nayo.md § 3 ter.
  'mythe_realite', 'checklist', 'comparatif', 'erreur', 'glossaire', 'quiz', 'signes', 'conversation'];
// Écartées par Max sur la planche d'essai (04/11/2026, « tous sauf 2 et 5 ») : render-card sait
// encore les rendre, mais aucun nouveau post ne doit les utiliser.
const RETIRES = { checklist: 'etapes', glossaire: 'affiche ou mythe_realite' };
// Données exigées par chaque nouvelle famille (sinon render-card retombe sur l'affiche).
const DONNEES = {
  mythe_realite: (s) => s.mythe && s.realite,
  checklist: (s) => (s.coches || s.etapes || []).length >= 2,
  comparatif: (s) => (s.gauche || []).length && (s.droite || []).length,
  erreur: (s) => s.erreur && s.correction,
  glossaire: (s) => s.definition || s.corps,
  quiz: (s) => (s.options || []).length >= 2,
  signes: (s) => (s.signes || s.etapes || []).length >= 2,
  conversation: (s) => (s.messages || []).filter((m) => m && m.texte).length >= 2,
};
// Reel ANIMÉ (29/11/2026) : rendu par le studio vidéo (design/studio, motion design, rien à filmer),
// déposé sur media.maxmorrys.me (design/studio/deposer.mjs) ; l'URL .mp4 est le visuel. Le post
// part directement en `prêt_à_valider` (le visuel est complet ; WF-SOCIAL-04 ne rend jamais une
// carte par-dessus un MP4) et Max le valide sur sa carte Telegram comme un autre post.
// ⛔ Aucun Reel FILMÉ : Max n'a pas le temps de tourner (04/11/2026).
const VIDEO = ['reel', 'short'];
// Ligne ouverte (décision de Max, 15/12/2026) — docs/growth-kb/14-ligne-ouverte.md.
const UNIVERS = ['ia_outils', 'tendances_marketing', 'business_afrique', 'ils_performent', 'carriere_competences',
  'reseaux_sociaux', 'contenu_creation', 'fondamentaux_commercants', 'offre',
  // Post de foi ou de fête demandé expressément par Max (Noël, Nouvel An — 15/12/2026) : message
  // personnel, jamais une offre ; hors quotas d'actualité, compté comme les autres dans la cadence.
  'vie_et_valeurs'];
const UNIVERS_ACTU = ['ia_outils', 'tendances_marketing', 'business_afrique'];
// Réglages de Max (cartes Telegram 97-100) : ops/agents-autonomes/reglages-ligne.json, à côté du dépôt
// ou de /opt/mm-agents. Absent ou illisible → valeurs par défaut du 15/12/2026.
const REGLAGES = (() => {
  const url = new URL(import.meta.url);
  for (const f of [process.env.MM_REGLAGES_LIGNE, new URL('../reglages-ligne.json', url).pathname,
    '/home/maxmorrys/agents/maxmorrys.me/ops/agents-autonomes/reglages-ligne.json'].filter(Boolean)) {
    try { return JSON.parse(readFileSync(f, 'utf8')); } catch { /* suivant */ }
  }
  return {};
})();
const DIRECTIONS = ['editorial', 'carnet'];
const FOND_MAX = Number.isInteger(REGLAGES.fondamentaux_max_semaine) ? REGLAGES.fondamentaux_max_semaine : 2;
const PORTRAITS = REGLAGES.ils_performent || 'tous';
const APPRENDS = /ce que tu apprends\s*:\s*\S.{8,}/i;
const REQUIS = ['Univers', 'Titre', 'Thematique', 'Pilier', 'Serie', 'Offre', 'Cible', 'Reseau', 'Format_Post', 'Date_Publication_Prevue', 'Brief', 'Texte', 'Visual_Strategy', 'Gabarit', 'Slides_JSON', 'Status'];
const mots = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const defauts = [];
const ko = (r, i, m) => defauts.push(`#${i + 1} ${r.Reseau || '?'} ${r.Format_Post || '?'} ${String(r.Date_Publication_Prevue || '').slice(0, 16)} « ${String(r.Titre || '').slice(0, 40)} » : ${m}`);

let fin = null;
if (lundi) { const d = new Date(lundi + 'T00:00:00Z'); fin = new Date(d.getTime() + 7 * 864e5); }
const familles = [];
const videos = [];

rows.forEach((r, i) => {
  if (VIDEO.includes(String(r.Format_Post))) {
    if (r.Status !== 'prêt_à_valider') ko(r, i, `Reel animé : Status « prêt_à_valider » attendu (la vidéo est le visuel), pas « ${r.Status} »`);
    if (r.Id !== undefined) ko(r, i, 'porte un Id : une création ne doit pas viser une ligne existante');
    let urls = []; try { urls = JSON.parse(r.Visuels_URLs || '[]'); } catch (e) { urls = []; }
    if (!Array.isArray(urls) || urls.length !== 1 || !/^https:\/\/media\.maxmorrys\.me\/social-videos\/[^/]+\.mp4$/.test(String(urls[0]))) {
      ko(r, i, 'Reel animé : Visuels_URLs doit être ["https://media.maxmorrys.me/social-videos/….mp4"] — rends-le (node design/studio/scene.mjs <script.json> --rendre) puis dépose-le (node design/studio/deposer.mjs <mp4>)');
    }
    const b = String(r.Brief || '');
    if (!/design\/studio\/scripts\/[a-z0-9-]+\.json/.test(b)) ko(r, i, 'Reel animé : Brief doit citer son script (design/studio/scripts/<slug>.json)');
    if (/\b(tourn(e|er|age)|film(e|er)|face\s*cam(é|e)ra|caméra|vlog)\b/i.test(b + ' ' + String(r.Visual_Strategy || ''))) ko(r, i, 'Reel FILMÉ : refusé, Max ne tourne pas — seul un Reel animé par le studio est accepté');
    if (!String(r.Texte || '').trim()) ko(r, i, 'Reel animé : légende (Texte) vide');
    // Standard v3 (29/11/2026) : deux versions déposées, script au standard, son tendance balisé.
    if (!/^https:\/\/media\.maxmorrys\.me\/social-videos\/[^/]+\.mp4$/.test(String(r.Video_Sans_Musique || ''))) ko(r, i, 'Reel : Video_Sans_Musique doit contenir l\'URL de la version sans musique (rendre.mjs la produit, deposer.mjs l\'envoie : URL_SANS_MUSIQUE=…)');
    const script = (b.match(/design\/studio\/scripts\/[a-z0-9-]+\.json/) || [])[0];
    if (script) {
      try {
        const js = JSON.parse(readFileSync(script, 'utf8'));
        if ((js.standard ?? 'v3') !== 'v3') ko(r, i, `Reel : le script ${script} est en standard « ${js.standard} » — la mission automatique n'accepte que le standard v3`);
      } catch (e) { ko(r, i, `Reel : script ${script} illisible depuis le dépôt (${String(e.message).slice(0, 60)})`); }
    }
    const son = String(r.Son_Tendance || '').trim();
    if (son && !/v[ée]rifier dans l.appli/i.test(son)) ko(r, i, 'Son_Tendance : ajoute « à vérifier dans l\'appli : disponibilité pour un compte pro » (et la source datée)');
    videos.push(r);
    return;
  }
  if (r.Univers === 'ils_performent' && PORTRAITS === 'non') ko(r, i, 'Univers « ils_performent » désactivé par Max (reglages-ligne.json : ils_performent = non)');
  if (r.Univers && !UNIVERS.includes(r.Univers)) ko(r, i, `Univers inconnu « ${r.Univers} » (valeurs : ${UNIVERS.join(', ')})`);
  // Directions artistiques retenues par Max (carte 119, 15/12/2026) : A editorial, D carnet.
  if (['post', 'carrousel'].includes(r.Format_Post) && !r.Direction) ko(r, i, 'Direction manquante : « editorial » ou « carnet » (directions-artistiques.md)');
  if (r.Direction && !DIRECTIONS.includes(r.Direction)) ko(r, i, `Direction « ${r.Direction} » : seules ${DIRECTIONS.join(' et ')} sont retenues par Max (B Interface et C Affiche écartées le 15/12/2026)`);
  if (!APPRENDS.test(String(r.Brief || ''))) ko(r, i, 'Brief sans la ligne « Ce que tu apprends : … » (une phrase concrète) — règle du 15/12/2026 : un post qui n\'apprend rien ne part pas');
  for (const k of REQUIS) if (r[k] == null || String(r[k]).trim() === '') {
    if (k === 'Hashtags' || (k === 'Texte' && r.Format_Post === 'story')) continue;
    ko(r, i, `champ ${k} vide`);
  }
  // Carrousel panoramique du studio (15/12/2026) : déjà rendu, il part en `prêt_à_valider`
  // (en `rédigé`, WF-SOCIAL-04 le re-rendrait par-dessus). Visuels sur media.maxmorrys.me exigés.
  const panorama = r.Gabarit === 'studio' && r.Direction && /media\.maxmorrys\.me\/social-cards\//.test(String(r.Visuels_URLs || ''));
  if (r.Gabarit === 'studio' && r.Direction && !panorama) ko(r, i, 'carrousel du studio sans Visuels_URLs sur media.maxmorrys.me/social-cards/ (déposer les JPEG avec design/studio/deposer.mjs)');
  if (panorama ? r.Status !== 'prêt_à_valider' : r.Status !== 'rédigé') ko(r, i, `Status « ${r.Status} » : ${panorama ? '« prêt_à_valider » attendu pour un carrousel déjà rendu par le studio' : 'seul « rédigé » est permis'}`);
  if (r.Id !== undefined) ko(r, i, 'porte un Id : une création ne doit pas viser une ligne existante');
  if (!SERIES.includes(r.Serie)) ko(r, i, `Serie inconnue « ${r.Serie} »`);
  if (r.Gabarit && !GABARITS.includes(r.Gabarit)) ko(r, i, `Gabarit inconnu « ${r.Gabarit} »`);
  if (RETIRES[r.Gabarit]) ko(r, i, `Gabarit « ${r.Gabarit} » écarté par Max le 04/11 — prends ${RETIRES[r.Gabarit]}`);
  if (!['fb', 'ig'].includes(r.Reseau)) ko(r, i, `Reseau « ${r.Reseau} » : seuls fb et ig sont câblés`);
  if (r.Offre === 'Formations') ko(r, i, 'Offre Formations : aucune promotion sans accord explicite de Max');

  const d = Date.parse(r.Date_Publication_Prevue);
  if (!Number.isFinite(d)) ko(r, i, 'Date_Publication_Prevue illisible');
  else if (fin && (d < Date.parse(lundi + 'T00:00:00Z') || d >= fin.getTime())) ko(r, i, `date hors de la semaine du ${lundi}`);

  let slides = r.Slides_JSON;
  if (typeof slides === 'string') { try { slides = JSON.parse(slides); } catch { ko(r, i, 'Slides_JSON n’est pas du JSON'); slides = []; } }
  if (!Array.isArray(slides) || !slides.length) ko(r, i, 'Slides_JSON doit être un tableau non vide');
  else {
    if (r.Format_Post !== 'carrousel' && slides.length > 1) ko(r, i, 'plusieurs slides hors carrousel (seule la 1re sera rendue)');
    if (JSON.stringify(slides).match(EMOJI)) ko(r, i, 'emoji dans Slides_JSON (interdit sur les visuels)');
    const g0 = r.Format_Post === 'carrousel' ? null : r.Gabarit;
    if (g0 && DONNEES[g0] && !DONNEES[g0](slides[0] || {})) ko(r, i, `Gabarit « ${g0} » sans ses données dans Slides_JSON (voir 11-visuels-nayo.md § 3 ter) : la carte retomberait sur l'affiche`);
    for (const s of slides) {
      if (s && s.gabarit && DONNEES[s.gabarit] && !DONNEES[s.gabarit](s)) ko(r, i, `slide « ${String(s.titre || '').slice(0, 30)} » : famille ${s.gabarit} sans ses données`);
      if (s && s.gabarit && !GABARITS.includes(s.gabarit)) ko(r, i, `slide : gabarit inconnu « ${s.gabarit} »`);
      if (s && RETIRES[s.gabarit]) ko(r, i, `slide : gabarit « ${s.gabarit} » écarté par Max le 04/11 — prends ${RETIRES[s.gabarit]}`);
      if (!s || !String(s.titre || '').trim()) ko(r, i, 'slide sans titre');
      if (r.Gabarit === 'chiffre' && s && s.chiffre && !s.source) ko(r, i, 'chiffre sans source');
      if (r.Format_Post === 'story' && s && String(s.titre || '').length > 70) ko(r, i, 'titre de story > 70 caractères');
    }
  }
  familles.push(r.Format_Post === 'story' ? null : r.Gabarit);

  const texte = String(r.Texte || '');
  const tags = String(r.Hashtags || '').split(/\s+/).filter((t) => t.startsWith('#'));
  if (r.Format_Post === 'story') {
    if (tags.length) ko(r, i, 'story avec hashtags (non publiés : laisser vide)');
    if (!/T12:00:00/.test(String(r.Date_Publication_Prevue))) ko(r, i, 'story hors du créneau de 12:00');
    return;
  }
  const n = mots(texte);
  const [mn, mx] = r.Serie === 'OFFRE' ? [35, 70] : r.Serie === 'CERCLE' ? [15, 40]
    : r.Format_Post === 'carrousel' ? [20, 60] : r.Reseau === 'ig' ? [30, 80] : [40, r.Serie === 'ATELIER' ? 120 : 90];
  if (n < mn || n > mx) ko(r, i, `Texte : ${n} mots (attendu ${mn}-${mx})`);
  const accroche = texte.split('\n')[0] || '';
  if (accroche.length > 110) ko(r, i, `accroche de ${accroche.length} caractères (> 110)`);
  const nbEmoji = (texte.match(EMOJI) || []).length;
  if (nbEmoji < 1 || nbEmoji > 3) ko(r, i, `${nbEmoji} emoji(s) dans Texte (1 à 3)`);
  if (/\p{Extended_Pictographic}\s*\p{Extended_Pictographic}/u.test(texte)) ko(r, i, 'deux emojis à la suite');
  if (texte.split('\n').filter((l) => /^\s*\p{Extended_Pictographic}/u.test(l)).length >= 2) ko(r, i, 'liste à puces en emojis (utiliser « – »)');
  if (/[·;]/.test(texte)) ko(r, i, '« · » ou « ; » dans Texte');
  if (/#/.test(texte)) ko(r, i, 'hashtag dans Texte (ils vont dans Hashtags)');
  // Une parole rapportée entre « » (citation, verset) ne compte pas : même règle que blog-lint.
  if (/\b(vous|votre|vos)\b/i.test(texte.replace(/«[^»]*»/g, ''))) ko(r, i, 'vouvoiement (vous/votre/vos)');
  if (/n['’]hésitez pas|en sus\b/i.test(texte)) ko(r, i, 'tournure interdite (n’hésitez pas, en sus)');
  if (r.Reseau === 'ig' && /https?:\/\//.test(texte)) ko(r, i, 'URL dans une légende Instagram (« le lien est dans ma bio »)');
  if (r.Reseau === 'fb' && (texte.match(/https?:\/\//g) || []).length > 1) ko(r, i, 'plus d’un lien sur Facebook');
  const [tmn, tmx] = r.Reseau === 'ig' ? [4, 6] : [2, 3];
  if (tags.length < tmn || tags.length > tmx) ko(r, i, `${tags.length} hashtag(s) (attendu ${tmn}-${tmx})`);
  if (tags.some((t) => /[À-ÿ]/.test(t))) ko(r, i, 'hashtag accentué');
});

// Jamais trois fois la même famille d'affilée (posts, dans l'ordre chronologique).
// Les carrousels panoramiques du studio (Gabarit « studio » + Direction) ne comptent pas dans la
// variété des gabarits : chacun est une composition propre, leur variété se règle par la rotation
// des directions (plus bas).
const posts = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.Format_Post !== 'story' && !VIDEO.includes(String(r.Format_Post)))
  .sort((a, b) => Date.parse(a.r.Date_Publication_Prevue) - Date.parse(b.r.Date_Publication_Prevue));
const postsGab = posts.filter(({ r }) => !(r.Gabarit === 'studio' && r.Direction));
for (let k = 2; k < postsGab.length; k++) {
  const g = postsGab[k].r.Gabarit;
  if (g && g === postsGab[k - 1].r.Gabarit && g === postsGab[k - 2].r.Gabarit) ko(postsGab[k].r, postsGab[k].i, `3e « ${g} » d’affilée`);
}

// ── Variété des formats (demande de Max du 04/11/2026 : « pas toujours le même format ») ──
// Même famille deux fois de suite sur un même réseau : refusé.
for (const res of ['fb', 'ig']) {
  const fil = postsGab.filter(({ r }) => r.Reseau === res);
  for (let k = 1; k < fil.length; k++) {
    const g = fil[k].r.Gabarit;
    if (g && g === fil[k - 1].r.Gabarit) ko(fil[k].r, fil[k].i, `même famille « ${g} » que le post ${res} précédent : alterne les formats`);
  }
}
{
  const n = postsGab.length;
  const compte = {};
  for (const { r } of postsGab) if (r.Gabarit) compte[r.Gabarit] = (compte[r.Gabarit] || 0) + 1;
  const plafond = Math.max(1, Math.floor(n * 0.25));
  for (const [g, k] of Object.entries(compte)) if (n >= 4 && k > plafond) defauts.push(`variété : « ${g} » sur ${k} posts (plafond ${plafond}, soit 25 % de ${n}) — remplace par un format peu utilisé`);
  const requis = n >= 9 ? 6 : n >= 6 ? 5 : Math.ceil(n / 2);
  const distinctes = Object.keys(compte).length;
  if (lundi && distinctes < requis) defauts.push(`variété : ${distinctes} familles distinctes pour ${n} posts (au moins ${requis}) — puise dans mythe_realite, comparatif, erreur, quiz, signes, conversation`);
  const stories = rows.filter((r) => r.Format_Post === 'story');
  const cs = {};
  for (const r of stories) cs[r.Gabarit || '(vide)'] = (cs[r.Gabarit || '(vide)'] || 0) + 1;
  // Stories : 3 au plus par semaine, réponses « en message » (décision de Max, 04/11/2026).
  if (lundi && stories.length >= 2 && Object.keys(cs).length < 2) defauts.push(`variété des stories : une seule famille pour ${stories.length} stories (au moins 2 : quiz, question, mythe_realite, signes, erreur…)`);
  // Reels animés : 1 par semaine au plus pour commencer (29/11/2026). Aucun n'est obligatoire.
  if (videos.length > 1) defauts.push(`Reels animés : ${videos.length} dans le lot (1 au plus par semaine pour commencer)`);
}

const nPosts = posts.length, nStories = rows.filter((r) => r.Format_Post === 'story').length;
const nOffre = posts.filter(({ r }) => r.Serie === 'OFFRE').length;
console.log(`${nPosts} post(s), ${nStories} story(ies), ${videos.length} Reel(s) animé(s), ${nOffre} OFFRE`);
if (lundi && (nPosts < 8 || nPosts > 10)) defauts.push(`cadence : ${nPosts} posts (attendu 8 à 10)`);
if (nStories > 3) defauts.push(`cadence : ${nStories} stories (3 au plus par semaine, décision du 04/11/2026)`);
if (nOffre > 1) defauts.push(`${nOffre} OFFRE (1 au plus par semaine, décision du 04/11/2026)`);
// Variété des univers sur la semaine (posts et Reels, hors stories). Passe à qa-lot le lot ET les lignes
// déjà en base pour la semaine, sinon le plafond des fondamentaux ne voit que le nouveau lot.
if (lundi) {
  const pu = rows.filter((r) => r.Format_Post !== 'story');
  const cu = {};
  for (const r of pu) cu[r.Univers || '(vide)'] = (cu[r.Univers || '(vide)'] || 0) + 1;
  const nFond = cu.fondamentaux_commercants || 0;
  const nActu = UNIVERS_ACTU.reduce((t, u) => t + (cu[u] || 0), 0);
  const nU = Object.keys(cu).filter((u) => UNIVERS.includes(u)).length;
  console.log('univers : ' + Object.entries(cu).map(([u, n]) => `${u} ${n}`).join(' · '));
  if (nFond > FOND_MAX) defauts.push(`univers : ${nFond} posts « fondamentaux_commercants » (Google, WhatsApp, paiement en boutique) — ${FOND_MAX} au plus par semaine (reglages-ligne.json) ; remplace-les par de l'IA, des tendances marketing, du business Afrique…`);
  if (pu.length >= 5 && nU < 4) defauts.push(`univers : ${nU} univers différents — au moins 4 par semaine (docs/growth-kb/14-ligne-ouverte.md)`);
  if (pu.length >= 5 && nActu < 2) defauts.push(`univers : ${nActu} post(s) IA/outils, tendances marketing ou business Afrique — au moins 2 par semaine`);
  // Rotation des directions : au moins 1 post de chaque, jamais 3 de suite identiques sur un réseau.
  const pd = pu.filter((r) => ['post', 'carrousel'].includes(r.Format_Post));
  if (pd.length >= 4) for (const d of DIRECTIONS) if (!pd.some((r) => r.Direction === d)) defauts.push(`directions : aucun post « ${d} » cette semaine — au moins 1 post de chaque direction (A editorial, D carnet)`);
  const parReseau = {};
  for (const r of [...pd].sort((a, b) => String(a.Date_Publication_Prevue).localeCompare(String(b.Date_Publication_Prevue)))) (parReseau[r.Reseau] ||= []).push(r.Direction);
  for (const [res, ds] of Object.entries(parReseau)) for (let k = 2; k < ds.length; k++) if (ds[k] && ds[k] === ds[k - 1] && ds[k] === ds[k - 2]) { defauts.push(`directions : « ${ds[k]} » trois fois de suite sur ${res} — alterne A et D`); break; }
}
if (defauts.length) { console.log(`✖ ${defauts.length} défaut(s) :`); for (const d of defauts) console.log('  - ' + d); process.exit(1); }
console.log('✔ aucun défaut mécanique');
