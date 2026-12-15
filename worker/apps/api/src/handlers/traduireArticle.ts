import { HttpsError } from '@mm/shared';

import { type CallContext, requireAdmin } from '../context';
import { traduireArticles } from '../lib/article-en';

/**
 * Produit la version anglaise STOCKÉE d'un article (`en`), voir `lib/article-en.ts`.
 *
 * Deux usages :
 *  - `{ id }` : appelée par l'admin juste après l'enregistrement d'un article publié ;
 *  - `{}` : rattrapage borné à 10 articles par appel — relancer jusqu'à `restants: 0`.
 *
 * Rattrapage : 10 articles au plus, et aucun commencé après 60 s.
 * Un échec de traduction n'est pas une erreur d'appel : le bilan le dit, et le cron de 08:00
 * rattrape. Seule l'absence de toute clé de modèle lève, puisque rien ne peut aboutir.
 */

const LIMITE_RATTRAPAGE = 10;
const DELAI_RATTRAPAGE_MS = 60_000;

export async function traduireArticle(data: unknown, context: CallContext): Promise<unknown> {
  await requireAdmin(context);

  const { id } = (data ?? {}) as { id?: unknown };
  if (id !== undefined && (typeof id !== 'string' || !id.trim() || id.includes('/'))) {
    throw new HttpsError('invalid-argument', 'Identifiant d’article invalide.');
  }
  if (!context.env.GOOGLE_AI_API_KEY && !context.env.ANTHROPIC_API_KEY) {
    throw new HttpsError('internal', 'Service de traduction indisponible.');
  }

  const bilan = await traduireArticles(
    context.db,
    {
      baseUrl: context.env.GEMINI_BASE_URL,
      apiKey: context.env.GOOGLE_AI_API_KEY,
      anthropicApiKey: context.env.ANTHROPIC_API_KEY,
    },
    // Rattrapage : aucun article n'est COMMENCÉ après 60 s, sinon l'appel dépasserait tout
    // délai de callable (10 articles × jusqu'à ~90 s chacun).
    id ? { id, limite: 1 } : { limite: LIMITE_RATTRAPAGE, echeance: Date.now() + DELAI_RATTRAPAGE_MS },
  );
  if (bilan.erreurs.length) console.error('Traduction anglaise des articles :', bilan.erreurs.join(' | '));
  return { traduits: bilan.traduits, echecs: bilan.echecs, restants: bilan.restants };
}
