/**
 * Worker `maxmorrys-site` — devant Firebase Hosting sur `maxmorrys.me/*`.
 *
 * Prend en charge au bord ce que les rewrites de `firebase.json` envoyaient à des
 * Cloud Functions (`sitemap`, `rss`, `catalog`, `prerender`) et relaie tout le
 * reste à l'origine.
 *
 * ⚠️ LE FILET EST RÉEL MAIS DÉGRADÉ, ET CE N'EST PLUS CE QUI ÉTAIT ÉCRIT ICI.
 *
 * Ce bloc promettait que « toute erreur de ce Worker retombe sur l'origine, qui sait
 * encore répondre tant que les rewrites Firebase sont en place ». C'était faux depuis
 * que le projet n'héberge plus aucune Cloud Function : `firebase functions:list` répond
 * « No functions found », et les 41 rewrites qui pointaient vers `prerender`, `sitemap`,
 * `rss` et `catalog` renvoyaient donc **404** à l'origine. Mesuré le 03/09/2026 :
 * `max-morrys.web.app/formations`, `/a-propos`, `/en`, `/sitemap.xml` — 404, toutes.
 * Le repli annoncé ne rattrapait rien ; il aggravait la panne.
 *
 * Ces rewrites morts ont été retirés de `firebase.json`. Le catch-all `** → /index.html`,
 * qui existait déjà en dernier et qu'ils masquaient, reprend la main. Ce qui reste vrai :
 *
 *   1. une erreur de ce Worker retombe sur l'origine, qui sert le shell SPA — les pages
 *      FONCTIONNENT pour un humain, mais sans métadonnées prérendues. Un robot qui passe
 *      pendant une panne voit le shell nu. Dégradation, pas continuité : ce Worker est le
 *      producteur UNIQUE du SEO, il n'a pas de doublure ;
 *   2. les flux (`/sitemap.xml`, `/rss.xml`, `/podcast.xml`, `/catalog.csv`) n'ont AUCUN
 *      repli — l'origine leur rendra le shell SPA, pas du XML ;
 *   3. supprimer la route Cloudflare rend la main à Firebase Hosting en quelques
 *      secondes, sans propagation DNS — mais avec la même dégradation qu'au point 1.
 */
import { text } from '@mm/shared';

import { cached } from './cache';
import type { Env } from './env';
import { getFirestore } from './firestore';
import { fetchOrigin } from './origin';
import { handlePrerender } from './prerender';
import { applySecurityHeaders, getSpaShell } from './prerender/shell';
import {
  countHit,
  loadRedirectMap,
  resolveRedirect,
  shouldConsultRedirects,
  type RedirectHit,
} from './redirects';
import { isKnownAppPath, normalizePath, resolveRoute, shouldNoIndex, type Route } from './routes';
import { resolveStaticRedirect } from './static-redirects';
import { buildCatalog } from './seo/catalog';
import { buildRss } from './seo/rss';
import { buildPodcastRss } from './seo/podcast-rss';
import { buildSitemap } from './seo/sitemap';
import { adresseCanonique, analyser, estPage, redirectionEspace, robotsTxt, type Espace } from './espaces';

/** Les flux SEO sont recalculés au plus une fois par heure — comme leur `max-age` actuel. */
const FEED_TTL_SECONDS = 3600;

/**
 * En-têtes de sécurité des réponses de redirection.
 *
 * Divergence assumée avec `applySecurityHeaders`, qui recopie les sept en-têtes
 * de l'origine sur les pages prerendues (cf. `test/security-headers.test.ts`) :
 * une redirection n'a pas de corps, donc pas de surface XSS, et n'a pas à payer
 * la récupération du shell sur le chemin d'un clic.
 */
const REDIRECT_SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function redirectResponse(hit: RedirectHit): Response {
  return new Response(null, {
    status: hit.code,
    headers: {
      Location: hit.location,
      // Un 301 sans borne est mémorisé indéfiniment par le navigateur, ce qui le
      // rend irrévocable. Un 302 d'attribution ne se cache pas du tout : sinon
      // le slug modifié ne prend pas effet et les clics suivants échappent au
      // comptage.
      'Cache-Control': hit.code === 301 ? 'public, max-age=3600' : 'no-store',
      ...REDIRECT_SECURITY_HEADERS,
    },
  });
}

async function handleFeed(route: Route, env: Env, ctx: ExecutionContext, espace: Espace): Promise<Response> {
  const db = getFirestore(env);

  // Le shell est déjà en cache : on s'en sert uniquement pour récupérer les
  // en-têtes de sécurité de l'origine et les reporter sur les flux.
  const shellHeaders = new Headers((await getSpaShell(env, ctx)).headers);
  const withSecurity = (response: Response): Response => {
    applySecurityHeaders(response.headers, shellHeaders);
    return response;
  };

  switch (route) {
    case 'sitemap':
      return withSecurity(text(
        // Un sitemap PAR HÔTE : Google n'accepte dans un sitemap que les URL de son hôte.
        await cached(env, ctx, `feed:v2:sitemap:${espace}`, FEED_TTL_SECONDS, () => buildSitemap(db, espace)),
        'application/xml',
        200,
        { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
      ));

    case 'rss':
      return withSecurity(text(
        await cached(env, ctx, 'feed:v1:rss', FEED_TTL_SECONDS, () => buildRss(db)),
        'application/rss+xml; charset=utf-8',
        200,
        { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
      ));

    case 'podcast':
      return withSecurity(text(
        await cached(env, ctx, 'feed:v1:podcast', FEED_TTL_SECONDS, () => buildPodcastRss(db)),
        'application/rss+xml; charset=utf-8',
        200,
        { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
      ));

    default:
      return withSecurity(text(
        await cached(env, ctx, 'feed:v1:catalog', FEED_TTL_SECONDS, () => buildCatalog(db)),
        'text/csv; charset=utf-8',
        200,
        {
          'Cache-Control': 'public, max-age=300, s-maxage=3600',
          'Content-Disposition': 'inline; filename="catalog.csv"',
        },
      ));
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Seules les lectures sont traitées au bord ; le reste part à l'origine.
    const isRead = request.method === 'GET' || request.method === 'HEAD';

    // `http://` et `www.` → une seule adresse, avant tout le reste (voir `adresseCanonique`).
    const canonique = isRead ? adresseCanonique(url) : null;
    if (canonique) return redirectResponse({ location: canonique, code: 301, rule: null });

    /*
     * TROIS HÔTES, UNE ORIGINE (`./espaces.ts`). `demande.logique` est le chemin d'avant les
     * sous-domaines — `/` sur edu. vaut `/apprendre` : c'est lui que lisent la table de
     * routage, le pré-rendu et son cache. Seules les adresses PUBLIÉES changent d'hôte.
     */
    const demande = analyser(url);

    // Les redirections passent avant le routage : une source peut recouvrir une
    // page prerendue, typiquement une ancienne URL qui doit désormais pointer
    // ailleurs.
    // Les redirections administrées et écrites sont celles du hub : elles n'ont pas de sens
    // sur un sous-domaine, où toute adresse du hub repart de toute façon vers le hub.
    if (isRead && demande.espace === 'hub' && shouldConsultRedirects(url.pathname)) {
      try {
        const db = getFirestore(env);
        const hit = resolveRedirect(url, await loadRedirectMap(db, env, ctx));
        if (hit) {
          if (hit.rule) ctx.waitUntil(countHit(db, hit.rule, request.headers.get('Referer')));
          return redirectResponse(hit);
        }
      } catch (error: unknown) {
        // Table indisponible : on poursuit le routage normal. Une attribution
        // perdue est un moindre mal ; une page d'accueil en erreur, non.
        console.error('Table de redirections indisponible :', error);
      }

      /*
       * Les 301 ÉCRITES de la refonte (CDC §3.4), après la table administrée et avant le
       * routage. L'ordre porte deux décisions :
       *
       *   · après Firestore, parce qu'une entrée saisie à l'admin doit pouvoir recouvrir
       *     une de ces règles le jour où une ancienne adresse doit partir ailleurs ;
       *   · avant `resolveRoute`, parce qu'une page prérendue n'atteint jamais l'origine —
       *     la redirection déclarée dans `firebase.json` ne serait alors jamais lue.
       *
       * La query est préservée : c'est elle qui porte `?via=<slug>` quand le repli des
       * liens d'attribution vient d'envoyer quelqu'un sur `/agence`, et les `utm_*` de
       * toute campagne qui pointe encore une ancienne adresse.
       */
      const moved = resolveStaticRedirect(url.pathname);
      if (moved) {
        return redirectResponse({ location: `${moved}${url.search}`, code: 301, rule: null });
      }
    }

    if (isRead) {
      /*
       * LA PAGE EST-ELLE SUR LE BON HÔTE ? `/formations/x` sur maxmorrys.me part en 301 sur
       * edu., `/blog` sur edu. repart sur le hub, `/mon-espace/cours` sur edu. devient
       * `/mes-formations`. La requête suit (utm, `?via=`, `?ref=`).
       */
      const ailleurs = redirectionEspace(url);
      if (ailleurs) return redirectResponse({ location: ailleurs, code: 301, rule: null });

      if (demande.espace !== 'hub' && normalizePath(url.pathname) === '/robots.txt') {
        return text(robotsTxt(demande.espace, url.origin), 'text/plain; charset=utf-8', 200, {
          'Cache-Control': 'public, max-age=3600',
          ...REDIRECT_SECURITY_HEADERS,
        });
      }
    }

    const route = resolveRoute(demande.logique);
    if (route === 'origin' || !isRead) {
      const response = await fetchOrigin(request, env);
      /*
       * Le shell SPA arrive ici avec les métadonnées de l'ACCUEIL, quelle que soit
       * l'URL demandée : c'est le même fichier. Sur les pages d'authentification et
       * les devis, cela revenait à présenter aux moteurs plusieurs adresses portant
       * le titre, la description et l'`og:url` de `/`. Le `noIndex` que ces pages
       * posent côté React n'y change rien — il n'existe qu'après hydratation.
       *
       * On ne réécrit pas le corps : un en-tête suffit, et il vaut aussi pour les
       * robots sociaux, qui ne lisent que ce que l'origine a servi.
       */
      /*
       * VRAI 404 (audit 03/11, n°13) : un chemin de PAGE qu'aucune branche du routeur ne
       * peut servir garde le shell en corps — la SPA y affiche « introuvable » — mais part
       * en 404, avec `noindex`. Seul un shell HTML en 200 est requalifié : un asset ou une
       * erreur de l'origine passent tels quels.
       */
      if (
        isRead &&
        response.status === 200 &&
        estPage(url.pathname) &&
        (response.headers.get('Content-Type') ?? '').includes('text/html') &&
        !isKnownAppPath(demande.logiqueFr)
      ) {
        const headers = new Headers(response.headers);
        headers.set('X-Robots-Tag', 'noindex, nofollow');
        headers.set('Cache-Control', 'no-store');
        return new Response(response.body, { status: 404, statusText: 'Not Found', headers });
      }
      if (isRead && shouldNoIndex(demande.logique)) {
        const headers = new Headers(response.headers);
        headers.set('X-Robots-Tag', 'noindex, nofollow');
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }
      return response;
    }

    try {
      if (route === 'prerender') return await handlePrerender(request, env, ctx, demande.logique);
      return await handleFeed(route, env, ctx, demande.espace);
    } catch (error: unknown) {
      // Repli sur l'origine : mieux vaut le comportement d'hier qu'une erreur.
      console.error(`Échec du traitement de ${url.pathname} :`, error);
      return fetchOrigin(request, env);
    }
  },
} satisfies ExportedHandler<Env>;
