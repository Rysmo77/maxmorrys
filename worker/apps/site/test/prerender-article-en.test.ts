import { afterEach, describe, expect, it, vi } from 'vitest';

import { empreinteArticleEn } from '@mm/shared';

/**
 * LA PORTE `enCouvreLaMeta` DANS `resolvePageMeta` : un article dont l'anglais stocké est à
 * jour est servi sans aucun appel au modèle ; sans `en`, la traduction à la volée part.
 */

const etat = vi.hoisted(() => ({ post: {} as Record<string, unknown> }));

vi.mock('../src/firestore', () => ({
  getFirestore: () => ({
    query: async () => [{ id: 'p1', path: 'blog/p1', data: etat.post }],
    getAll: async (paths: string[]) => paths.map(() => null),
    buildWrite: (path: string, data: unknown) => ({ path, data }),
    commit: async () => undefined,
  }),
}));

import { resolvePageMeta } from '../src/prerender/index';
import type { Env } from '../src/env';

const FR = {
  title: 'Maximiser 50 000 FCFA',
  excerpt: 'Un budget serré.',
  content: 'Le corps.',
  metaTitle: '',
  metaDescription: 'Description FR',
  slug: 'maximiser',
  slug_en: 'maximize',
  status: 'published',
};
const EN = {
  title: 'Maximize 50,000 FCFA',
  excerpt: 'A tight budget.',
  content: 'The body.',
  metaTitle: '',
  metaDescription: 'EN description',
  translatedAt: '2026-12-08T08:00:00.000Z',
};

const ENV = {
  SEO: { get: async () => null, put: async () => undefined },
  GEMINI_BASE_URL: 'https://generativelanguage.googleapis.com',
  GOOGLE_AI_API_KEY: 'g',
} as unknown as Env;
const CTX = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;

/** Espion sur l'URL Gemini : chaque case renvoyée préfixée de « EN: ». */
function espionGemini() {
  const f = vi.fn(async (entree: unknown, init?: RequestInit) => {
    const url = String(entree instanceof Request ? entree.url : entree);
    if (!url.includes('generativelanguage')) return new Response('{}', { status: 500 });
    const prompt = JSON.parse(String(init?.body)).contents[0].parts[0].text as string;
    const textes = JSON.parse(prompt.slice(prompt.indexOf('Input:\n') + 7)) as string[];
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(textes.map((t) => `EN:${t}`)) }] } }],
    }));
  });
  vi.stubGlobal('fetch', f);
  return () => f.mock.calls.filter(([u]) => String(u instanceof Request ? u.url : u).includes('generativelanguage')).length;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('resolvePageMeta — article anglais', () => {
  it('`en` à jour : métas anglaises, aucun appel au modèle', async () => {
    etat.post = { ...FR, en: { ...EN, sourceHash: await empreinteArticleEn(FR) } };
    const appelsGemini = espionGemini();
    const meta = await resolvePageMeta('/en/blog/maximize', ENV, CTX);
    expect(appelsGemini()).toBe(0);
    expect(meta.h1).toBe('Maximize 50,000 FCFA');
    expect(meta.description).toBe('EN description');
  });

  it('sans `en` : un appel au modèle, comme avant', async () => {
    etat.post = { ...FR };
    const appelsGemini = espionGemini();
    const meta = await resolvePageMeta('/en/blog/maximize', ENV, CTX);
    expect(appelsGemini()).toBe(1);
    expect(meta.h1).toBe(`EN:${FR.title}`);
  });
});
