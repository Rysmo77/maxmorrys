/**
 * Échappement HTML repris tel quel des Cloud Functions.
 *
 * ⚠️ L'apostrophe n'est **pas** échappée — les valeurs ne sont injectées que dans
 * des attributs délimités par des guillemets doubles. Ajouter `&#39;` produirait
 * un HTML différent de l'actuel et ferait échouer le test de parité.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ENTITES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  laquo: '«', raquo: '»', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
  hellip: '…', ndash: '–', mdash: '—', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç',
};

/**
 * Retire les balises HTML et décode les entités.
 *
 * ⛔ LES ARTICLES SONT STOCKÉS EN HTML (éditeur riche), pas en Markdown. Sans ce passage,
 * `<h1>…</h1><p>…` traversait `stripMarkdown` intact puis était ÉCHAPPÉ dans le corps
 * pré-rendu : Googlebot lisait les balises comme du texte (relevé le 08/12/2026 sur tous les
 * articles). Les fins de bloc deviennent des sauts de paragraphe, que le rendu du corps
 * découpe ensuite. Les balises sont retirées AVANT le décodage, pour qu'un `&lt;` légitime
 * du texte ne soit jamais pris pour une balise.
 */
export function stripHtml(value: string): string {
  if (!/<[a-z!/][^>]*>/i.test(value) && !/&[#a-z0-9]+;/i.test(value)) return value;
  return value
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|ul|ol|blockquote|pre|table|tr|section|article|figure)>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, nom: string) => ENTITES[nom.toLowerCase()] ?? m)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n');
}

/** Retire la syntaxe markdown — et le HTML, voir `stripHtml` — pour extraire un corps en texte brut. */
export function stripMarkdown(markdown: string): string {
  return stripHtml(markdown)
    .replace(/```[\s\S]*?```/g, '') // blocs de code
    .replace(/`[^`]*`/g, '') // code inline
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // liens → texte
    .replace(/^#{1,6}\s+/gm, '') // titres
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1') // gras/italique
    .replace(/^>\s+/gm, '') // citations
    .replace(/^[-*+]\s+/gm, '') // puces
    .replace(/^\d+\.\s+/gm, '') // listes numérotées
    .replace(/\n{3,}/g, '\n\n') // regroupement des sauts de ligne
    .trim();
}
