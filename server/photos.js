import { randomUUID } from 'node:crypto';
import sharp from 'sharp';

const maxPhotoSize = 4 * 1024 * 1024;
const pageSize = 12;
const photoId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const supportedFormats = new Set(['jpeg', 'png', 'webp']);
const entries = 'chonky/album/';
const images = 'chonky/images/';

const json = (value, status = 200) => Response.json(value, {
  status,
  headers: { 'Cache-Control': 'no-store' },
});
const problem = (error, status) => json({ error }, status);
const entryKey = (id) => `${entries}${id}.json`;
const publicEntry = ({ id, caption, description, credit, publishedAt }) => ({
  id, caption, description, credit, publishedAt, src: `/api/photos?image=${id}`,
});

async function readEntry(store, id) {
  const result = await store.get(entryKey(id));
  return result ? new Response(result.stream).json() : null;
}

async function readAlbum(store, before) {
  const keys = [];
  let cursor;
  do {
    const page = await store.list({ prefix: entries, cursor, limit: 1000 });
    for (const { pathname, uploadedAt } of page.blobs) {
      const id = pathname.slice(entries.length, -5);
      if (!pathname.endsWith('.json') || !photoId.test(id)) continue;
      const key = `${uploadedAt.toISOString()}/${id}`;
      if (!before || key < before) keys.push({ id, key });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  keys.sort((a, b) => b.key.localeCompare(a.key));
  const batch = keys.slice(0, pageSize);
  const photos = await Promise.all(batch.map(({ id }) => readEntry(store, id)));
  return json({
    photos: photos.filter(Boolean).map(publicEntry),
    nextCursor: keys.length > pageSize ? batch.at(-1).key : null,
  });
}

async function getPhoto(request, store) {
  const params = new URL(request.url).searchParams;
  if (!params.has('image') && !params.has('entry')) {
    const before = params.get('before');
    if (before) {
      const [date, id, extra] = before.split('/');
      if (extra !== undefined || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(date) || !photoId.test(id)) {
        return problem('Invalid album page.', 400);
      }
    }
    return readAlbum(store, before);
  }

  const id = params.get('image') ?? params.get('entry');
  const entry = photoId.test(id) ? await readEntry(store, id) : null;
  if (!entry) return problem('Photo not found.', 404);
  if (!params.has('image')) return json(publicEntry(entry));

  const image = await store.get(entry.imageKey);
  if (!image) return problem('Photo not found.', 404);
  return new Response(image.stream, {
    headers: {
      'Content-Type': 'image/jpeg',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=60',
    },
  });
}

async function publishPhoto(request, store) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return problem('Open the Chonky page to upload a photo.', 403);
  if (!(request.headers.get('content-type') ?? '').startsWith('multipart/form-data;')) {
    return problem('Choose a photo to upload.', 400);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return problem('We couldn’t read the upload. Please choose the photo again.', 400);
  }
  if (form.get('consent') !== 'yes') return problem('Give permission to publish your photo first.', 400);

  const id = form.get('id');
  if (typeof id !== 'string' || !photoId.test(id)) return problem('Start the upload again.', 400);
  const photo = form.get('photo');
  if (!(photo instanceof File) || photo.size === 0) return problem('Choose a photo to upload.', 400);
  if (photo.size > maxPhotoSize) return problem('Choose a photo under 4 MB.', 413);

  const fields = {};
  for (const [name, limit] of [['caption', 140], ['description', 200], ['credit', 60]]) {
    const value = form.get(name) ?? '';
    if (typeof value !== 'string' || value.length > limit) return problem('Shorten the photo details and try again.', 400);
    fields[name] = value.trim();
  }

  const previous = await readEntry(store, id);
  if (previous) return json(publicEntry(previous));

  let image;
  try {
    const input = sharp(Buffer.from(await photo.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format, pages } = await input.metadata();
    if (!supportedFormats.has(format) || (pages ?? 1) > 1) return problem('Choose a still JPEG, PNG, or WebP photo.', 415);
    image = await input.rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#fff3c4' })
      .jpeg({ quality: 85 })
      .toBuffer();
  } catch {
    return problem('We couldn’t process that photo. Try another JPEG, PNG, or WebP.', 415);
  }

  const imageKey = `${images}${id}-${randomUUID()}.jpg`;
  await store.put(imageKey, image, { contentType: 'image/jpeg' });
  const entry = { id, ...fields, imageKey, publishedAt: new Date().toISOString() };
  try {
    await store.put(entryKey(id), JSON.stringify(entry), { contentType: 'application/json' });
  } catch (error) {
    const saved = await readEntry(store, id);
    if (saved?.imageKey !== imageKey) {
      await store.del(imageKey).catch((cleanupError) => console.error('Photo cleanup failed', cleanupError.name));
    }
    if (saved) return json(publicEntry(saved));
    throw error;
  }
  return json(publicEntry(entry), 201);
}

export async function handlePhotos(request, store) {
  if (!['GET', 'POST'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
  }
  try {
    return await (request.method === 'POST' ? publishPhoto(request, store) : getPhoto(request, store));
  } catch (error) {
    console.error('Photo album storage error', error.name);
    return problem('The photo album is temporarily unavailable. Please try again.', 503);
  }
}
