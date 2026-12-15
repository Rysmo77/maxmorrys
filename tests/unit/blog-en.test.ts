import { deleteField } from 'firebase/firestore';
import { describe, expect, it, vi } from 'vitest';

import {
  anglaisStocke,
  ecritureArticle,
  produireVersionAnglaise,
  sourceATraduire,
} from '../../src/lib/blogEn';
import type { BlogPost, BlogPostEn } from '../../src/types';

/**
 * LA VERSION ANGLAISE STOCKÉE D'UN ARTICLE, CÔTÉ NAVIGATEUR (spec
 * `spec-traduction-articles-en.md`, matrice : lignes « en à jour », « sans en », « admin
 * enregistre »). Avant, `/en/blog/:slug` traduisait à chaque visite et retombait en français
 * à froid : Google y voyait un doublon (Soft 404).
 */

const EN: BlogPostEn = {
  title: 'Maximize 50,000 FCFA',
  excerpt: 'A tight budget.',
  content: '<p>The body.</p>',
  metaTitle: '',
  metaDescription: 'EN description',
  sourceHash: 'h',
  translatedAt: '2026-12-08T08:00:00.000Z',
};

describe('page article — anglais stocké', () => {
  it('`en` présent sur une page anglaise : utilisé, et rien n’est confié à la traduction à la volée', () => {
    const en = anglaisStocke({ en: EN }, 'en');
    expect(en).toBe(EN);
    expect(sourceATraduire('Corps français', en)).toBeUndefined();
  });

  it('sans `en` : la source part à la traduction à la volée, comme avant', () => {
    const en = anglaisStocke({}, 'en');
    expect(en).toBeUndefined();
    expect(sourceATraduire('Corps français', en)).toBe('Corps français');
  });

  it('page française : `en` n’est jamais utilisé', () => {
    expect(anglaisStocke({ en: EN }, 'fr')).toBeUndefined();
    expect(anglaisStocke(null, 'en')).toBeUndefined();
  });
});

describe('admin — enregistrement', () => {
  const DATA = { title: 'Titre', content: 'Corps' } as Omit<BlogPost, 'id' | 'en'>;

  it('efface `en` dans la même écriture (sinon `merge: true` garderait l’anglais de l’ancien texte)', () => {
    const ecriture = ecritureArticle(DATA, true);
    expect(ecriture.title).toBe('Titre');
    expect(ecriture.en.isEqual(deleteField())).toBe(true);
  });

  it('sans effacement demandé, `en` n’apparaît pas dans l’écriture', () => {
    expect('en' in ecritureArticle(DATA, false)).toBe(false);
  });
});

describe('admin — production de la version anglaise', () => {
  it('succès : aucun avertissement', async () => {
    const signaler = vi.fn();
    await produireVersionAnglaise('a', async () => ({ data: { traduits: 1, echecs: 0, restants: 0 } }), signaler);
    expect(signaler).not.toHaveBeenCalled();
  });

  it('traduction incomplète (rien d’écrit côté serveur) : avertissement, sans lever', async () => {
    const signaler = vi.fn();
    await produireVersionAnglaise('a', async () => ({ data: { traduits: 0, echecs: 1, restants: 0 } }), signaler);
    expect(signaler).toHaveBeenCalledTimes(1);
  });

  it('appel en erreur : avertissement avec l’erreur, et la publication n’est pas défaite (pas de levée)', async () => {
    const signaler = vi.fn();
    const erreur = new Error('deadline-exceeded');
    await expect(
      produireVersionAnglaise('a', async () => { throw erreur; }, signaler),
    ).resolves.toBeUndefined();
    expect(signaler).toHaveBeenCalledWith(erreur);
  });
});
