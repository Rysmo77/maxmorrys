import { describe, expect, it, vi } from 'vitest';

import type { Firestore } from '@mm/firestore-rest';
import { empreinteArticleEn } from '@mm/shared';

import { enCouvreLaMeta, getContentMeta } from '../src/prerender/content';

/**
 * L'ANGLAIS STOCKÉ D'UN ARTICLE (`en`), LU PAR LE PRÉ-RENDU.
 *
 * À jour (empreinte = sources FR actuelles) : les métas anglaises en sont tirées, sans appel
 * au modèle. Absent ou périmé : la traduction à la volée d'avant, inchangée.
 */

const FR = {
  title: 'Maximiser 50 000 FCFA',
  excerpt: 'Un budget serré.',
  content: '## Titre\n\nLe corps.',
  metaTitle: '',
  metaDescription: 'Description FR',
  slug: 'maximiser',
  slug_en: 'maximize',
  status: 'published',
};

const EN = {
  title: 'Maximize 50,000 FCFA',
  excerpt: 'A tight budget.',
  content: '## Heading\n\nThe body.',
  metaTitle: '',
  metaDescription: 'EN description',
  translatedAt: '2026-12-08T08:00:00.000Z',
};

function db(post: Record<string, unknown>): Firestore {
  return {
    query: vi.fn(async () => [{ id: 'p1', path: 'blog/p1', data: post }]),
  } as unknown as Firestore;
}

describe('pré-rendu d’un article — anglais stocké', () => {
  it('`en` à jour : métas anglaises tirées de `en`, qui couvre la traduction', async () => {
    const post = { ...FR, en: { ...EN, sourceHash: await empreinteArticleEn(FR) } };
    const meta = await getContentMeta(db(post), '/blog/maximize', 'en');
    expect(meta?.en?.h1).toBe('Maximize 50,000 FCFA');
    expect(meta?.en?.title).toBe('Maximize 50,000 FCFA | Max-Morrys');
    expect(meta?.en?.description).toBe('EN description');
    expect(meta?.en?.bodyText).toContain('A tight budget.');
    expect(meta?.en?.bodyText).toContain('The body.');
    expect(enCouvreLaMeta(meta!)).toBe(true);
  });

  it('`en` périmé (source FR modifiée depuis) : ignoré, la traduction reprend', async () => {
    const post = { ...FR, en: { ...EN, sourceHash: await empreinteArticleEn({ ...FR, content: 'ancien' }) } };
    const meta = await getContentMeta(db(post), '/blog/maximize', 'en');
    expect(meta?.en).toBeUndefined();
    expect(enCouvreLaMeta(meta!)).toBe(false);
    expect(meta?.h1).toBe(FR.title);
  });

  it('sans `en` : comportement d’avant', async () => {
    const meta = await getContentMeta(db(FR), '/blog/maximize', 'en');
    expect(meta?.en).toBeUndefined();
    expect(enCouvreLaMeta(meta!)).toBe(false);
  });

  it('page française : `en` n’est jamais porté', async () => {
    const post = { ...FR, en: { ...EN, sourceHash: await empreinteArticleEn(FR) } };
    const meta = await getContentMeta(db(post), '/blog/maximiser', 'fr');
    expect(meta?.en).toBeUndefined();
    expect(meta?.h1).toBe(FR.title);
  });
});
