import { del, get, list, put } from '@vercel/blob';
import { handlePhotos } from '../server/photos.js';

const store = {
  get: (path) => get(path, { access: 'private', useCache: false }),
  list,
  put: (path, body, options) => put(path, body, { ...options, access: 'private', allowOverwrite: false }),
  del,
};

export default { fetch: (request) => handlePhotos(request, store) };
