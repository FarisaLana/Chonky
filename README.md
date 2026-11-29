# Chonky

A single-page neighbourhood site with a latest sighting and an interactive photo album.

Open `index.html` in a browser for a local preview of the homepage and starter gallery. Preview the upload flow with the Vercel development server and a separate development Blob store.

The site starts with generated placeholder photos in `assets/images/` and a sample update in `index.html`. Neighbours can publish a new photo to the album directly. The upload endpoint checks consent, decodes and resizes the photo, and discards embedded metadata before storing it. Story submissions use the existing neighbourhood group.

## Vercel setup

1. Import the repository root into Vercel. Use the **Other** framework preset and leave dashboard build settings at their defaults so `vercel.json` controls the build. The build publishes the homepage and assets from `dist/` and deploys the `/api/photos` function separately.
2. In the project’s **Storage** tab, create a **private Vercel Blob** store and connect it to the project. Use a separate store for Development and Preview if you want to test without adding photos to the live album. [Vercel Blob setup](https://vercel.com/docs/vercel-blob/server-upload)
3. Redeploy after connecting storage. Upload a JPEG, PNG or WebP under 4 MB and check that it appears in the album after refreshing the page.

To remove a photo, find its ID in the public album link (`#photo-…`) and delete `chonky/album/<id>.json` and the matching `chonky/images/<id>-….jpg` from the Blob dashboard. Delete the album entry first so the site stops serving the photo. Image responses can remain in a browser cache for up to one minute.

With Node.js 22 or newer, run `npm ci`, `npm test`, and `npm run build` to check the project. To run the endpoint locally with your connected development store, use `npx vercel dev` and follow the project-linking prompt.
