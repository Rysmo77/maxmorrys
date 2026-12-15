import { FirestoreError, type DocSnapshot, type Firestore } from '@mm/firestore-rest';
import { empreinteArticleEn, translateCachedDetaille, type TranslateConfig } from '@mm/shared';

/**
 * LA VERSION ANGLAISE D'UN ARTICLE, PRODUITE UNE FOIS ET STOCKÉE SUR LE DOCUMENT (`en`).
 *
 * Avant, `/en/blog/:slug` traduisait titre, chapô, corps et métas DANS LE NAVIGATEUR à
 * chaque visite, avec un délai de 8 s : un corps long à froid échouait, la page retombait en
 * français, et Google voyait un doublon du français (Soft 404).
 *
 * Trois règles tiennent tout :
 *  - TOUT OU RIEN. Un seul champ resté en français par repli et rien n'est écrit : un repli
 *    écrit dans `en` serait servi pour toujours comme « l'anglais ».
 *  - L'EMPREINTE. `en.sourceHash` est l'empreinte des cinq sources FR au moment de la
 *    traduction (`empreinteArticleEn`, même calcul côté site). Dès qu'elle ne correspond
 *    plus, `en` est périmé : le pré-rendu l'ignore et le prochain passage le régénère.
 *  - LE CACHE `translations/`. On passe par `translateCachedDetaille` : ce qui y est déjà
 *    n'est pas retraduit, et ce qui est traduit ici sert aussi la traduction à la volée.
 */

/** Hors requête de page : un corps de ~8 000 caractères a le temps d'être traduit à froid. */
export const DELAI_TRADUCTION_ARTICLE_MS = 45_000;

const CHAMPS = ['title', 'excerpt', 'content', 'metaTitle', 'metaDescription'] as const;
type Champ = (typeof CHAMPS)[number];

export type ArticleEn = Record<Champ, string> & { sourceHash: string; translatedAt: string };

export interface BilanTraductionArticles {
  traduits: number;
  echecs: number;
  /** Candidats laissés pour un prochain passage (borne ou échéance atteinte). */
  restants: number;
  /** Une ligne par échec, pour le bilan du cron. */
  erreurs: string[];
}

export interface OptionsTraductionArticles {
  /** Un seul article (publication depuis l'admin). Absent = rattrapage. */
  id?: string;
  /** Nombre maximal d'articles traduits dans ce passage. */
  limite: number;
  /**
   * Instant (ms epoch) après lequel on ne COMMENCE plus d'article. Le cron a une durée
   * bornée : mieux vaut laisser des restants au lendemain qu'être coupé au milieu.
   */
  echeance?: number;
  /** Horloge injectable (tests). */
  maintenant?: () => number;
}

function estPreconditionEchouee(error: unknown): boolean {
  return error instanceof FirestoreError && (error.status === 'FAILED_PRECONDITION' || error.httpStatus === 409);
}

function texte(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** `en` est-il à jour pour ce document ? */
export async function articleEnAJour(data: Record<string, unknown>): Promise<boolean> {
  const en = data.en as { sourceHash?: unknown } | undefined;
  if (!en || typeof en !== 'object' || typeof en.sourceHash !== 'string') return false;
  return en.sourceHash === (await empreinteArticleEn(data));
}

/**
 * Traduit les cinq champs d'un article. Renvoie `null` si un seul champ non vide reste en
 * français (repli, source trop longue pour le cache, panne) : tout ou rien.
 */
export async function traduireUnArticle(
  db: Firestore,
  config: TranslateConfig,
  data: Record<string, unknown>,
  now: Date = new Date(),
): Promise<ArticleEn | null> {
  const sources = CHAMPS.map((champ) => texte(data[champ]));
  const { traductions, replis } = await translateCachedDetaille(
    db,
    { ...config, timeoutMs: DELAI_TRADUCTION_ARTICLE_MS },
    sources,
  );

  const en = {} as Record<Champ, string>;
  for (const [index, champ] of CHAMPS.entries()) {
    const source = sources[index];
    if (!source.trim()) {
      en[champ] = '';
      continue;
    }
    const traduit = traductions[source];
    // Absente du résultat = ignorée par le cache (trop longue) : ce n'est pas une traduction.
    if (typeof traduit !== 'string' || replis.has(source)) return null;
    en[champ] = traduit;
  }

  return {
    ...en,
    sourceHash: await empreinteArticleEn(data),
    translatedAt: now.toISOString(),
  };
}

/**
 * Sélectionne les articles publiés sans `en` ou à `en` périmé, et les traduit un par un.
 *
 * Une erreur sur un article est isolée : elle compte en échec et le passage continue.
 */
export async function traduireArticles(
  db: Firestore,
  config: TranslateConfig,
  options: OptionsTraductionArticles,
): Promise<BilanTraductionArticles> {
  const maintenant = options.maintenant ?? Date.now;

  let documents: DocSnapshot[];
  if (options.id) {
    const doc = await db.get(`blog/${options.id}`);
    documents = doc ? [doc] : [];
  } else {
    documents = await db.query({
      collection: 'blog',
      where: [{ field: 'status', op: '==', value: 'published' }],
    });
  }

  const candidats: DocSnapshot[] = [];
  for (const doc of documents) {
    if (doc.data.status !== 'published') continue;
    if (await articleEnAJour(doc.data)) continue;
    candidats.push(doc);
  }

  const bilan: BilanTraductionArticles = { traduits: 0, echecs: 0, restants: 0, erreurs: [] };
  let traites = 0;

  for (const doc of candidats) {
    if (traites >= options.limite) break;
    if (options.echeance !== undefined && maintenant() >= options.echeance) break;
    traites += 1;

    try {
      const en = await traduireUnArticle(db, config, doc.data, new Date(maintenant()));
      if (!en) {
        bilan.echecs += 1;
        bilan.erreurs.push(`${doc.id} : traduction incomplète (repli), rien d'écrit`);
        continue;
      }
      /*
        PRÉCONDITION SUR L'HEURE DE MISE À JOUR. Si l'article a été enregistré pendant la
        traduction, l'écriture est refusée : sans elle, un `en` traduit de l'ANCIEN texte
        viendrait recouvrir l'effacement fait par l'admin — et le navigateur, qui ne vérifie
        pas l'empreinte, le servirait.
      */
      const ecrire = (updateTime?: string) =>
        db.commit([
          {
            ...db.buildWrite(doc.path, { en }, { mask: true }),
            currentDocument: updateTime ? { updateTime } : { exists: true },
          },
        ]);
      try {
        await ecrire(doc.updateTime);
      } catch (error: unknown) {
        if (!estPreconditionEchouee(error)) throw error;
        /*
          UN SEUL NOUVEL ESSAI, SI LE TEXTE N'A PAS BOUGÉ. Un compteur `views` incrémenté par
          un lecteur pendant la traduction change aussi `updateTime` : on relit, et si
          l'empreinte des sources est la même, l'anglais est toujours le bon.
        */
        const frais = await db.get(doc.path);
        if (!frais || (await empreinteArticleEn(frais.data)) !== en.sourceHash) throw error;
        await ecrire(frais.updateTime);
      }
      bilan.traduits += 1;
    } catch (error: unknown) {
      bilan.echecs += 1;
      bilan.erreurs.push(`${doc.id} : ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  bilan.restants = candidats.length - traites;
  return bilan;
}
