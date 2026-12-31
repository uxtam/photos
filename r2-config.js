// Cloudflare R2 public development settings.
// Replace this base URL later if the bucket's public delivery domain changes.
window.R2_CONFIG = {
  photoBaseUrl: 'https://pub-42246b6453014097a40c9fb774aff7be.r2.dev'
};

window.r2PhotoUrl = function (objectPath) {
  const base = window.R2_CONFIG.photoBaseUrl.replace(/\/$/, '');
  const path = String(objectPath || '').replace(/^\/+/, '');
  return `${base}/${path.split('/').map(encodeURIComponent).join('/')}`;
};
