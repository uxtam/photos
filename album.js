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

    const demoPhotos = ['photo-1519608487953-e999c86e7455','photo-1519501025264-65ba15a82390','photo-1519608487953-e999c86e7455','photo-1500530855697-b586d89ba3ee','photo-1470770841072-f978cf4d019e','photo-1501785888041-af3ef285b470','photo-1493246507139-91e8fad9978e','photo-1500534623283-312aade485b7','photo-1470252649378-9c29740c9fa8','photo-1472214103451-9374bd1c798e','photo-1441974231531-c6227db76b6e','photo-1464822759023-fed622ff2c3b'];
    const demoSettings = [{focalLength:'35mm',aperture:'f/2.8',shutterSpeed:'1/250s',iso:'ISO 200'},{focalLength:'50mm',aperture:'f/1.8',shutterSpeed:'1/500s',iso:'ISO 100'},{focalLength:'24mm',aperture:'f/4',shutterSpeed:'1/125s',iso:'ISO 400'},{focalLength:'85mm',aperture:'f/2',shutterSpeed:'1/1000s',iso:'ISO 100'},{focalLength:'28mm',aperture:'f/5.6',shutterSpeed:'1/60s',iso:'ISO 800'},{focalLength:'70mm',aperture:'f/2.8',shutterSpeed:'1/320s',iso:'ISO 200'}];
    const photos = Array.isArray(album.photos) && album.photos.length ? album.photos.map(photo => ({url:photo.url, metadata:photo})) : [{url:album.cover,metadata:demoSettings[0]}, ...demoPhotos.map((id,i)=>({url:`https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=85`,metadata:demoSettings[i%demoSettings.length]}))];
    const urls = photos.map(photo => photo.url), grid = document.querySelector('#album-grid');
    const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const fmtAperture = n => n ? `f/${Number(n).toFixed(1).replace(/\.0$/,'')}` : '';
    const fmtShutter = n => !n ? '' : n >= 1 ? `${Number(n).toFixed(1).replace(/\.0$/,'')}s` : `1/${Math.round(1/n)}s`;
    const fmtDate = value => { if (!value) return ''; const d = new Date(value); return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}); };
    function renderCaption(index) {
      const m = photos[index].metadata || {};
      const fields = [m.focalLength, m.aperture, m.shutterSpeed, m.iso ? (String(m.iso).startsWith('ISO') ? m.iso : `ISO ${m.iso}`) : ''].filter(Boolean);
      const caption = grid.querySelector(`[data-caption="${index}"]`);
      if (caption) caption.innerHTML = fields.length ? `<span class="photo-exposure">${fields.map(v=>`<span>${safe(v)}</span>`).join('')}</span>` : '';
    }
    grid.innerHTML = photos.map((photo,i)=>`<button class="album-photo" type="button" data-index="${i}" aria-label="View photograph ${i+1}"><span class="photo-matte"><img src="${safe(photo.url)}" alt="${safe(album.title)}, photograph ${i+1}" ${i>2?'loading="lazy"':''}></span><span class="photo-caption" data-caption="${i}"></span></button>`).join('');
    photos.forEach((_,i)=>renderCaption(i));

    // Read the original image metadata directly from R2. R2 CORS must allow GET from this site.
    async function loadExif(photo) {
      if (photo.metadata?._exifLoaded) return photo.metadata;
      const m = photo.metadata || (photo.metadata = {});
      if (window.exifr && photo.url) {
        try {
          const e = await window.exifr.parse(photo.url, { tiff:true, exif:true, xmp:true, iptc:false, gps:false });
          if (e) {
            m.focalLength ||= e.FocalLength ? `${Number(e.FocalLength).toFixed(0)}mm` : '';
            m.aperture ||= fmtAperture(e.FNumber);
            m.shutterSpeed ||= fmtShutter(e.ExposureTime);
            m.iso ||= e.ISO ? `ISO ${e.ISO}` : '';
            m.camera ||= [e.Make,e.Model].filter(Boolean).join(' ');
            m.lens ||= e.LensModel || e.Lens || '';
            m.dateTaken ||= fmtDate(e.DateTimeOriginal || e.CreateDate);
            m.exposureCompensation ||= e.ExposureCompensation != null ? `${e.ExposureCompensation > 0 ? '+' : ''}${e.ExposureCompensation} EV` : '';
            m.whiteBalance ||= e.WhiteBalance === 0 ? 'Auto' : e.WhiteBalance === 1 ? 'Manual' : '';
            m.meteringMode ||= ({1:'Average',2:'Center-weighted',3:'Spot',4:'Multi-spot',5:'Pattern',6:'Partial',255:'Other'})[e.MeteringMode] || '';
          }
        } catch (err) { console.info('EXIF unavailable for this photo:', photo.url, err); }
      }
      m._exifLoaded = true;
      return m;
    }
    // Populate actual exposure values as the images are fetched; failures leave the caption clean.
    photos.forEach(async (photo,i)=>{ await loadExif(photo); renderCaption(i); });

    const box=document.querySelector('#lightbox'), image=box.querySelector('img'), count=box.querySelector('.lightbox-count'), details=box.querySelector('.exif-details');
    let active=0;
    function renderDetails(m={}) {
      const values=[m.camera,m.lens,m.focalLength,m.aperture,m.shutterSpeed,m.iso,m.dateTaken,m.exposureCompensation,m.whiteBalance,m.meteringMode].filter(Boolean);
      details.innerHTML=values.length?`<p class="exif-line">${values.map(safe).join(' <span aria-hidden="true">·</span> ')}</p>`:'<p class="exif-empty">EXIF details are not available for this image.</p>';
    }
    async function show(index) { active=(index+urls.length)%urls.length; image.src=urls[active]; image.alt=`${album.title}, photograph ${active+1}`; count.textContent=`${String(active+1).padStart(2,'0')} / ${String(urls.length).padStart(2,'0')}`; renderDetails(photos[active].metadata); const m=await loadExif(photos[active]); renderDetails(m); renderCaption(active); }
    function close(){box.classList.remove('open');document.body.style.overflow='';}
    grid.addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(!b)return;show(Number(b.dataset.index));box.classList.add('open');document.body.style.overflow='hidden';box.querySelector('.lightbox-close').focus();});
    box.querySelector('.lightbox-close').addEventListener('click',close);box.querySelector('.lightbox-prev').addEventListener('click',()=>show(active-1));box.querySelector('.lightbox-next').addEventListener('click',()=>show(active+1));box.addEventListener('click',e=>{if(e.target===box)close();});
    document.addEventListener('keydown',e=>{if(!box.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(active-1);if(e.key==='ArrowRight')show(active+1);});
  };
  (window.PHOTO_COLLECTIONS_READY||Promise.resolve()).then(start);
})();
