import { describe, expect, it, vi } from 'vitest';

import worker from '../src/index';

// Route interne de dépôt (VPS → R2) : cartes render-card (images) et, depuis le 29/11/2026,
// Reels animés du studio vidéo (MP4 seulement, préfixe à part, 40 Mo au plus).
const CLE = 'secret-de-test-0123456789';

function env() {
  const put = vi.fn(async (_cle: string, _corps: unknown, _options: unknown) => ({}));
  const e = {
    BUCKET: { put },
    INTERNAL_UPLOAD_KEY: CLE,
    ALLOWED_ORIGINS: 'https://maxmorrys.me',
    PUBLIC_MEDIA_BASE: 'https://media.maxmorrys.me',
  } as never;
  return { e, put };
}

function req(type: string, taille = 1000, key = CLE): Request {
  return new Request('https://media-api.maxmorrys.me/internal/upload', {
    method: 'POST',
    headers: { 'Content-Type': type, 'Content-Length': String(taille), 'X-Internal-Key': key },
    body: new Uint8Array(8),
  });
}

describe('/internal/upload', () => {
  it('range un MP4 sous social-videos/ avec son type', async () => {
    const { e, put } = env();
    const r = await worker.fetch(req('video/mp4'), e);
    expect(r.status).toBe(200);
    const j = (await r.json()) as { key: string; url: string };
    expect(j.key).toMatch(/^social-videos\/[0-9a-f-]{36}\.mp4$/);
    expect(j.url).toBe(`https://media.maxmorrys.me/${j.key}`);
    expect(put.mock.calls[0][2]).toMatchObject({ httpMetadata: { contentType: 'video/mp4' } });
  });

  it('garde les images sous social-cards/', async () => {
    const { e } = env();
    const j = (await (await worker.fetch(req('image/png'), e)).json()) as { key: string };
    expect(j.key).toMatch(/^social-cards\/[0-9a-f-]{36}\.png$/);
  });

  it('refuse une autre vidéo que le MP4', async () => {
    const { e, put } = env();
    expect((await worker.fetch(req('video/quicktime'), e)).status).toBe(415);
    expect(put).not.toHaveBeenCalled();
  });

  it('borne la taille : 40 Mo pour une vidéo, 10 Mo pour une image', async () => {
    const { e } = env();
    expect((await worker.fetch(req('video/mp4', 41 * 1024 * 1024), e)).status).toBe(413);
    expect((await worker.fetch(req('video/mp4', 20 * 1024 * 1024), e)).status).toBe(200);
    expect((await worker.fetch(req('image/png', 11 * 1024 * 1024), e)).status).toBe(413);
  });

  it('refuse sans la clé', async () => {
    const { e } = env();
    expect((await worker.fetch(req('video/mp4', 1000, 'mauvaise-cle-0123456789'), e)).status).toBe(401);
  });
});
