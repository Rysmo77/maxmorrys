#!/usr/bin/env node
// Miniatures YouTube 1280×720 dans la charte (DS produit, directions A Éditorial et D Carnet).
// Photos de Max : design/studio/visage/selection/ (privées, jamais versionnées). Les PNG sortent
// dans _bmad-output/youtube/miniatures/ — à NE PAS publier sans le choix de Max.
//   node scripts/growth/miniatures-youtube.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { Resvg } from '@resvg/resvg-js';

const F = 'mobile/assets/fonts/';
const fontFiles = ['Fraunces_900Black.ttf', 'Fraunces_700Bold.ttf', 'SchibstedGrotesk_600SemiBold.ttf', 'SchibstedGrotesk_700Bold.ttf', 'JetBrainsMono_700Bold.ttf'].map((f) => F + f);
const OUT = '_bmad-output/youtube/miniatures';
mkdirSync(OUT, { recursive: true });
const C = { ink: '#0E1116', paper: '#FFFFFF', paper2: '#F5F7F9', night: '#0A0D11', forme: '#0057BC', informe: '#F38B0A', informeTexte: '#A35A00', transforme: '#6C23DD', digitalise: '#02AC9C', digitaliseTexte: '#00796D', corail: '#FF6E7F' };
const W = 1280, H = 720;

async function photo(nom, w, h, pos = 'attention') {
  const b = await sharp(`design/studio/visage/selection/${nom}.jpg`).rotate().resize(w, h, { fit: 'cover', position: pos }).jpeg({ quality: 90 }).toBuffer();
  return 'data:image/jpeg;base64,' + b.toString('base64');
}
// Taille de titre qui tient dans la largeur donnée (Fraunces Black ≈ 0,58 em par caractère).
const taille = (t, largeur, max) => Math.floor(Math.min(max, largeur / (t.length * 0.58)));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const logo = 'data:image/png;base64,' + readFileSync('public/icone-mm.png').toString('base64');

function rendre(nom, svg) {
  const png = new Resvg(svg, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Schibsted Grotesk' }, fitTo: { mode: 'width', value: W } }).render().asPng();
  writeFileSync(`${OUT}/${nom}.png`, png); console.log(`${OUT}/${nom}.png`);
}

// A clair : page de magazine, photo cadrée à droite, grand titre à gauche.
async function editorialClair({ nom, folio, l1, l2, accent, teinte, img, pos }) {
  const p = await photo(img, 470, 600, pos);
  rendre(nom, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/><rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="${C.paper2}" stroke-width="20"/>
  <text x="70" y="96" font-family="JetBrains Mono" font-weight="700" font-size="28" letter-spacing="4" fill="${C.ink}">${esc(folio)}</text>
  <rect x="70" y="116" width="660" height="6" fill="${C.ink}"/>
  <text x="66" y="330" font-family="Fraunces" font-weight="900" font-size="${taille(l1, 660, 148)}" letter-spacing="-4" fill="${C.ink}">${esc(l1)}</text>
  <text x="66" y="480" font-family="Fraunces" font-weight="900" font-size="${taille(l2, 660, 148)}" letter-spacing="-4" fill="${teinte}">${esc(l2)}</text>
  <rect x="70" y="520" width="${Math.min(620, l2.length * 70)}" height="14" fill="${accent}" opacity=".9"/>
  <image href="${logo}" x="70" y="600" width="56" height="56"/>
  <text x="140" y="640" font-family="Fraunces" font-weight="700" font-size="34" fill="${C.ink}">Max-Morrys</text>
  <rect x="760" y="60" width="470" height="600" fill="${C.ink}"/><image href="${p}" x="760" y="60" width="470" height="600"/>
  <rect x="760" y="60" width="470" height="600" fill="none" stroke="${C.ink}" stroke-width="6"/>
  </svg>`);
}
// A nuit : même grille, fond nuit, photo pleine hauteur à droite avec fondu.
async function editorialNuit({ nom, folio, l1, l2, teinte, img, pos }) {
  const p = await photo(img, 640, 720, pos);
  rendre(nom, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
  <linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="${C.night}"/><stop offset=".35" stop-color="${C.night}" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="${C.night}"/><image href="${p}" x="640" y="0" width="640" height="720"/><rect x="640" y="0" width="640" height="720" fill="url(#f)"/>
  <text x="70" y="110" font-family="JetBrains Mono" font-weight="700" font-size="28" letter-spacing="4" fill="${teinte}">${esc(folio)}</text>
  <text x="66" y="330" font-family="Fraunces" font-weight="900" font-size="${taille(l1, 640, 150)}" letter-spacing="-4" fill="#FFFFFF">${esc(l1)}</text>
  <text x="66" y="490" font-family="Fraunces" font-weight="900" font-size="${taille(l2, 640, 150)}" letter-spacing="-4" fill="${teinte}">${esc(l2)}</text>
  <rect x="70" y="560" width="520" height="8" fill="url(#arc)"/>
  <defs><linearGradient id="arc"><stop offset="0" stop-color="${C.forme}"/><stop offset=".25" stop-color="${C.transforme}"/><stop offset=".5" stop-color="${C.corail}"/><stop offset=".75" stop-color="${C.informe}"/><stop offset="1" stop-color="${C.digitalise}"/></linearGradient></defs>
  <image href="${logo}" x="70" y="610" width="52" height="52"/><text x="134" y="648" font-family="Fraunces" font-weight="700" font-size="32" fill="#FFFFFF">Max-Morrys</text>
  </svg>`);
}
// D carnet : papier quadrillé, polaroid incliné, surligneur et flèche dessinée.
async function carnet({ nom, l1, l2, note, surligneur, teinte, img, pos }) {
  const p = await photo(img, 400, 440, pos);
  let grille = ''; for (let x = 0; x <= W; x += 40) grille += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#DCE6F2" stroke-width="1.5"/>`; for (let y = 0; y <= H; y += 40) grille += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#DCE6F2" stroke-width="1.5"/>`;
  rendre(nom, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#FBFCFE"/>${grille}
  <rect x="64" y="300" width="${Math.min(660, l2.length * taille(l2, 660, 132) * 0.58 + 10)}" height="70" fill="${surligneur}" opacity=".55" transform="rotate(-1.5 64 300)"/>
  <text x="66" y="230" font-family="Fraunces" font-weight="900" font-size="${taille(l1, 660, 132)}" letter-spacing="-3" fill="${C.ink}">${esc(l1)}</text>
  <text x="66" y="370" font-family="Fraunces" font-weight="900" font-size="${taille(l2, 660, 132)}" letter-spacing="-3" fill="${teinte}">${esc(l2)}</text>
  <text x="70" y="480" font-family="Schibsted Grotesk" font-weight="700" font-size="44" fill="${C.ink}">${esc(note)}</text>
  <path d="M${90 + note.length * 22} 466 C ${130 + note.length * 22} 466, 660 440, 712 400" fill="none" stroke="${teinte}" stroke-width="6" stroke-linecap="round"/>
  <path d="M684 388 L 704 398 L 690 418" fill="none" stroke="${teinte}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="rotate(4 980 360)"><rect x="770" y="110" width="440" height="520" fill="#FFFFFF" stroke="#E3E7EC" stroke-width="2"/>
  <image href="${p}" x="790" y="130" width="400" height="440"/><rect x="930" y="92" width="150" height="40" fill="${C.corail}" opacity=".55"/></g>
  <image href="${logo}" x="70" y="600" width="52" height="52"/><text x="134" y="638" font-family="Fraunces" font-weight="700" font-size="32" fill="${C.ink}">Max-Morrys</text>
  <rect x="0" y="${H - 22}" width="${W}" height="22" fill="${C.informe}"/><rect x="0" y="${H - 22}" width="${W}" height="22" fill="url(#wax)"/>
  <defs><pattern id="wax" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 11 L11 0 L22 11 L11 22Z" fill="${C.forme}"/><circle cx="33" cy="11" r="5" fill="${C.paper}"/></pattern></defs>
  </svg>`);
}

// Capsule 1 — 7 tendances 2027 (informe, orange)
await editorialClair({ nom: 'c1-A-editorial-clair', folio: 'MARKETING DIGITAL · AFRIQUE', l1: '7 tendances', l2: '2027', accent: C.corail, teinte: C.informeTexte, img: '01_portrait_site_original', pos: 'north' });
await editorialNuit({ nom: 'c1-B-editorial-nuit', folio: 'MARKETING DIGITAL · AFRIQUE', l1: '7 tendances', l2: '2027', teinte: C.informe, img: 'IMG_0083', pos: 'north' });
await carnet({ nom: 'c1-C-carnet', l1: '7 tendances', l2: 'pour 2027', note: 'Afrique francophone', surligneur: C.informe, teinte: C.informeTexte, img: 'IMG_0084', pos: 'attention' });
// Capsule 2 — Ton site avec l'IA (digitalise, turquoise)
await editorialClair({ nom: 'c2-A-editorial-clair', folio: "L'OUTIL · TUTORIEL", l1: 'Ton site', l2: "avec l'IA", accent: C.digitalise, teinte: C.digitaliseTexte, img: 'IMG_1955', pos: 'centre' });
await editorialNuit({ nom: 'c2-B-editorial-nuit', folio: "L'OUTIL · TUTORIEL", l1: 'Ton site', l2: "avec l'IA", teinte: C.digitalise, img: 'IMG_0351', pos: 'centre' });
await carnet({ nom: 'c2-C-carnet', l1: 'Ton site', l2: "avec l'IA", note: 'En une soirée, sans coder', surligneur: C.digitalise, teinte: C.digitaliseTexte, img: 'IMG_0082', pos: 'attention' });

// Bannière de chaîne 2560 × 1440 : tout le texte dans la zone sûre centrale 1546 × 423.
{
  const BW = 2560, BH = 1440, zx = (BW - 1546) / 2, zy = (BH - 423) / 2;
  let grille = ''; for (let x = 0; x <= BW; x += 64) grille += `<line x1="${x}" y1="0" x2="${x}" y2="${BH}" stroke="#E8EEF5" stroke-width="2"/>`; for (let y = 0; y <= BH; y += 64) grille += `<line x1="0" y1="${y}" x2="${BW}" y2="${y}" stroke="#E8EEF5" stroke-width="2"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${BW}" height="${BH}"><defs>
  <linearGradient id="arc"><stop offset="0" stop-color="${C.forme}"/><stop offset=".25" stop-color="${C.transforme}"/><stop offset=".5" stop-color="${C.corail}"/><stop offset=".75" stop-color="${C.informe}"/><stop offset="1" stop-color="${C.digitalise}"/></linearGradient></defs>
  <rect width="${BW}" height="${BH}" fill="#FBFCFE"/>${grille}
  <rect x="0" y="${BH - 60}" width="${BW}" height="60" fill="url(#arc)"/><rect x="0" y="0" width="${BW}" height="60" fill="url(#arc)"/>
  <image href="${logo}" x="${zx}" y="${zy + 40}" width="150" height="150"/>
  <text x="${zx + 190}" y="${zy + 150}" font-family="Fraunces" font-weight="900" font-size="120" letter-spacing="-3" fill="${C.ink}">Max-Morrys</text>
  <text x="${zx + 4}" y="${zy + 290}" font-family="Schibsted Grotesk" font-weight="700" font-size="62" fill="${C.ink}">Marketing digital, IA et business en Afrique francophone</text>
  <text x="${zx + 4}" y="${zy + 380}" font-family="JetBrains Mono" font-weight="700" font-size="40" letter-spacing="6" fill="${C.informeTexte}">TENDANCES · OUTILS IA · BUSINESS AFRIQUE</text>
  </svg>`;
  mkdirSync('_bmad-output/youtube/chaine', { recursive: true });
  writeFileSync('_bmad-output/youtube/chaine/banniere.png', new Resvg(svg, { font: { fontFiles, loadSystemFonts: false }, fitTo: { mode: 'width', value: BW } }).render().asPng());
  console.log('_bmad-output/youtube/chaine/banniere.png');
}
