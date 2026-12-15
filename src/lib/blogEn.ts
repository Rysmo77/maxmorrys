import { deleteField, type DocumentData } from 'firebase/firestore';

import type { BlogPost, BlogPostEn } from '../types';

/**
 * LA VERSION ANGLAISE STOCKÉE D'UN ARTICLE (`en`), CÔTÉ NAVIGATEUR.
 *
 * Produite une fois côté serveur (callable `traduireArticle`, cron 08:00 — voir
 * `worker/apps/api/src/lib/article-en.ts`), elle remplace la traduction à la volée qui,
 * à froid, laissait `/en/blog/:slug` en français. Logique isolée ici pour être testée sans
 * rendre de composant (`tests/unit/blog-en.test.ts`).
 */

/** L'anglais stocké à afficher, ou `undefined` (page française, ou `en` absent). */
export function anglaisStocke(
  post: Pick<BlogPost, 'en'> | null | undefined,
  language: string,
): BlogPostEn | undefined {
  return language === 'en' ? post?.en ?? undefined : undefined;
}

/**
 * Ce qu'on confie au hook de traduction : rien quand l'anglais stocké est là — le hook ne
 * part alors pas, et aucune requête `translateContent` ne porte ce champ.
 */
export function sourceATraduire<T>(source: T, en: BlogPostEn | undefined): T | undefined {
  return en ? undefined : source;
}

/**
 * L'écriture d'un article depuis l'admin. `setDoc(merge: true)` laisserait un `en` traduit
 * de l'ANCIEN texte : il est effacé dans la même écriture, puis régénéré par le serveur.
 */
export function ecritureArticle(data: Omit<BlogPost, 'id' | 'en'>, effacerEn: boolean): DocumentData {
  return effacerEn ? { ...data, en: deleteField() } : { ...data };
}

export interface BilanTraduction {
  traduits: number;
  echecs: number;
  restants: number;
}

/**
 * Demande la version anglaise d'un article publié. Ne lève jamais : la publication est
 * acquise, un échec (appel en erreur, ou traduction incomplète que le serveur n'écrit pas)
 * est seulement SIGNALÉ — le cron du lendemain rattrape.
 */
export async function produireVersionAnglaise(
  id: string,
  appel: (data: { id: string }) => Promise<{ data: BilanTraduction }>,
  signalerEchec: (error?: unknown) => void,
): Promise<void> {
  try {
    const { data } = await appel({ id });
    if (data.echecs > 0) signalerEchec();
  } catch (error: unknown) {
    signalerEchec(error);
  }
}
