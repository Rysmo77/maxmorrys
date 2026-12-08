/**
 * Worker d'upload des médias maxmorrys.me vers Cloudflare R2.
 *
 * Flux : le navigateur envoie `POST /upload?key=<clé>` avec le fichier en corps
 * de requête et un `Authorization: Bearer <Firebase ID token>`. Le Worker vérifie
 * le token (signature + claims via les clés publiques Google), valide la clé selon
 * des règles par dossier, écrit dans R2 et renvoie l'URL publique de lecture.
 *
 * La lecture publique est servie séparément par le domaine R2 `media.maxmorrys.me`.
 */
import { jwtVerify, createRemoteJWKSet } from 'jose';

import { handleGenerateImage, type GenerateEnv } from './generate';
import { handleRead } from './read';

export interface Env {
  BUCKET: R2Bucket;
  FIREBASE_PROJECT_ID: string;
  PUBLIC_MEDIA_BASE: string;
  ALLOWED_ORIGINS: string;
  ADMIN_UIDS: string;
  /**
   * Secret partagé avec les Cloud Functions pour la suppression d'objets.
   *
   * Les triggers Firestore de nettoyage tournent sur GCP et n'ont aucun accès à
   * R2 ; ils passent donc par ce Worker. L'endpoint n'est jamais appelé depuis un
   * navigateur — d'où un secret plutôt qu'une vérification d'ID token.
   */
  INTERNAL_DELETE_KEY?: string;
  /**
   * Secret partagé avec le service `render-card` du VPS, qui dépose les créas
   * marketing sous `social-cards/`.
   *
   * Distinct de `INTERNAL_DELETE_KEY` à dessein : un service qui n'a besoin que
   * d'écrire ne doit pas détenir de quoi supprimer.
   */
  INTERNAL_UPLOAD_KEY?: string;
  /** Secret de signature des liens de lecture protégée. */
  MEDIA_SIGNING_KEY?: string;
  /** Workers AI — photos de fond des couvertures (`/internal/generate-image`). */
  AI?: GenerateEnv['AI'];
  /** Limite de débit de `/internal/generate-image` (binding `[[ratelimits]]`). */
  GENERATE_LIMITER?: GenerateEnv['GENERATE_LIMITER'];
}

interface VerifiedUser {
  uid: string;
  isAdmin: boolean;
}

// Endpoint JWKS de Google pour les Firebase ID tokens (securetoken).
// createRemoteJWKSet met les clés en cache en mémoire et gère leur rotation.
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);

const MB = 1024 * 1024;

/** Règles d'autorisation et de validation par préfixe de dossier. */
interface FolderRule {
  /** Préfixe de clé (avec slash final). */
  prefix: string;
  /** true = réservé aux admins ; false = réservé au propriétaire ({uid} dans la clé). */
  adminOnly: boolean;
  /** Taille max en octets. */
  maxBytes: number;
  /** Préfixes MIME autorisés. */
  mime: string[];
}

const IMAGE = ['image/'];
const AV = ['image/', 'audio/', 'video/'];

const FOLDER_RULES: FolderRule[] = [
  { prefix: 'uploads/', adminOnly: true, maxBytes: 10 * MB, mime: IMAGE },
  { prefix: 'club_events/', adminOnly: true, maxBytes: 5 * MB, mime: IMAGE },
  { prefix: 'club_sessions/', adminOnly: true, maxBytes: 5 * MB, mime: IMAGE },
  { prefix: 'avatars/', adminOnly: false, maxBytes: 2 * MB, mime: IMAGE },
  { prefix: 'club_media/', adminOnly: false, maxBytes: 100 * MB, mime: AV },
  { prefix: 'testimonial_media/', adminOnly: false, maxBytes: 100 * MB, mime: AV },
];

function corsHeaders(origin: string | null, allowed: string[]): Record<string, string> {
  const ok = origin && allowed.includes(origin) ? origin : allowed[0] ?? '*';
  return {
    'Access-Control-Allow-Origin': ok,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(body: unknown, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors },
  });
}

async function verifyToken(req: Request, env: Env): Promise<VerifiedUser | null> {
  const header = req.headers.get('Authorization') ?? '';
  const match = header.match(/^Bearer (.+)$/);
  if (!match) return null;
  try {
    const { payload } = await jwtVerify(match[1], JWKS, {
      issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`,
      audience: env.FIREBASE_PROJECT_ID,
    });
    const uid = typeof payload.sub === 'string' ? payload.sub : '';
    if (!uid) return null;
    const adminUids = env.ADMIN_UIDS.split(',').map((s) => s.trim()).filter(Boolean);
    const isAdmin = payload.admin === true || adminUids.includes(uid);
    return { uid, isAdmin };
  } catch {
    return null;
  }
}

/** Valide la clé R2 demandée selon le dossier et l'identité de l'appelant. */
function authorizeKey(key: string, user: VerifiedUser): { rule: FolderRule } | { error: string } {
  // Sécurité : pas de traversée de chemin ni de clé absolue.
  if (!key || key.startsWith('/') || key.includes('..') || key.includes('//')) {
    return { error: 'Clé invalide' };
  }
  const rule = FOLDER_RULES.find((r) => key.startsWith(r.prefix));
  if (!rule) return { error: 'Dossier non autorisé' };

  if (rule.adminOnly) {
    if (!user.isAdmin) return { error: 'Réservé aux administrateurs' };
  } else {
    // Le second segment doit être l'uid du propriétaire : `<prefix><uid>/<fichier>`.
    const owner = key.slice(rule.prefix.length).split('/')[0];
    if (owner !== user.uid) return { error: "La clé ne correspond pas à l'utilisateur" };
  }
  return { rule };
}

/**
 * Suppression d'objets R2, appelée par les triggers Firestore de nettoyage.
 *
 * Ces triggers tournent sur GCP et ne peuvent pas atteindre R2 : sans cet
 * endpoint, chaque suppression de contenu laissait un objet orphelin, sans
 * erreur ni log.
 *
 * Comparaison à temps constant du secret, et suppression par lots — R2 accepte
 * jusqu'à 1000 clés par appel.
 */
async function handleDelete(
  req: Request,
  env: Env,
  cors: Record<string, string>,
): Promise<Response> {
  if (!env.INTERNAL_DELETE_KEY) {
    return json({ error: 'Endpoint non configuré' }, 503, cors);
  }

  const provided = req.headers.get('X-Internal-Key') ?? '';
  if (!constantTimeEqual(provided, env.INTERNAL_DELETE_KEY)) {
    return json({ error: 'Non autorisé' }, 401, cors);
  }

  let keys: unknown;
  try {
    ({ keys } = (await req.json()) as { keys?: unknown });
  } catch {
    return json({ error: 'Corps JSON invalide' }, 400, cors);
  }

  if (!Array.isArray(keys) || keys.some((k) => typeof k !== 'string')) {
    return json({ error: 'keys doit être un tableau de chaînes' }, 400, cors);
  }

  // Mêmes gardes que sur l'upload : pas de traversée de chemin ni de clé absolue.
  const safe = (keys as string[]).filter(
    (key) => key && !key.startsWith('/') && !key.includes('..') && !key.includes('//'),
  );
  if (safe.length === 0) return json({ deleted: 0 }, 200, cors);

  try {
    await env.BUCKET.delete(safe.slice(0, 1000));
  } catch (error: unknown) {
    console.error('Suppression R2 impossible :', error);
    return json({ error: 'Échec de la suppression' }, 502, cors);
  }

  console.log(`Supprimé ${safe.length} objet(s) R2`);
  return json({ deleted: safe.length }, 200, cors);
}

/**
 * Dépôt d'un objet par un service interne, hors du flux d'upload utilisateur.
 *
 * Seul client aujourd'hui : le service `render-card` déplacé sur le VPS, qui
 * produit les créas marketing et n'a pas d'utilisateur Firebase à présenter.
 * Il pousse ici plutôt que de manier des identifiants R2 : le secret partagé
 * reste porté par le Worker, et le VPS ne détient aucune clé de stockage.
 *
 * Le préfixe est verrouillé et la clé est **imposée par le Worker**, pas reçue
 * de l'appelant : un service interne compromis ne peut donc pas écraser un
 * média existant, seulement ajouter une carte.
 */
const INTERNAL_PREFIX = 'social-cards/';
const INTERNAL_MAX_BYTES = 10 * 1024 * 1024;
// Reels animés du studio vidéo (design/studio, 29/11/2026) : MP4 seulement, préfixe à part.
// 40 Mo laissent de la marge (un Reel de 16 s pèse ≈ 2 Mo) sans ouvrir la porte à des fichiers
// lourds ; Meta exige une URL publique pour `video_url`.
const INTERNAL_VIDEO_PREFIX = 'social-videos/';
const INTERNAL_VIDEO_MAX_BYTES = 40 * 1024 * 1024;

async function handleInternalUpload(
  req: Request,
  env: Env,
  cors: Record<string, string>,
): Promise<Response> {
  if (!env.INTERNAL_UPLOAD_KEY) {
    return json({ error: 'Endpoint non configuré' }, 503, cors);
  }
  if (!constantTimeEqual(req.headers.get('X-Internal-Key') ?? '', env.INTERNAL_UPLOAD_KEY)) {
    return json({ error: 'Non autorisé' }, 401, cors);
  }

  const contentType = req.headers.get('Content-Type') ?? '';
  const video = contentType === 'video/mp4';
  if (!contentType.startsWith('image/') && !video) {
    return json({ error: `Type de fichier non autorisé : ${contentType}` }, 415, cors);
  }
  if (Number(req.headers.get('Content-Length') ?? '0') > (video ? INTERNAL_VIDEO_MAX_BYTES : INTERNAL_MAX_BYTES)) {
    return json({ error: 'Fichier trop volumineux' }, 413, cors);
  }

  const key = video
    ? `${INTERNAL_VIDEO_PREFIX}${crypto.randomUUID()}.mp4`
    : `${INTERNAL_PREFIX}${crypto.randomUUID()}.${(contentType === 'image/jpeg' ? 'jpg' : contentType.slice('image/'.length)).replace(/[^a-z0-9]/g, '') || 'png'}`;

  try {
    await env.BUCKET.put(key, req.body, {
      httpMetadata: {
        contentType,
        // Une créa n'est jamais réécrite — sa clé est aléatoire.
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
  } catch (error: unknown) {
    console.error('Dépôt interne R2 impossible :', error);
    return json({ error: "Échec de l'enregistrement" }, 502, cors);
  }

  return json({ key, url: `${env.PUBLIC_MEDIA_BASE}/${key}` }, 200, cors);
}

/** Comparaison à temps constant — `timingSafeEqual` n'existe pas sur Workers. */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const allowed = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
    const cors = corsHeaders(req.headers.get('Origin'), allowed);

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(req.url);

    // Lecture des médias : seul le domaine public `media.` la sert, l'API
    // d'upload garde son 404 sur les chemins inconnus.
    if ((req.method === 'GET' || req.method === 'HEAD') && url.hostname.startsWith('media.')) {
      return handleRead(req, env);
    }

    if (req.method === 'POST' && url.pathname === '/delete') {
      return handleDelete(req, env, cors);
    }

    if (req.method === 'POST' && url.pathname === '/internal/upload') {
      return handleInternalUpload(req, env, cors);
    }

    if (req.method === 'POST' && url.pathname === '/internal/generate-image') {
      return handleGenerateImage(req, env, cors);
    }

    if (req.method !== 'POST' || url.pathname !== '/upload') {
      return json({ error: 'Not found' }, 404, cors);
    }

    const user = await verifyToken(req, env);
    if (!user) return json({ error: 'Non authentifié' }, 401, cors);

    const key = url.searchParams.get('key') ?? '';
    const decision = authorizeKey(key, user);
    if ('error' in decision) return json({ error: decision.error }, 403, cors);
    const { rule } = decision;

    const contentType = req.headers.get('Content-Type') ?? 'application/octet-stream';
    if (!rule.mime.some((m) => contentType.startsWith(m))) {
      return json({ error: `Type de fichier non autorisé : ${contentType}` }, 415, cors);
    }

    const declaredSize = Number(req.headers.get('Content-Length') ?? '0');
    if (declaredSize > rule.maxBytes) {
      return json({ error: 'Fichier trop volumineux' }, 413, cors);
    }
    if (!req.body) return json({ error: 'Corps de requête vide' }, 400, cors);

    try {
      await env.BUCKET.put(key, req.body, {
        httpMetadata: { contentType },
      });
    } catch {
      return json({ error: "Échec de l'écriture dans R2" }, 502, cors);
    }

    return json({ url: `${env.PUBLIC_MEDIA_BASE}/${key}` }, 200, cors);
  },
};
