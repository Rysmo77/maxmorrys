#!/usr/bin/env node
// Calendrier maître et checklists de lancement multicanal (organisation du 15/12/2026,
// docs/growth-kb/18-organisation.md et 19-playbook-lancement.md).
//
// Une ligne NocoDB `Lancements` = un événement (formation mise en ligne, capsule YouTube, épisode
// de podcast, article pilier, offre, fête, campagne). Sa checklist (JSON) liste, par canal, les
// tâches à faire avant/après la date, avec responsable, échéance relative (J-21 … J+7) et statut.
//
//   node scripts/growth/lancements.mjs init                         crée la table si elle manque
//   node scripts/growth/lancements.mjs modeles                      types et canaux disponibles
//   node scripts/growth/lancements.mjs creer --titre "…" --type formation --date 2027-02-03 \
//        --responsable Khady [--pole academie] [--canaux site,reseaux,email,…] [--notes "…"] [--apply]
//   node scripts/growth/lancements.mjs liste [--a-venir 60] [--tous]
//   node scripts/growth/lancements.mjs voir <Id>
//   node scripts/growth/lancements.mjs cocher <Id> <canal>.<n> [--statut fait|na|bloque|a_faire] [--note "…"] [--apply]
//   node scripts/growth/lancements.mjs retard [--jours 0]           tâches dont l'échéance est passée
//   node scripts/growth/lancements.mjs statut <Id> <prevu|en_preparation|pret|lance|suivi|termine|annule> [--apply]
//
// Écriture en simulation par défaut (--apply pour écrire). Le statut « pret » est refusé tant
// que la page du site ET le paiement ne sont pas cochés « fait » (règle du playbook : aucune
// annonce avant que la page et le paiement soient en ligne et vérifiés). Aucun secret affiché.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = process.env.NOCODB_BASE || 'ph7ugup4mggzj2y';
const TITRE_TABLE = 'Lancements';
const die = (m, c = 1) => { console.error(`✖ ${m}`); process.exit(c); };

if (!process.env.NOCODB_TOKEN) for (const f of [resolve(process.cwd(), '.env.local'), '/etc/mm-agents/env']) {
  if (!existsSync(f)) continue;
  try {
    for (const l of readFileSync(f, 'utf8').split('\n')) {
      const m = l.match(/^\s*(?:export\s+)?(NOCODB_[A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  } catch { /* illisible */ }
}
const URL_BASE = () => (process.env.NOCODB_URL || 'https://noco.maxmorrys.me').replace(/\/$/, '');
async function noco(path, init = {}) {
  if (!process.env.NOCODB_TOKEN) die('NOCODB_TOKEN absent (.env.local ou /etc/mm-agents/env)', 3);
  const r = await fetch(URL_BASE() + path, { ...init, headers: { 'xc-token': process.env.NOCODB_TOKEN, 'content-type': 'application/json' }, signal: AbortSignal.timeout(20000) });
  const t = await r.text();
  if (!r.ok) die(`NocoDB HTTP ${r.status} : ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}

const TYPES = ['formation', 'capsule', 'episode', 'article', 'offre', 'fete', 'campagne', 'reel', 'carrousel'];
const POLES = ['marketing', 'medias', 'academie', 'site', 'relation_client', 'direction'];
const STATUTS = ['prevu', 'en_preparation', 'pret', 'lance', 'suivi', 'termine', 'annule'];
const ETATS = ['a_faire', 'fait', 'na', 'bloque'];

// Tâches par canal : [libellé, responsable, échéance relative en jours (négatif = avant)].
const T = {
  site: [
    ['Page en ligne (titre, promesse, programme), prix LU DANS LE CODE', 'Rokia + dev', -10],
    ['Paiement testé de bout en bout (Wave, Orange Money, carte)', 'Rokia + dev', -7],
    ['Liens internes, menus, CTA vers la page', 'Rokia', -5],
    ['SEO : titre, description, prérendu Worker (deux miroirs), sitemap, `npm run seo:check` vert', 'Rokia', -5],
    ['Contrôle en ligne : page vue par un robot (curl -A Googlebot) + aperçu de partage', 'Rokia', -3],
  ],
  rysmo: [['Base de connaissance Rysmo et FAQ support à jour (prix, dates, liens)', 'Josiane', -5]],
  reseaux: [
    ['Posts annonce + éducatifs (dans le lot, Direction et Univers posés)', 'Mariam', -7],
    ['Stories (dans le plafond de la semaine)', 'Mariam', -3],
    ['Reel animé (studio, standard v3, test de compréhension)', 'Kader', -5],
  ],
  email: [['Séquence Brevo : épreuve envoyée et validée par Max avant tout envoi réel', 'Serge', -7]],
  blog: [['Article de fond lié (brouillon déposé, lint vert)', 'Aminata', -7]],
  youtube: [['Mention / capsule dédiée, description et lien vers la page', 'Sékou', -7]],
  podcast: [['Mention dans un épisode, notes d\'épisode avec lien', 'Seynabou', -7]],
  whatsapp: [['Message aux contacts opt-in (modèle validé par Max)', 'Serge', 0]],
  suivi: [
    ['J+1 : vérifier publications, page, paiement, liens', 'Babacar', 1],
    ['J+7 : bilan chiffré (vues, clics, inscriptions, ventes) et retours support', 'Babacar', 7],
  ],
};
const MODELES = {
  formation: ['site', 'rysmo', 'reseaux', 'email', 'blog', 'youtube', 'podcast', 'whatsapp', 'suivi'],
  offre: ['site', 'rysmo', 'reseaux', 'email', 'whatsapp', 'suivi'],
  capsule: ['reseaux', 'blog', 'email', 'suivi'],
  episode: ['reseaux', 'blog', 'email', 'suivi'],
  article: ['reseaux', 'email', 'suivi'],
  campagne: ['site', 'reseaux', 'email', 'suivi'],
  fete: ['reseaux', 'suivi'],
  reel: ['reseaux', 'suivi'],
  carrousel: ['reseaux', 'suivi'],
};
const POLE_PAR_TYPE = { formation: 'academie', offre: 'marketing', capsule: 'medias', episode: 'medias', article: 'marketing', campagne: 'marketing', fete: 'marketing', reel: 'marketing', carrousel: 'marketing' };

function checklist(type, canaux) {
  const c = {};
  for (const canal of canaux) {
    if (!T[canal]) die(`canal inconnu « ${canal} » : ${Object.keys(T).join(', ')}`);
    c[canal] = T[canal].map(([tache, resp, j]) => ({ tache, responsable: resp, j, etat: 'a_faire', note: '' }));
  }
  return c;
}

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const flag = (k) => args.includes('--' + k);
const APPLY = flag('apply');
const jour = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00Z');
const ajoute = (d, n) => { const x = jour(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const auj = () => new Date().toISOString().slice(0, 10);

let tableId = process.env.NOCODB_TABLE_LANCEMENTS || '';
async function table(creerSiAbsente = false) {
  if (tableId) return tableId;
  const j = await noco(`/api/v2/meta/bases/${BASE}/tables`);
  const t = (j.list || []).find((x) => x.title === TITRE_TABLE);
  if (t) return (tableId = t.id);
  if (!creerSiAbsente) die(`table « ${TITRE_TABLE} » absente : lance d'abord \`lancements.mjs init\``, 3);
  const sel = (opts) => ({ colOptions: { options: opts.map((o) => ({ title: o })) } });
  const corps = {
    table_name: 'lancements', title: TITRE_TABLE,
    columns: [
      { column_name: 'titre', title: 'Titre', uidt: 'SingleLineText', pv: true },
      { column_name: 'type', title: 'Type', uidt: 'SingleSelect', ...sel(TYPES) },
      { column_name: 'date_lancement', title: 'Date_Lancement', uidt: 'Date' },
      { column_name: 'pole', title: 'Pole', uidt: 'SingleSelect', ...sel(POLES) },
      { column_name: 'responsable', title: 'Responsable', uidt: 'SingleLineText' },
      { column_name: 'canaux', title: 'Canaux', uidt: 'SingleLineText' },
      { column_name: 'statut', title: 'Statut', uidt: 'SingleSelect', ...sel(STATUTS) },
      { column_name: 'checklist', title: 'Checklist', uidt: 'LongText' },
      { column_name: 'liens', title: 'Liens', uidt: 'LongText' },
      { column_name: 'notes', title: 'Notes', uidt: 'LongText' },
    ],
  };
  const r = await noco(`/api/v2/meta/bases/${BASE}/tables`, { method: 'POST', body: JSON.stringify(corps) });
  console.log(`✔ table « ${TITRE_TABLE} » créée (${r.id})`);
  return (tableId = r.id);
}
const lire = async (id) => noco(`/api/v2/tables/${await table()}/records/${id}`);
const tous = async () => {
  const out = []; let off = 0;
  for (;;) { const j = await noco(`/api/v2/tables/${await table()}/records?limit=200&offset=${off}&sort=Date_Lancement`); out.push(...(j.list || [])); if (j.pageInfo?.isLastPage !== false) break; off += 200; }
  return out;
};
const ck = (r) => { try { return JSON.parse(r.Checklist || '{}'); } catch { return {}; } };
const avancement = (c) => { let f = 0, n = 0; for (const l of Object.values(c)) for (const t of l) { if (t.etat === 'na') continue; n++; if (t.etat === 'fait') f++; } return `${f}/${n}`; };

const [cmd, a1, a2] = args.filter((x, i) => !x.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && !['--apply', '--tous'].includes(args[i - 1])));

switch (cmd) {
  case 'init': { const id = await table(true); console.log(`table ${TITRE_TABLE} : ${id}`); break; }
  case 'modeles': {
    for (const [t, c] of Object.entries(MODELES)) console.log(`${t.padEnd(10)} → ${c.join(', ')}`);
    console.log('\ncanaux :'); for (const [c, l] of Object.entries(T)) for (const [tache, resp, j] of l) console.log(`  ${c.padEnd(9)} J${j >= 0 ? '+' : ''}${j}  ${resp.padEnd(12)} ${tache}`);
    break;
  }
  case 'creer': {
    const titre = opt('titre'), type = opt('type'), date = opt('date');
    if (!titre || !TYPES.includes(type) || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) die('--titre, --type (' + TYPES.join('|') + ') et --date AAAA-MM-JJ requis');
    const canaux = opt('canaux') ? opt('canaux').split(',').map((s) => s.trim()) : MODELES[type];
    const ligne = { Titre: titre, Type: type, Date_Lancement: date, Pole: opt('pole') || POLE_PAR_TYPE[type], Responsable: opt('responsable') || 'Babacar', Canaux: canaux.join(','), Statut: 'prevu', Checklist: JSON.stringify(checklist(type, canaux)), Notes: opt('notes') || '' };
    if (!POLES.includes(ligne.Pole)) die(`pôle inconnu : ${POLES.join(', ')}`);
    if (!APPLY) { console.log('[simulation]', JSON.stringify({ ...ligne, Checklist: `${canaux.length} canaux, ${avancement(JSON.parse(ligne.Checklist))} tâches` })); break; }
    const r = await noco(`/api/v2/tables/${await table(true)}/records`, { method: 'POST', body: JSON.stringify(ligne) });
    console.log(JSON.stringify({ id: r.Id ?? r.id, titre, date, canaux }));
    break;
  }
  case 'liste': {
    const fen = Number(opt('a-venir') || 60); const lim = ajoute(auj(), fen);
    for (const r of await tous()) {
      if (!flag('tous') && (['termine', 'annule'].includes(r.Statut) || String(r.Date_Lancement) > lim)) continue;
      console.log(`${String(r.Id).padStart(3)} ${String(r.Date_Lancement).slice(0, 10)} ${String(r.Statut).padEnd(14)} ${String(r.Type).padEnd(9)} ${avancement(ck(r)).padStart(5)}  ${r.Titre}  (${r.Responsable})`);
    }
    break;
  }
  case 'voir': {
    if (!a1) die('voir <Id>');
    const r = await lire(a1); const c = ck(r);
    console.log(`#${r.Id} ${r.Titre} — ${r.Type}, ${String(r.Date_Lancement).slice(0, 10)}, ${r.Statut}, pôle ${r.Pole}, resp. ${r.Responsable} — ${avancement(c)}`);
    for (const [canal, l] of Object.entries(c)) l.forEach((t, i) => console.log(`  ${canal}.${i + 1}  [${t.etat}]  J${t.j >= 0 ? '+' : ''}${t.j} (${ajoute(r.Date_Lancement, t.j)})  ${t.responsable} — ${t.tache}${t.note ? ' — ' + t.note : ''}`));
    if (r.Notes) console.log('Notes : ' + r.Notes);
    break;
  }
  case 'cocher': {
    if (!a1 || !/^[a-z]+\.\d+$/.test(a2 || '')) die('cocher <Id> <canal>.<n> [--statut fait|na|bloque|a_faire]');
    const etat = opt('statut') || 'fait'; if (!ETATS.includes(etat)) die('statut : ' + ETATS.join('|'));
    const r = await lire(a1); const c = ck(r); const [canal, n] = a2.split('.'); const t = c[canal]?.[Number(n) - 1];
    if (!t) die(`tâche ${a2} introuvable dans #${a1}`);
    t.etat = etat; if (opt('note')) t.note = opt('note');
    if (!APPLY) { console.log(`[simulation] #${a1} ${a2} → ${etat}`); break; }
    await noco(`/api/v2/tables/${await table()}/records`, { method: 'PATCH', body: JSON.stringify({ Id: Number(a1), Checklist: JSON.stringify(c) }) });
    console.log(`✔ #${a1} ${a2} → ${etat} (${avancement(c)})`);
    break;
  }
  case 'statut': {
    if (!a1 || !STATUTS.includes(a2)) die('statut <Id> <' + STATUTS.join('|') + '>');
    const r = await lire(a1); const c = ck(r);
    if (a2 === 'pret' && c.site) {
      const page = c.site[0], paiement = c.site[1];
      if (page?.etat !== 'fait' || paiement?.etat !== 'fait') die('refusé : la page du site (site.1) et le paiement (site.2) doivent être « fait » avant « pret » (playbook)', 2);
    }
    if (!APPLY) { console.log(`[simulation] #${a1} → ${a2}`); break; }
    await noco(`/api/v2/tables/${await table()}/records`, { method: 'PATCH', body: JSON.stringify({ Id: Number(a1), Statut: a2 }) });
    console.log(`✔ #${a1} → ${a2}`);
    break;
  }
  case 'retard': {
    const marge = Number(opt('jours') || 0); const ref = ajoute(auj(), marge); let n = 0;
    for (const r of await tous()) {
      if (['termine', 'annule'].includes(r.Statut)) continue;
      for (const [canal, l] of Object.entries(ck(r))) l.forEach((t, i) => {
        const ech = ajoute(r.Date_Lancement, t.j);
        if (['a_faire', 'bloque'].includes(t.etat) && ech <= ref) { n++; console.log(`#${r.Id} ${canal}.${i + 1} échéance ${ech} [${t.etat}] ${t.responsable} — ${t.tache} — « ${r.Titre} »`); }
      });
    }
    if (!n) console.log('aucune tâche en retard');
    break;
  }
  default: die('commande : init | modeles | creer | liste | voir | cocher | statut | retard');
}
