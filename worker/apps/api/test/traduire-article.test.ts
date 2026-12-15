import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CallContext } from '../src/context';
import { traduireArticle } from '../src/handlers/traduireArticle';

/**
 * La callable admin qui produit la version anglaise stockée : gardes d'accès, validation de
 * l'identifiant, absence de modèle, et périmètre (un `id` = cet article seulement).
 */

const FR = { title: 'Titre', excerpt: 'Chapô', content: 'Corps', metaTitle: '', metaDescription: '', status: 'published' };

function fauxDb(docs: Record<string, Record<string, unknown>>) {
  const ecrits: string[] = [];
  const db = {
    get: vi.fn(async (path: string) => (docs[path] ? { id: path.split('/').pop(), path, data: docs[path] } : null)),
    query: vi.fn(async () =>
      Object.entries(docs).filter(([p]) => p.startsWith('blog/')).map(([path, data]) => ({ id: path.split('/').pop(), path, data }))),
    getAll: vi.fn(async (paths: string[]) => paths.map(() => null)),
    buildWrite: vi.fn((path: string, data: Record<string, unknown>) => ({ path, data })),
    commit: vi.fn(async (writes: Array<{ path: string }>) => { ecrits.push(...writes.map((w) => w.path)); }),
  };
  return { db, ecrits };
}

const ENV_AVEC_CLE = { GEMINI_BASE_URL: 'https://generativelanguage.googleapis.com', GOOGLE_AI_API_KEY: 'g' };

function contexte(db: unknown, options: { admin?: boolean; env?: Record<string, unknown> } = {}): CallContext {
  return {
    db,
    env: options.env ?? ENV_AVEC_CLE,
    auth: { uid: 'u1', admin: options.admin ?? true },
  } as unknown as CallContext;
}

function geminiQuiTraduit() {
  vi.stubGlobal('fetch', vi.fn(async (_url: unknown, init?: RequestInit) => {
    const prompt = JSON.parse(String(init?.body)).contents[0].parts[0].text as string;
    const entree = JSON.parse(prompt.slice(prompt.indexOf('Input:\n') + 7)) as string[];
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(entree.map((t) => `EN:${t}`)) }] } }],
    }));
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('traduireArticle', () => {
  it('non-admin : permission-denied', async () => {
    const { db } = fauxDb({ 'users/u1': { role: 'student' } });
    await expect(traduireArticle({ id: 'a' }, contexte(db, { admin: false }))).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('identifiant invalide : invalid-argument', async () => {
    const { db } = fauxDb({});
    for (const id of ['', '   ', 42, 'a/b']) {
      await expect(traduireArticle({ id }, contexte(db))).rejects.toMatchObject({ code: 'invalid-argument' });
    }
  });

  it('aucune clé de modèle : internal', async () => {
    const { db } = fauxDb({});
    await expect(
      traduireArticle({ id: 'a' }, contexte(db, { env: { GEMINI_BASE_URL: 'https://x' } })),
    ).rejects.toMatchObject({ code: 'internal' });
  });

  it('un `id` valide : cet article seulement', async () => {
    geminiQuiTraduit();
    const { db, ecrits } = fauxDb({ 'blog/a': FR, 'blog/b': { ...FR, title: 'Autre' } });
    expect(await traduireArticle({ id: 'a' }, contexte(db))).toEqual({ traduits: 1, echecs: 0, restants: 0 });
    expect(ecrits.filter((p) => p.startsWith('blog/'))).toEqual(['blog/a']);
    expect(db.query).not.toHaveBeenCalled();
  });
});
