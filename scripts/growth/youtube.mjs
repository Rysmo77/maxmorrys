#!/usr/bin/env node
// Accès de l'équipe à la chaîne YouTube @maxmorrys-me (YouTube Data API v3 + YouTube Analytics API).
// Préparé le 15/12/2026. Rien ne marche avant l'autorisation unique de Max : ops/youtube-acces.md.
//
//   node scripts/growth/youtube.mjs auth                         autorisation (une fois, navigateur de Max)
//   node scripts/growth/youtube.mjs chaine                       infos et statistiques publiques de la chaîne
//   node scripts/growth/youtube.mjs videos                       liste des vidéos (id, date, titre, vues)
//   node scripts/growth/youtube.mjs stats [--jours 28]           YouTube Analytics : vues, durée, abonnés, par vidéo
//   node scripts/growth/youtube.mjs maj <videoId> [--titre …] [--description-fichier f.md] [--tags a,b,c]
//   node scripts/growth/youtube.mjs miniature <videoId> <image.png|jpg>
//   node scripts/growth/youtube.mjs playlist-creer --titre … [--description …]   (créée PRIVÉE)
//   node scripts/growth/youtube.mjs playlist-ajouter <playlistId> <videoId>
//   node scripts/growth/youtube.mjs chaine-maj [--description-fichier f.md] [--mots-cles "a b c"] [--pays SN]
//   node scripts/growth/youtube.mjs televerser --fichier v.mp4 --titre … [--description-fichier f.md] [--tags …] [--miniature m.png]
//
// Garde-fous :
//   - le téléversement est TOUJOURS en privé ; aucune commande ne rend une vidéo publique (Max publie lui-même) ;
//   - les écritures sont en simulation sauf `--apply` ;
//   - le jeton vit hors du dépôt (~/.config/maxmorrys/youtube-token.json, 600) et n'est jamais affiché.
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync, chmodSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { join, extname } from 'node:path';

const DIR = join(homedir(), '.config', 'maxmorrys');
const CLIENT = join(DIR, 'youtube-client.json'); // téléchargé par Max depuis Google Cloud (ops/youtube-acces.md)
const TOKEN = join(DIR, 'youtube-token.json');
const SCOPES = ['https://www.googleapis.com/auth/youtube.force-ssl', 'https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/yt-analytics.readonly'];
const API = 'https://www.googleapis.com/youtube/v3';

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : undefined; };
const APPLY = args.includes('--apply');
const die = (m, c = 1) => { console.error('✖ ' + m); process.exit(c); };

function client() {
  if (!existsSync(CLIENT)) die(`identifiants OAuth absents : ${CLIENT} (voir ops/youtube-acces.md, étape 4)`, 3);
  const j = JSON.parse(readFileSync(CLIENT, 'utf8')); const c = j.installed || j.web;
  if (!c?.client_id) die('fichier d\'identifiants illisible (type « Application de bureau » attendu)', 3);
  return c;
}
function sauver(t) { mkdirSync(DIR, { recursive: true }); writeFileSync(TOKEN, JSON.stringify(t)); chmodSync(TOKEN, 0o600); }

async function auth() {
  const c = client();
  const serveur = createServer();
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  const redirect = `http://127.0.0.1:${serveur.address().port}`;
  const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: c.client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent' });
  console.log('Ouvre ce lien dans ton navigateur, choisis le compte de la chaîne et autorise :\n\n' + url + '\n');
  const code = await new Promise((ok) => serveur.on('request', (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    res.end(q.get('code') ? 'Autorisation reçue. Tu peux fermer cet onglet.' : 'Autorisation refusée.'); serveur.close(); ok(q.get('code'));
  }));
  if (!code) die('autorisation refusée');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code, client_id: c.client_id, client_secret: c.client_secret, redirect_uri: redirect, grant_type: 'authorization_code' }) });
  const t = await r.json(); if (!t.refresh_token) die('aucun jeton de rafraîchissement reçu : relance `auth`');
  sauver({ refresh_token: t.refresh_token, scope: t.scope, date: new Date().toISOString() });
  console.log(`✔ autorisation enregistrée dans ${TOKEN} (non affichée)`);
}
async function jeton() {
  if (!existsSync(TOKEN)) die('pas encore autorisé : node scripts/growth/youtube.mjs auth (ops/youtube-acces.md)', 3);
  const c = client(); const t = JSON.parse(readFileSync(TOKEN, 'utf8'));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ refresh_token: t.refresh_token, client_id: c.client_id, client_secret: c.client_secret, grant_type: 'refresh_token' }) });
  const j = await r.json(); if (!j.access_token) die('jeton refusé (autorisation retirée ?) : relance `auth`');
  return j.access_token;
}
async function api(chemin, init = {}) {
  const at = await jeton();
  const r = await fetch(chemin.startsWith('http') ? chemin : API + chemin, { ...init, headers: { authorization: 'Bearer ' + at, ...(init.body && !(init.body instanceof Buffer) ? { 'content-type': 'application/json' } : {}), ...(init.headers || {}) } });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  if (!r.ok) die(`API ${r.status} : ${typeof j === 'string' ? j.slice(0, 300) : JSON.stringify(j.error || j).slice(0, 300)}`);
  return j;
}
const simul = (quoi, corps) => { console.log(`[simulation] ${quoi}\n${JSON.stringify(corps, null, 2).slice(0, 1500)}\n→ relancer avec --apply`); };
const lireFichier = (f) => (f ? readFileSync(f, 'utf8').trim() : undefined);

async function main() {
  switch (cmd) {
    case 'auth': return auth();
    case 'chaine': {
      const j = await api('/channels?part=snippet,statistics,brandingSettings&mine=true');
      const c = j.items?.[0]; if (!c) die('aucune chaîne pour ce compte');
      console.log(JSON.stringify({ id: c.id, titre: c.snippet.title, pays: c.snippet.country, abonnes: c.statistics.subscriberCount, videos: c.statistics.videoCount, vues: c.statistics.viewCount, mots_cles: c.brandingSettings?.channel?.keywords, description: c.snippet.description }, null, 2));
      return;
    }
    case 'videos': {
      const ch = await api('/channels?part=contentDetails&mine=true');
      const up = ch.items[0].contentDetails.relatedPlaylists.uploads;
      const pl = await api(`/playlistItems?part=contentDetails&maxResults=50&playlistId=${up}`);
      const ids = pl.items.map((i) => i.contentDetails.videoId).join(',');
      const v = await api(`/videos?part=snippet,statistics,status,contentDetails&id=${ids}`);
      for (const x of v.items) console.log(`${x.snippet.publishedAt.slice(0, 10)}  ${x.id}  ${x.status.privacyStatus.padEnd(8)} ${String(x.statistics.viewCount).padStart(6)} vues  ${x.contentDetails.duration}  ${x.snippet.title}`);
      return;
    }
    case 'stats': {
      const jours = Number(opt('jours') || 28); const fin = new Date(); const debut = new Date(Date.now() - jours * 864e5);
      const d = (x) => x.toISOString().slice(0, 10);
      const q = new URLSearchParams({ ids: 'channel==MINE', startDate: d(debut), endDate: d(fin), metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained', dimensions: 'video', sort: '-views', maxResults: '25' });
      const j = await api('https://youtubeanalytics.googleapis.com/v2/reports?' + q);
      console.log(`Du ${d(debut)} au ${d(fin)} — ${j.columnHeaders.map((h) => h.name).join(' | ')}`);
      for (const r of j.rows || []) console.log(r.join(' | '));
      return;
    }
    case 'maj': {
      const id = args[1]; if (!id) die('videoId manquant');
      const v = (await api(`/videos?part=snippet&id=${id}`)).items?.[0]; if (!v) die('vidéo introuvable');
      const sn = { ...v.snippet, title: opt('titre') || v.snippet.title, description: lireFichier(opt('description-fichier')) ?? v.snippet.description, tags: opt('tags') ? opt('tags').split(',').map((s) => s.trim()) : v.snippet.tags, categoryId: v.snippet.categoryId };
      if (sn.title.length > 100) die('titre > 100 caractères');
      if (!APPLY) return simul(`mise à jour de ${id}`, { title: sn.title, tags: sn.tags, description: sn.description?.slice(0, 300) });
      await api('/videos?part=snippet', { method: 'PUT', body: JSON.stringify({ id, snippet: sn }) });
      return console.log(`✔ ${id} mise à jour (titre, description, tags)`);
    }
    case 'miniature': {
      const [, id, f] = args; if (!id || !f) die('usage : miniature <videoId> <image>');
      if (statSync(f).size > 2 * 1024 * 1024) die('miniature > 2 Mo (limite YouTube)');
      if (!APPLY) return simul(`miniature de ${id}`, { fichier: f });
      await api(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${id}&uploadType=media`, { method: 'POST', body: readFileSync(f), headers: { 'content-type': extname(f) === '.png' ? 'image/png' : 'image/jpeg' } });
      return console.log(`✔ miniature posée sur ${id}`);
    }
    case 'playlist-creer': {
      const corps = { snippet: { title: opt('titre'), description: opt('description') || '' }, status: { privacyStatus: 'private' } };
      if (!corps.snippet.title) die('--titre manquant');
      if (!APPLY) return simul('création de playlist (privée)', corps);
      const j = await api('/playlists?part=snippet,status', { method: 'POST', body: JSON.stringify(corps) });
      return console.log(`✔ playlist privée créée : ${j.id} (Max la rend publique dans YouTube Studio)`);
    }
    case 'playlist-ajouter': {
      const [, pl, vid] = args; if (!pl || !vid) die('usage : playlist-ajouter <playlistId> <videoId>');
      const corps = { snippet: { playlistId: pl, resourceId: { kind: 'youtube#video', videoId: vid } } };
      if (!APPLY) return simul('ajout à la playlist', corps);
      await api('/playlistItems?part=snippet', { method: 'POST', body: JSON.stringify(corps) });
      return console.log('✔ ajoutée');
    }
    case 'chaine-maj': {
      const ch = (await api('/channels?part=brandingSettings&mine=true')).items[0];
      const b = ch.brandingSettings; b.channel = b.channel || {};
      if (opt('description-fichier')) b.channel.description = lireFichier(opt('description-fichier'));
      if (opt('mots-cles')) b.channel.keywords = opt('mots-cles');
      if (opt('pays')) b.channel.country = opt('pays');
      if (!APPLY) return simul('paramétrage de la chaîne', b.channel);
      await api('/channels?part=brandingSettings', { method: 'PUT', body: JSON.stringify({ id: ch.id, brandingSettings: b }) });
      return console.log('✔ chaîne mise à jour');
    }
    case 'televerser': {
      const f = opt('fichier'); if (!f || !existsSync(f)) die('--fichier manquant ou introuvable');
      const meta = { snippet: { title: opt('titre'), description: lireFichier(opt('description-fichier')) || '', tags: opt('tags') ? opt('tags').split(',') : [], categoryId: '27', defaultLanguage: 'fr', defaultAudioLanguage: 'fr' }, status: { privacyStatus: 'private', selfDeclaredMadeForKids: false } };
      if (!meta.snippet.title) die('--titre manquant');
      if (!APPLY) return simul(`téléversement PRIVÉ de ${f} (${(statSync(f).size / 1e6).toFixed(1)} Mo)`, meta);
      const at = await jeton();
      const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', { method: 'POST', headers: { authorization: 'Bearer ' + at, 'content-type': 'application/json', 'x-upload-content-type': 'video/*', 'x-upload-content-length': String(statSync(f).size) }, body: JSON.stringify(meta) });
      if (!init.ok) die(`ouverture du téléversement refusée : ${init.status} ${(await init.text()).slice(0, 200)}`);
      const r = await fetch(init.headers.get('location'), { method: 'PUT', headers: { authorization: 'Bearer ' + at, 'content-type': 'video/*' }, body: readFileSync(f) });
      const j = await r.json(); if (!j.id) die('téléversement échoué : ' + JSON.stringify(j).slice(0, 200));
      console.log(`✔ vidéo téléversée en PRIVÉ : https://youtu.be/${j.id} — Max la relit et la publie dans YouTube Studio`);
      if (opt('miniature')) console.log(`  miniature : node scripts/growth/youtube.mjs miniature ${j.id} ${opt('miniature')} --apply`);
      return;
    }
    default:
      console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
  }
}
main().catch((e) => die(e.message || String(e)));
