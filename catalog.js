// Loads the album catalog from the root of the R2 bucket.
// If the catalog is empty or unavailable, the local demo collections remain visible.
window.PHOTO_COLLECTIONS_READY = (async () => {
  const fallback = window.PHOTO_COLLECTIONS || [];
  try {
    const response = await fetch(window.r2PhotoUrl('catalog.json'), { cache: 'no-store' });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const catalog = await response.json();
    if (!catalog || !Array.isArray(catalog.albums)) throw new Error('Catalog must contain an albums array');
    if (!catalog.albums.length) {
      window.PHOTO_COLLECTIONS = fallback;
      return;
    }
    window.PHOTO_COLLECTIONS = catalog.albums.map((album, index) => ({
      id: String(album.id || album.slug || `album-${index + 1}`),
      number: String(album.number || String(index + 1).padStart(2, '0')),
      title: String(album.title || 'Untitled collection'),
      category: String(album.category || 'PHOTOGRAPHY').toUpperCase(),
      date: String(album.date || ''),
      description: String(album.description || ''),
      cover: window.r2PhotoUrl(album.cover || ''),
      count: Array.isArray(album.photos) ? album.photos.length : 0,
      photos: Array.isArray(album.photos) ? album.photos.map(photo =>
        typeof photo === 'string' ? { url: window.r2PhotoUrl(photo) } : {
          url: window.r2PhotoUrl(photo.path || ''),
          focalLength: photo.focalLength || '', aperture: photo.aperture || '',
          shutterSpeed: photo.shutterSpeed || '', iso: photo.iso || '',
          camera: photo.camera || '', lens: photo.lens || '',
          dateTaken: photo.dateTaken || '', exposureCompensation: photo.exposureCompensation || '',
          whiteBalance: photo.whiteBalance || '', meteringMode: photo.meteringMode || ''
        }
      ) : []
    }));
  } catch (error) {
    console.warn('Could not load the R2 catalog; showing demo collections instead.', error);
    window.PHOTO_COLLECTIONS = fallback;
  }
})();
