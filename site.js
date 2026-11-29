const filters = document.querySelector('.filters');
const filterButtons = [...filters.querySelectorAll('button')];
const gallery = document.querySelector('.gallery');
const galleryStatus = document.querySelector('#gallery-status');

function filterGallery(selected, announce = false) {
  const category = selected.dataset.filter;
  filterButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button === selected));
  });

  let visibleCount = 0;
  gallery.querySelectorAll('figure').forEach((photo) => {
    photo.hidden = category !== 'all' && photo.dataset.category !== category;
    if (!photo.hidden) visibleCount++;
  });
  if (announce) galleryStatus.textContent = visibleCount === 1 ? '1 photo shown.' : `${visibleCount} photos shown.`;
}

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-filter]');
  if (selected && selected.getAttribute('aria-pressed') !== 'true') filterGallery(selected, true);
});

const dialog = document.querySelector('.photo-dialog');
const dialogImage = dialog.querySelector('img');
const dialogCaption = dialog.querySelector('figcaption');

if (typeof dialog.showModal === 'function') {
  gallery.addEventListener('click', (event) => {
    const link = event.target.closest('[data-photo]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    dialogImage.src = link.href;
    dialogImage.alt = link.querySelector('img').alt;
    const caption = link.closest('figure').querySelector('figcaption');
    dialogCaption.replaceChildren(...[...caption.childNodes].map((node) => node.cloneNode(true)));
    dialog.showModal();
  });

  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;

    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
}

function addAlbumPhoto(photo, newest = false) {
  const id = `photo-${photo.id}`;
  const existing = document.getElementById(id);
  if (existing) return existing;

  const figure = document.createElement('figure');
  figure.id = id;
  figure.dataset.category = 'neighbour';
  const link = document.createElement('a');
  link.href = photo.src;
  link.dataset.photo = '';
  link.setAttribute('aria-label', `View ${photo.caption || 'a photo of Chonky'}`);
  const image = document.createElement('img');
  image.src = photo.src;
  image.alt = photo.description || 'Photo of Chonky shared by a neighbour';
  image.loading = 'lazy';
  image.width = 1448;
  image.height = 1086;
  link.append(image);

  const caption = document.createElement('figcaption');
  caption.textContent = photo.caption || 'Chonky out and about';
  if (photo.credit) {
    const credit = document.createElement('span');
    credit.className = 'gallery-credit';
    credit.textContent = `Photo by ${photo.credit}`;
    caption.append(credit);
  }
  figure.append(link, caption);
  gallery.insertBefore(figure, newest ? gallery.firstElementChild : gallery.querySelector('figure:not([id])'));
  return figure;
}

async function getAlbum(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('The photo album is temporarily unavailable.');
  return response.json();
}

function enableUploads() {
  const more = document.querySelector('.album-more');
  let cursor = '';
  async function loadAlbum() {
    more.disabled = true;
    const initialPage = !cursor;
    try {
      const query = cursor ? `?before=${encodeURIComponent(cursor)}` : '';
      const page = await getAlbum(`/api/photos${query}`);
      page.photos.forEach((photo) => addAlbumPhoto(photo));
      cursor = page.nextCursor;
      more.hidden = !cursor;
      more.textContent = 'Load older photos';
      filterGallery(filters.querySelector('[aria-pressed="true"]'));

      const hashId = location.hash.slice(1);
      if (initialPage && /^photo-[\da-f-]{36}$/.test(hashId)) {
        let target = document.getElementById(hashId);
        if (!target) {
          const photo = await getAlbum(`/api/photos?entry=${hashId.slice(6)}`).catch(() => null);
          if (photo) {
            target = addAlbumPhoto(photo);
            filterGallery(filterButtons[0]);
          }
        }
        target?.scrollIntoView();
      }
    } catch {
      more.hidden = false;
      more.textContent = 'Retry loading neighbour photos';
    } finally {
      more.disabled = false;
    }
  }
  more.addEventListener('click', loadAlbum);
  loadAlbum();

  const form = document.querySelector('.upload-form');
  const file = form.elements.photo;
  const picker = form.querySelector('.file-picker');
  const preview = form.querySelector('.upload-preview');
  const previewImage = preview.querySelector('img');
  const status = form.querySelector('.upload-status');
  const progress = form.querySelector('progress');
  const success = form.querySelector('.upload-success');
  const controls = [...form.querySelectorAll('input, button')];
  let previewUrl;
  let uploadId;

  document.querySelector('#upload-unavailable').hidden = true;
  form.hidden = false;

  function showStatus(message, isError = false) {
    status.toggleAttribute('data-error', isError);
    status.textContent = message;
  }

  function showPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const photo = file.files[0];
    previewUrl = photo ? URL.createObjectURL(photo) : undefined;
    if (previewUrl) previewImage.src = previewUrl;
    else previewImage.removeAttribute('src');
    preview.hidden = !previewUrl;
    picker.hidden = Boolean(previewUrl);
  }

  file.addEventListener('change', () => {
    success.hidden = true;
    showStatus('');
    if (file.files[0]?.size > 4 * 1024 * 1024) {
      file.value = '';
      showStatus('Choose a photo under 4 MB.', true);
    }
    uploadId = undefined;
    showPreview();
    if (!preview.hidden) document.querySelector('#replace-photo').focus();
  });
  document.querySelector('#replace-photo').addEventListener('click', () => file.click());
  document.querySelector('#remove-photo').addEventListener('click', () => {
    file.value = '';
    uploadId = undefined;
    showPreview();
    showStatus('');
    file.focus();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    uploadId ??= crypto.randomUUID();
    data.append('id', uploadId);

    controls.forEach((control) => { control.disabled = true; });
    success.hidden = true;
    progress.hidden = false;
    progress.value = 0;
    form.setAttribute('aria-busy', 'true');
    showStatus('Uploading your photo…');

    try {
      const photo = await sendPhoto(data, (value) => { progress.value = value; }, () => {
        progress.removeAttribute('value');
        showStatus('Processing your photo…');
      });
      const entry = addAlbumPhoto(photo, true);
      filterGallery(filterButtons[0]);
      success.href = `#${entry.id}`;
      success.hidden = false;
      form.reset();
      uploadId = undefined;
      showPreview();
      showStatus('Published to the photo album.');
    } catch (error) {
      showStatus(error.message, true);
    } finally {
      controls.forEach((control) => { control.disabled = false; });
      form.removeAttribute('aria-busy');
      progress.hidden = true;
    }
  });
}

function sendPhoto(data, onProgress, onUploaded) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', '/api/photos');
    request.responseType = 'json';
    request.timeout = 90_000;
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress(100 * event.loaded / event.total);
    });
    request.upload.addEventListener('load', onUploaded);
    const retry = () => reject(new Error('The upload couldn’t finish. Please try again.'));
    request.addEventListener('error', retry);
    request.addEventListener('timeout', retry);
    request.addEventListener('load', () => {
      if (request.status >= 200 && request.status < 300 && request.response?.id) resolve(request.response);
      else if (request.response?.error) reject(new Error(request.response.error));
      else if (request.status === 413) reject(new Error('Choose a photo under 4 MB.'));
      else retry();
    });
    request.send(data);
  });
}

if (window.isSecureContext && location.protocol !== 'file:') enableUploads();
