#!/usr/bin/env node
// Couvertures des « À la une » Instagram (story 1080 × 1920), dans le design system produit.
// Instagram recadre la couverture en rond au centre : tout l'essentiel tient dans le disque
// central. Jetons et glyphes IMPORTÉS du DS (pas recopiés). Aucun texte, aucun emoji (charte).
//   node scripts/growth/a-la-une.mjs   → _bmad-output/growth/a-la-une/<nom>.png
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { MM_ICONS } from '../../src/design-system/icons.ts';

const OUT = '_bmad-output/growth/a-la-une';
mkdirSync(OUT, { recursive: true });
const NIGHT = '#0A0D11';
// Teintes du DS et leur territoire (colors.css) : la couleur est une information.
const T = {
  forme: ['#0057BC', '#6C23DD'],        // Je te forme
  informe: ['#F38B0A', '#FF6E7F'],      // Je t'informe
  digitalise: ['#02AC9C', '#0057BC'],   // Je te digitalise
  transforme: ['#6C23DD', '#0057BC'],   // Je te transforme
};
const ARC = ['#0057BC', '#6C23DD', '#FF6E7F', '#F38B0A', '#02AC9C'];

const UNES = [
  { nom: '1-commence-ici', logo: true },
  { nom: '2-astuces', icone: 'zap', t: 'forme' },
  { nom: '3-decryptages', icone: 'search', t: 'informe' },
  { nom: '4-tarifs', icone: 'tag', t: 'digitalise' },
  { nom: '5-apparitions', icone: 'globe', t: 'transforme' },
];

// Glyphes hors design system, seulement pour comparer des variantes (jamais dans le DS sans décision).
const EXTRA = { avion: { p: ['M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z'], w: 2 } };
// Variantes : node scripts/growth/a-la-une.mjs --variantes apparitions globe,pin,route,avion
const vi = process.argv.indexOf('--variantes');
if (vi > 0) {
  const base = UNES.find((u) => u.nom.endsWith(process.argv[vi + 1]));
  UNES.length = 0;
  for (const ic of process.argv[vi + 2].split(',')) UNES.push({ ...base, nom: `${base.nom}--${ic}`, icone: ic });
}
const W = 1080, H = 1920, CX = 540, CY = 960, R = 330;
const logoB64 = readFileSync('public/icone-mm.png').toString('base64');

function glyphe(name, size, couleur) {
  const g = MM_ICONS[name] || EXTRA[name]; if (!g) throw new Error('glyphe inconnu : ' + name);
  const s = size / 24, w = g.w ?? 2.2;
  const attrs = `fill="none" stroke="${couleur}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const parts = [
    ...(g.p || []).map((d) => `<path d="${d}"/>`),
    ...(g.c || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`),
    ...(g.r || []).map(([x, y, w2, h, rx]) => `<rect x="${x}" y="${y}" width="${w2}" height="${h}" rx="${rx}"/>`),
  ];
  if (g.fill) parts.push(`<path d="${g.fill}" fill="${couleur}" stroke="none"/>`);
  return `<g transform="translate(${CX - size / 2} ${CY - size / 2}) scale(${s})" ${attrs}>${parts.join('')}</g>`;
}

function svg(u) {
  const [a, b] = u.logo ? [ARC[0], ARC[1]] : T[u.t];
  const stops = (cols) => cols.map((c, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${c}"/>`).join('');
  const centre = u.logo
    ? `<rect x="${CX - 210}" y="${CY - 210}" width="420" height="420" rx="118" fill="#FFFFFF"/>
       <image x="${CX - 180}" y="${CY - 180}" width="360" height="360" href="data:image/png;base64,${logoB64}"/>`
    : `<circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#t)"/>
       <circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#lustre)"/>
       ${glyphe(u.icone, 300, '#FFFFFF')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="t" x1="0" y1="0" x2="1" y2="1">${stops([a, b])}</linearGradient>
    <linearGradient id="arc" x1="0" y1="0" x2="1" y2="0.2">${stops(ARC)}</linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${a}" stop-opacity="0.38"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
    <radialGradient id="lustre" cx="0.32" cy="0.25" r="0.75"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.22"/><stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${NIGHT}"/>
  <circle cx="${CX}" cy="${CY}" r="620" fill="url(#halo)"/>
  <circle cx="${CX}" cy="${CY}" r="${R + 44}" fill="none" stroke="url(#arc)" stroke-width="10" opacity="${u.logo ? 1 : 0.85}"/>
  ${centre}
</svg>`;
}

for (const u of UNES) {
  const png = new Resvg(svg(u), { fitTo: { mode: 'width', value: W } }).render().asPng();
  writeFileSync(`${OUT}/${u.nom}.png`, png);
  console.log(`${OUT}/${u.nom}.png`);
}
