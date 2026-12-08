import { describe, expect, it } from 'vitest';

import { stripMarkdown } from '../src/prerender/html';

/**
 * Les articles sont stockés en HTML (éditeur riche). Avant le 08/12/2026, le corps pré-rendu
 * montrait à Googlebot `<h1>…</h1><p>…` en TEXTE, échappé — sur tous les articles.
 */
describe('stripMarkdown sur un corps HTML', () => {
  it('retire les balises et sépare les blocs en paragraphes', () => {
    const out = stripMarkdown('<h1>50 000 FCFA : le guide</h1><p>Tu as mis <strong>50 000</strong> de côté.</p><ul><li>Un</li><li>Deux</li></ul>');
    expect(out).not.toMatch(/<[a-z/]/i);
    expect(out).toContain('50 000 FCFA : le guide\n\nTu as mis 50 000 de côté.');
    expect(out).toContain('Un');
    expect(out).toContain('Deux');
  });

  it('décode les entités après avoir retiré les balises', () => {
    expect(stripMarkdown('<p>Prix &lt; 10&nbsp;000 &amp; c&#39;est tout &eacute;</p>')).toBe("Prix < 10 000 & c'est tout é");
  });

  it('laisse le Markdown pur inchangé dans son traitement', () => {
    expect(stripMarkdown('## Titre\n\nUn [lien](https://x.y) et du **gras**.')).toBe('Titre\n\nUn lien et du gras.');
  });
});
