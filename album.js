(() => {
  const start = async () => {
  const params = new URLSearchParams(location.search);
  const album = (window.PHOTO_COLLECTIONS || []).find(item => item.id === params.get('id')) || window.PHOTO_COLLECTIONS?.[0];
  if (!album) return;
  document.title = `${album.title} — Tam Truong`;
  document.querySelector('#album-number').textContent = album.number;
  document.querySelector('#album-title').textContent = album.title;
  document.querySelector('#album-description').textContent = album.description || '';
  document.querySelector('#album-date').textContent = album.date;
  document.querySelector('#album-count').textContent = `${album.count} PHOTOS`;
  document.querySelector('#year').textContent = new Date().getFullYear();
  const themeButton = document.querySelector('.theme-toggle');
  const savedTheme = localStorage.getItem('tt-theme');
  if (savedTheme === 'dark' || (!savedTheme && matchMedia('(prefers-color-scheme: dark)').matches)) document.body.classList.add('dark');
  themeButton.addEventListener('click', () => { document.body.classList.toggle('dark'); localStorage.setItem('tt-theme', document.body.classList.contains('dark') ? 'dark' : 'light'); });

  // Demo photographs. Real published photos will carry EXIF-derived exposure settings.
  const demoPhotos = [
    'photo-1519608487953-e999c86e7455','photo-1519501025264-65ba15a82390','photo-1519608487953-e999c86e7455',
    'photo-1500530855697-b586d89ba3ee','photo-1470770841072-f978cf4d019e','photo-1501785888041-af3ef285b470',
    'photo-1493246507139-91e8fad9978e','photo-1500534623283-312aade485b7','photo-1470252649378-9c29740c9fa8',
    'photo-1472214103451-9374bd1c798e','photo-1441974231531-c6227db76b6e','photo-1464822759023-fed622ff2c3b'
  ];
  const demoSettings = [
    {focalLength:'35mm',aperture:'f/2.8',shutterSpeed:'1/250s',iso:'ISO 200'},
    {focalLength:'50mm',aperture:'f/1.8',shutterSpeed:'1/500s',iso:'ISO 100'},
    {focalLength:'24mm',aperture:'f/4',shutterSpeed:'1/125s',iso:'ISO 400'},
    {focalLength:'85mm',aperture:'f/2',shutterSpeed:'1/1000s',iso:'ISO 100'},
    {focalLength:'28mm',aperture:'f/5.6',shutterSpeed:'1/60s',iso:'ISO 800'},
    {focalLength:'70mm',aperture:'f/2.8',shutterSpeed:'1/320s',iso:'ISO 200'}
  ];
  const photos = Array.isArray(album.photos) && album.photos.length
    ? album.photos.map(photo => ({ url: photo.url, metadata: photo }))
    : [
        {url:album.cover, metadata:demoSettings[0]},
        ...demoPhotos.map((id, i) => ({
          url:`https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=85`,
          metadata:demoSettings[i % demoSettings.length]
        }))
      ];
  const urls = photos.map(photo => photo.url);
  const grid = document.querySelector('#album-grid');
  const safe = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  grid.innerHTML = photos.map((photo, i) => {
    const m = photo.metadata || {};
    const exposure = [m.focalLength, m.aperture, m.shutterSpeed, m.iso].filter(Boolean);
    return `<button class="album-photo" type="button" data-index="${i}" aria-label="View photograph ${i + 1}">
      <span class="photo-matte"><img src="${photo.url}" alt="${album.title}, photograph ${i + 1}" ${i > 2 ? 'loading="lazy"' : ''}></span>
      ${exposure.length ? `<span class="photo-caption" aria-label="Focal length, aperture, shutter speed and ISO"><span class="photo-exposure">${exposure.map(value => `<span>${safe(value)}</span>`).join('')}</span></span>` : ''}
    </button>`;
  }).join('');
  const box = document.querySelector('#lightbox'), image = box.querySelector('img'), count = box.querySelector('.lightbox-count');
  let active = 0;
  function show(index) { active = (index + urls.length) % urls.length; image.src = urls[active]; image.alt = `${album.title}, photograph ${active + 1}`; count.textContent = `${String(active + 1).padStart(2,'0')} / ${String(urls.length).padStart(2,'0')}`; }
  function close() { box.classList.remove('open'); document.body.style.overflow = ''; }
  grid.addEventListener('click', e => { const button = e.target.closest('[data-index]'); if (!button) return; show(Number(button.dataset.index)); box.classList.add('open'); document.body.style.overflow = 'hidden'; box.querySelector('.lightbox-close').focus(); });
  box.querySelector('.lightbox-close').addEventListener('click', close);
  box.querySelector('.lightbox-prev').addEventListener('click', () => show(active - 1));
  box.querySelector('.lightbox-next').addEventListener('click', () => show(active + 1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => { if (!box.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(active - 1); if (e.key === 'ArrowRight') show(active + 1); });
  };
  (window.PHOTO_COLLECTIONS_READY || Promise.resolve()).then(start);
})();;
