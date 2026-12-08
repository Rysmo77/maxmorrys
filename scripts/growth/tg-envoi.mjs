#!/usr/bin/env node
// Envoie à Max, sur Telegram, des images en FICHIERS (pleine qualité, sans compression) :
//   node scripts/growth/tg-envoi.mjs --legende "Couvertures À la une" fichier1.png fichier2.png …
//   node scripts/growth/tg-envoi.mjs --texte "Un message simple"            (texte seul, aperçu des liens coupé)
//   node scripts/growth/tg-envoi.mjs --video story.mp4 --legende "Reel d'essai"   (lecteur vidéo ; > 50 Mo : fichier)
// Usage interne (message à Max seulement, jamais une publication). Jeton et conversation lus
// dans la table NocoDB Config, jamais affichés. 10 fichiers au plus par album (limite Telegram).
import { readFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';

const CONFIG = 'mo6ubcgxi9x4u7d';
const die = (m, c = 1) => { console.error('✖ ' + m); process.exit(c); };
if (!process.env.NOCODB_TOKEN) for (const f of [resolve(process.cwd(), '.env.local'), '/etc/mm-agents/env']) {
  if (!existsSync(f)) continue;
  for (const l of readFileSync(f, 'utf8').split('\n')) { const m = l.match(/^\s*(?:export\s+)?(NOCODB_[A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, ''); }
}
const args = process.argv.slice(2); let legende = '';
const i = args.indexOf('--legende'); if (i >= 0) { legende = args[i + 1] || ''; args.splice(i, 2); }
let video = null; const v = args.indexOf('--video'); if (v >= 0) { video = args[v + 1] || ''; args.splice(v, 2); if (!existsSync(video)) die('vidéo introuvable : ' + video); }
let texte = null; const t = args.indexOf('--texte'); if (t >= 0) { texte = args[t + 1] || ''; args.splice(t, 2); }
const fichiers = args; if (texte === null && video === null && (!fichiers.length || fichiers.length > 10)) die('1 à 10 fichiers, --video ou --texte');
const base = (process.env.NOCODB_URL || 'https://noco.maxmorrys.me').replace(/\/$/, '');
async function cfg(cle) {
  const r = await fetch(`${base}/api/v2/tables/${CONFIG}/records?where=${encodeURIComponent(`(Cle,eq,${cle})`)}&fields=Cle,Valeur&limit=1`, { headers: { 'xc-token': process.env.NOCODB_TOKEN } });
  if (!r.ok) die('NocoDB HTTP ' + r.status); return String((await r.json()).list?.[0]?.Valeur ?? '').trim();
}
const token = await cfg('TELEGRAM_BOT_TOKEN'), chat = await cfg('TELEGRAM_CHAT_ID');
if (!token || !chat) die('Telegram absent de Config', 3);
if (texte !== null) {
  const j = await (await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text: texte, disable_web_page_preview: true }) })).json();
  if (!j.ok) die('Telegram : ' + String(j.description).slice(0, 200));
  console.log('envoyé : texte'); process.exit(0);
}
if (video !== null) {
  // sendVideo : lecture dans la conversation, jusqu'à 50 Mo (limite de l'API des bots).
  const octets = readFileSync(video);
  const lourd = octets.length > 50 * 1024 * 1024;
  const fv = new FormData(); fv.append('chat_id', chat);
  fv.append(lourd ? 'document' : 'video', new Blob([octets], { type: 'video/mp4' }), basename(video));
  if (!lourd) fv.append('supports_streaming', 'true');
  if (legende) fv.append('caption', legende);
  const j = await (await fetch(`https://api.telegram.org/bot${token}/${lourd ? 'sendDocument' : 'sendVideo'}`, { method: 'POST', body: fv })).json();
  if (!j.ok) die('Telegram : ' + String(j.description).slice(0, 200));
  console.log(`envoyé : vidéo (${Math.round(octets.length / 1024)} Ko${lourd ? ', en fichier' : ''})`); process.exit(0);
}
const fd = new FormData(); fd.append('chat_id', chat);
const media = fichiers.map((f, k) => ({ type: 'document', media: `attach://f${k}`, ...(k === fichiers.length - 1 && legende ? { caption: legende } : {}) }));
fichiers.forEach((f, k) => fd.append(`f${k}`, new Blob([readFileSync(f)], { type: 'image/png' }), basename(f)));
const methode = fichiers.length === 1 ? 'sendDocument' : 'sendMediaGroup';
if (fichiers.length === 1) { fd.delete('f0'); fd.append('document', new Blob([readFileSync(fichiers[0])], { type: 'image/png' }), basename(fichiers[0])); if (legende) fd.append('caption', legende); }
else fd.append('media', JSON.stringify(media));
const j = await (await fetch(`https://api.telegram.org/bot${token}/${methode}`, { method: 'POST', body: fd })).json();
if (!j.ok) die('Telegram : ' + String(j.description).slice(0, 200));
console.log(`envoyé : ${fichiers.length} fichier(s)`);
