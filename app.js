(() => {
  const start = async () => {
  const list = document.querySelector('#collection-list');
  const collections = window.PHOTO_COLLECTIONS || [];
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  const themeButton = document.querySelector('.theme-toggle');
  const savedTheme = localStorage.getItem('tt-theme');
  if (savedTheme === 'dark' || (!savedTheme && matchMedia('(prefers-color-scheme: dark)').matches)) document.body.classList.add('dark');
  themeButton?.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('tt-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  });

  const switchButtons = [...document.querySelectorAll('[data-columns]')];
  const setColumns = (n) => {
    if (!list) return;
    list.dataset.columns = String(n);
    switchButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.columns === String(n))));
    localStorage.setItem('tt-columns-v2', String(n));
  };
  if (list && switchButtons.length) {
    switchButtons.forEach(button => button.addEventListener('click', () => setColumns(button.dataset.columns)));
    setColumns(localStorage.getItem('tt-columns-v2') || '2');
  }

  if (list) {
    list.innerHTML = collections.map((item, index) => `
      <article class="collection-card" style="--tilt:${index % 2 ? '.35deg' : '-.35deg'}">
        <a class="print-link" href="album.html?id=${encodeURIComponent(item.id)}" aria-label="Open ${escapeHTML(item.title)} collection">
          <div class="print-frame"><img src="${escapeAttr(item.cover)}" alt="${escapeAttr(item.title)} collection cover" ${index > 1 ? 'loading="lazy"' : 'fetchpriority="high"'}></div>
        </a>
        <div class="collection-info">
          <span class="collection-number">${escapeHTML(item.number)}</span>
          <h2 class="collection-title"><a href="album.html?id=${encodeURIComponent(item.id)}">${escapeHTML(item.title)}</a></h2>
          <p class="collection-category">${escapeHTML(item.category)}</p>
          <div class="collection-meta"><span class="collection-date">${escapeHTML(item.date)}</span><span class="photo-count">${Number(item.count)} PHOTOS</span></div>
          ${item.description ? `<p class="collection-description">${escapeHTML(item.description)}</p>` : ''}
        </div>
      </article>`).join('');
  }

  function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function escapeAttr(value) { return escapeHTML(value); }
  };
  (window.PHOTO_COLLECTIONS_READY || Promise.resolve()).then(start);
})();;
