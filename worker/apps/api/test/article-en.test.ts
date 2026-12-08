import { afterEach, describe, expect, it, vi } from 'vitest';

import { FirestoreError, type Firestore } from '@mm/firestore-rest';
import { empreinteArticleEn } from '@mm/shared';

import { articleEnAJour, traduireArticles } from '../src/lib/article-en';

/**
 * LA VERSION ANGLAISE STOCKÉE D'UN ARTICLE : sélection (absent ou périmé), tout ou rien,
 * empreinte, et isolement des erreurs par article.
 */

const CONFIG = { baseUrl: 'https://generativelanguage.googleapis.com', apiKey: 'g' };

const FR = {
  title: 'Titre',
  excerpt: 'Chapô',
  content: 'Corps',
  metaTitle: '',
  metaDescription: 'Description',
  status: 'published',
};

/** Gemini « traduit » en préfixant EN: — et peut refuser une case précise. */
function geminiQuiTraduit(refuser?: string) {
  const f = vi.fn(async (_url: unknown, init?: RequestInit) => {
    const prompt = JSON.parse(String(init?.body)).contents[0].parts[0].text as string;
    const entree = JSON.parse(prompt.slice(prompt.indexOf('Input:\n') + 7)) as string[];
    const sortie = entree.map((t) => (t === refuser ? 42 : `EN:${t}`));
    return new Response(
      JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(sortie) }] } }] }),
      { status: 200 },
    );
  });
  vi.stubGlobal('fetch', f);
  return f;
}

function fauxDb(
  docs: Array<{ id: string; data: Record<string, unknown>; updateTime?: string }>,
  echecCommit?: string,
  /** Simule une écriture concurrente : le premier commit voit `updateTime` changé. */
  concurrent?: { data: Record<string, unknown>; updateTime: string },
) {
  let premier = true;
  const ecrits: Array<{ path: string; data: Record<string, unknown>; currentDocument?: unknown }> = [];
  const db = {
    query: vi.fn(async () => docs.map((d) => ({ ...d, path: `blog/${d.id}` }))),
    get: vi.fn(async (path: string) => {
      const d = docs.find((x) => `blog/${x.id}` === path);
      return d ? { ...d, path } : null;
    }),
    getAll: vi.fn(async (paths: string[]) => paths.map(() => null)),
    buildWrite: vi.fn((path: string, data: Record<string, unknown>) => ({ path, data })),
    commit: vi.fn(async (writes: Array<{ path: string; data: Record<string, unknown>; currentDocument?: unknown }>) => {
      if (echecCommit && writes.some((w) => w.path === echecCommit)) throw new Error('FAILED_PRECONDITION');
      if (concurrent && premier && writes.some((w) => w.path.startsWith('blog/'))) {
        premier = false;
        const d = docs[0];
        d.data = concurrent.data;
        d.updateTime = concurrent.updateTime;
        throw new FirestoreError('precondition', 400, 'FAILED_PRECONDITION');
      }
      ecrits.push(...writes);
    }),
  };
  return { db: db as unknown as Firestore, ecrits, buildWrite: db.buildWrite };
}

const blogEcrits = (ecrits: Array<{ path: string; data: Record<string, unknown>; currentDocument?: unknown }>) =>
  ecrits.filter((w) => w.path.startsWith('blog/'));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('traduireArticles', () => {
  it('traduit un article sans `en`, avec empreinte et précondition sur updateTime', async () => {
    geminiQuiTraduit();
    const { db, ecrits, buildWrite } = fauxDb([{ id: 'a', data: FR, updateTime: 't1' }]);
    const bilan = await traduireArticles(db, CONFIG, { limite: 10 });
    expect(bilan).toMatchObject({ traduits: 1, echecs: 0, restants: 0 });
    const [w] = blogEcrits(ecrits);
    const en = w.data.en as Record<string, string>;
    expect(en).toMatchObject({
      title: 'EN:Titre', excerpt: 'EN:Chapô', content: 'EN:Corps', metaTitle: '', metaDescription: 'EN:Description',
    });
    expect(en.sourceHash).toBe(await empreinteArticleEn(FR));
    expect(w.currentDocument).toEqual({ updateTime: 't1' });
    // Masquée : seul `en` est écrit, jamais l'article entier.
    expect(buildWrite).toHaveBeenCalledWith('blog/a', { en: expect.any(Object) }, { mask: true });
    expect(await articleEnAJour({ ...FR, en })).toBe(true);
  });

  it('ignore un `en` à jour, reprend un `en` périmé et les brouillons sont exclus', async () => {
    const fetch = geminiQuiTraduit();
    const ajour = { ...FR, en: { sourceHash: await empreinteArticleEn(FR) } };
    const perime = { ...FR, content: 'Corps modifié', en: { sourceHash: await empreinteArticleEn(FR) } };
    const { db, ecrits } = fauxDb([
      { id: 'ajour', data: ajour },
      { id: 'perime', data: perime },
      { id: 'brouillon', data: { ...FR, status: 'draft' } },
    ]);
    const bilan = await traduireArticles(db, CONFIG, { limite: 10 });
    expect(bilan).toMatchObject({ traduits: 1, echecs: 0, restants: 0 });
    expect(blogEcrits(ecrits).map((w) => w.path)).toEqual(['blog/perime']);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('TOUT OU RIEN : un seul champ en repli et rien n’est écrit dans `en`', async () => {
    geminiQuiTraduit('Corps');
    const { db, ecrits } = fauxDb([{ id: 'a', data: FR }]);
    const bilan = await traduireArticles(db, CONFIG, { limite: 10 });
    expect(bilan).toMatchObject({ traduits: 0, echecs: 1 });
    expect(blogEcrits(ecrits)).toEqual([]);
  });

  it('un corps trop long pour le cache n’est pas une traduction', async () => {
    geminiQuiTraduit();
    const { db, ecrits } = fauxDb([{ id: 'a', data: { ...FR, content: 'x'.repeat(20_001) } }]);
    expect(await traduireArticles(db, CONFIG, { limite: 10 })).toMatchObject({ traduits: 0, echecs: 1 });
    expect(blogEcrits(ecrits)).toEqual([]);
  });

  it('borné : la limite laisse des restants', async () => {
    geminiQuiTraduit();
    const { db } = fauxDb([
      { id: 'a', data: FR },
      { id: 'b', data: { ...FR, title: 'Deux' } },
      { id: 'c', data: { ...FR, title: 'Trois' } },
    ]);
    expect(await traduireArticles(db, CONFIG, { limite: 2 })).toMatchObject({ traduits: 2, restants: 1 });
  });

  it('une échéance passée ne commence aucun article', async () => {
    geminiQuiTraduit();
    const { db } = fauxDb([{ id: 'a', data: FR }]);
    const bilan = await traduireArticles(db, CONFIG, { limite: 5, echeance: 100, maintenant: () => 200 });
    expect(bilan).toMatchObject({ traduits: 0, restants: 1 });
  });

  it('une erreur sur un article est isolée', async () => {
    geminiQuiTraduit();
    const { db, ecrits } = fauxDb(
      [{ id: 'a', data: FR }, { id: 'b', data: { ...FR, title: 'Deux' } }],
      'blog/a',
    );
    const bilan = await traduireArticles(db, CONFIG, { limite: 10 });
    expect(bilan).toMatchObject({ traduits: 1, echecs: 1 });
    expect(bilan.erreurs[0]).toContain('a :');
    expect(blogEcrits(ecrits).map((w) => w.path)).toEqual(['blog/b']);
  });

  it('`id` : un seul article, lu directement, ignoré s’il n’est pas publié', async () => {
    geminiQuiTraduit();
    const { db, ecrits } = fauxDb([{ id: 'a', data: FR }, { id: 'b', data: { ...FR, status: 'draft' } }]);
    expect(await traduireArticles(db, CONFIG, { id: 'a', limite: 1 })).toMatchObject({ traduits: 1 });
    expect(await traduireArticles(db, CONFIG, { id: 'b', limite: 1 })).toMatchObject({ traduits: 0, restants: 0 });
    expect(blogEcrits(ecrits).map((w) => w.path)).toEqual(['blog/a']);
  });

  it('précondition refusée par un simple `views` : relu, même empreinte, réécrit', async () => {
    geminiQuiTraduit();
    const { db, ecrits } = fauxDb([{ id: 'a', data: FR, updateTime: 't1' }], undefined, {
      data: { ...FR, views: 7 },
      updateTime: 't2',
    });
    const bilan = await traduireArticles(db, CONFIG, { limite: 10 });
    expect(bilan).toMatchObject({ traduits: 1, echecs: 0 });
    const [w] = blogEcrits(ecrits);
    expect(w.currentDocument).toEqual({ updateTime: 't2' });
  });

  it('précondition refusée et texte modifié entre-temps : échec, rien d’écrit', async () => {
    geminiQuiTraduit();
    const { db, ecrits } = fauxDb([{ id: 'a', data: FR, updateTime: 't1' }], undefined, {
      data: { ...FR, content: 'Corps réécrit' },
      updateTime: 't2',
    });
    const bilan = await traduireArticles(db, CONFIG, { limite: 10 });
    expect(bilan).toMatchObject({ traduits: 0, echecs: 1 });
    expect(blogEcrits(ecrits)).toEqual([]);
  });
});
