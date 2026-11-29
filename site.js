const filters = document.querySelector('.filters');
const filterButtons = [...filters.querySelectorAll('button')];
const photos = [...document.querySelectorAll('.gallery figure')];
const galleryStatus = document.querySelector('#gallery-status');

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-filter]');
  if (!selected || selected.getAttribute('aria-pressed') === 'true') return;

  const category = selected.dataset.filter;
  filterButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button === selected));
  });
  photos.forEach((photo) => {
    photo.hidden = category !== 'all' && photo.dataset.category !== category;
  });

  const visibleCount = photos.filter((photo) => !photo.hidden).length;
  galleryStatus.textContent = visibleCount === 1 ? '1 photo shown.' : `${visibleCount} photos shown.`;
});

const dialog = document.querySelector('.photo-dialog');
const dialogImage = dialog.querySelector('img');
const dialogCaption = dialog.querySelector('figcaption');

if (typeof dialog.showModal === 'function') {
  document.querySelector('.gallery').addEventListener('click', (event) => {
    const link = event.target.closest('[data-photo]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    dialogImage.src = link.href;
    dialogImage.alt = link.querySelector('img').alt;
    dialogCaption.textContent = link.closest('figure').querySelector('figcaption').textContent;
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
