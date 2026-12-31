# Tam Truong — Photography site (first working milestone)

A lightweight, static photography portfolio designed for GitHub Pages. No build step or framework is required.

## Included
- Collections landing page with 1 / 2 / 3-column layout control (saved in the browser)
- Warm matte-print presentation with restrained rotation and shadows
- Light / dark theme toggle (saved in the browser; follows system theme initially)
- Responsive layout and lazy loading for below-the-fold collection covers
- Album pages with a keyboard-accessible lightbox (Escape, left/right arrows)
- About page

## Preview locally
Open `index.html` in a browser, or run a local server from this folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Publish to GitHub Pages
1. Add the contents of this folder to the root of `https://github.com/uxtam/tamtruong.com`.
2. In GitHub, open **Settings → Pages**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Wait for the Pages deployment to finish.

## Replace demo collections and photos
Edit `collections.js`. Each collection has:

- `id`: URL-safe album identifier
- `number`: display number
- `title`, `category`, `date`, `count`, `description`
- `cover`: image URL

The current album detail page uses a small set of sample images so the interaction can be tested. It is not yet wired to actual album photo manifests. The next milestone will replace the demo catalog and photo list with generated JSON manifests and responsive image variants from Cloudflare R2.

## Important current limitations
- All collection names, dates, counts, and photos are demo content.
- Album photos are sample images; the displayed count is illustrative, not a claim that those images are present.
- There is no upload/publishing utility, Cloudflare integration, login, or private-album protection yet.
- Do not place private photographs in this public demo or rely on an unlisted URL for privacy.

## Next engineering milestone
Define a versioned JSON catalog and per-album manifest, then implement the R2 image URL strategy and a protected private-album delivery path. The Lightroom publishing utility should generate these manifests and image sizes automatically.


### Per-photo exposure information

Album photo entries can include EXIF-derived `focalLength`, `aperture`, `shutterSpeed`,
and `iso` values. These appear directly below each matte-framed image. Camera body,
lens model, and capture date are not displayed.


## R2 album catalog (first integration)

The site now requests `catalog.json` from the root of the configured R2 bucket. Upload the included `catalog.json` to the bucket root. It now contains a first test album that uses the existing `test/IMG_7609.jpg` object in your R2 bucket. The collections page should show that image as the cover, and the album page should show the same image as its only photograph.

Example catalog entry (object paths are relative to the bucket root):

```json
{
  "version": 1,
  "albums": [
    {
      "id": "first-album",
      "title": "First Album",
      "category": "Travel",
      "date": "DECEMBER 2026",
      "description": "A short description.",
      "cover": "albums/first-album/cover.jpg",
      "photos": [
        { "path": "albums/first-album/photo-001.jpg", "focalLength": "35mm", "aperture": "f/2.8", "shutterSpeed": "1/250s", "iso": "ISO 200" },
        "albums/first-album/photo-002.jpg"
      ]
    }
  ]
}
```

Each album's `id` is used in its page URL. `cover` and each photo `path` must match an object uploaded to R2. Photo metadata fields are optional. After uploading photos, upload the updated `catalog.json` last. The R2 public development URL must allow public reads of both the catalog and image objects.

If the catalog is missing, invalid, or has no albums, the website falls back to the built-in demo collections. The test catalog in this version has one album. To add another album, upload its images first, then add an entry to `catalog.json` and upload the updated catalog last.

Because the site fetches JSON from R2 (rather than merely displaying an image), configure the bucket CORS policy to allow `GET` requests from your local preview origin (`http://localhost:8000`) and your eventual website origin (`https://tamtruong.com` and `https://www.tamtruong.com`).
