(() => {
  const image = document.querySelector('#r2-test-image');
  const status = document.querySelector('#r2-test-status');
  document.querySelector('#year').textContent = new Date().getFullYear();
  const imageUrl = window.r2PhotoUrl('test/IMG_7609.jpg');
  image.addEventListener('load', () => { status.textContent = 'Connected — image successfully loaded from Cloudflare R2.'; });
  image.addEventListener('error', () => { status.textContent = 'Could not load the image. Check the R2 object path and public development URL.'; });
  image.src = imageUrl;
})();
