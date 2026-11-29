import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import sharp from 'sharp';
import { handlePhotos } from '../server/photos.js';

const endpoint = 'https://chonky.test/api/photos';
const samplePhoto = await sharp({
  create: { width: 1800, height: 900, channels: 3, background: '#fff3c4' },
}).jpeg().withExif({ IFD0: { Artist: 'Private camera owner' } }).toBuffer();

function memoryStore() {
  const items = new Map();
  let clock = Date.now();
  return {
    items,
    async put(pathname, body) {
      if (items.has(pathname)) throw new Error('Already exists');
      items.set(pathname, { pathname, uploadedAt: new Date(clock++), body });
    },
    async get(pathname) {
      const item = items.get(pathname);
      return item ? { stream: new Response(item.body).body } : null;
    },
    async list({ prefix }) {
      return { blobs: [...items.values()].filter(({ pathname }) => pathname.startsWith(prefix)), hasMore: false };
    },
    async del(pathname) { items.delete(pathname); },
  };
}

function submit(store, { id = randomUUID(), photo = samplePhoto, consent = 'yes', origin } = {}) {
  const body = new FormData();
  body.set('id', id);
  body.set('photo', new File([photo], 'chonky.jpg', { type: 'image/jpeg' }));
  body.set('consent', consent);
  body.set('caption', 'Sunny afternoon');
  body.set('description', 'Chonky sitting on the porch');
  body.set('credit', 'A neighbour');
  return handlePhotos(new Request(endpoint, { method: 'POST', body, headers: origin ? { origin } : {} }), store);
}

test('publishes a normalised photo and returns it on a fresh album read', async () => {
  const store = memoryStore();
  assert.ok((await sharp(samplePhoto).metadata()).exif);
  const upload = await submit(store);
  assert.equal(upload.status, 201);
  const published = await upload.json();
  assert.equal(published.caption, 'Sunny afternoon');
  assert.equal(published.description, 'Chonky sitting on the porch');
  assert.equal(published.credit, 'A neighbour');
  assert.equal(published.imageKey, undefined);

  const album = await handlePhotos(new Request(endpoint), store);
  assert.deepEqual((await album.json()).photos, [published]);
  const image = await handlePhotos(new Request(new URL(published.src, endpoint)), store);
  assert.equal(image.headers.get('Content-Type'), 'image/jpeg');
  const metadata = await sharp(Buffer.from(await image.arrayBuffer())).metadata();
  assert.equal(metadata.exif, undefined);
  assert.equal(metadata.width, 1600);

  await store.del(`chonky/album/${published.id}.json`);
  const removed = await handlePhotos(new Request(new URL(published.src, endpoint)), store);
  assert.equal(removed.status, 404);
});

test('rejects oversized, invalid, cross-origin and unconsented submissions', async () => {
  const store = memoryStore();
  assert.equal((await submit(store, { photo: Buffer.alloc(4 * 1024 * 1024 + 1) })).status, 413);
  assert.equal((await submit(store, { photo: Buffer.from('this is not a photo') })).status, 415);
  assert.equal((await submit(store, { origin: 'https://another.test' })).status, 403);
  assert.equal((await submit(store, { consent: '' })).status, 400);
  assert.equal(store.items.size, 0);
});

test('concurrent retries for the same upload publish just one entry and stored photo', async () => {
  const store = memoryStore();
  const id = randomUUID();
  const responses = await Promise.all([submit(store, { id }), submit(store, { id })]);
  assert.deepEqual(responses.map(({ status }) => status).sort(), [200, 201]);
  const first = await responses[0].json();
  assert.deepEqual(await responses[1].json(), first);
  assert.equal(store.items.size, 2);
  const retry = await submit(store, { id });
  assert.deepEqual(await retry.json(), first);
  assert.equal(store.items.size, 2);
});

test('paging remains stable when a new photo appears between album reads', async () => {
  const store = memoryStore();
  const ids = [];
  for (let i = 0; i < 13; i++) {
    const id = randomUUID();
    ids.unshift(id);
    await store.put(`chonky/album/${id}.json`, JSON.stringify({ id }));
  }
  const first = await (await handlePhotos(new Request(endpoint), store)).json();
  assert.deepEqual(first.photos.map(({ id }) => id), ids.slice(0, 12));
  const latest = randomUUID();
  await store.put(`chonky/album/${latest}.json`, JSON.stringify({ id: latest }));
  const older = await handlePhotos(new Request(`${endpoint}?before=${encodeURIComponent(first.nextCursor)}`), store);
  assert.deepEqual((await older.json()).photos.map(({ id }) => id), ids.slice(12));
});
