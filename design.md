# Chonky’s neighbourhood page

Build a mobile-first home for the neighbourhood cat. A visitor should be able to see who Chonky is, catch up on recent adventures, and share a photo or story in under a minute.

## Look and feel

- Use a real photo of Chonky as the centrepiece. On desktop, pair it with a short welcome and two clear actions. On mobile, stack the photo, intro, and actions with the latest update close below.
- Give the page the warmth of a neighbourhood noticeboard with soft butter yellow (`#FFF3C4`) for the main background and blush pink (`#F8DCE8`) for section highlights. Use deep raspberry (`#A72F62`) for buttons and selected filters, white for filled button labels, and dark plum (`#2F1F2A`) for headings and body text.
- Pair **Bricolage Grotesque** headings with **Inter** body text. Use generous spacing, subtle borders, and soft corners. Let the photos carry most of the personality.
- Use motion where it helps. A gallery filter can transition gently, and a submitted form should show a clear confirmation. Respect reduced-motion preferences and reserve space for images so the page stays steady as they load.

[Desktop and mobile mockup](chonky-homepage-mockup-pink-yellow.png)

## What goes on the page

| Section | What visitors can do |
| --- | --- |
| **Meet Chonky** | See a favourite portrait, read a short introduction, and choose **See the latest** or **Share a sighting**. |
| **Latest from Chonky** | Read the most recent approved update with its date, a photo when available, and a short caption. A dated entry such as “Sunday sunbathing” gives the page a sense of activity. |
| **Photo album** | Browse neighbour photos, filter by themes such as **Sun naps** or **On patrol**, and open an image to read its caption and credit. |
| **Share a sighting** | Upload a new photo of Chonky or submit a short story. A photo can be submitted on its own and appears in the album automatically after processing. |

Keep the navigation to **Latest**, **Photos**, and **Share**. Each item can jump to its section on the same page.

## Upload a photo

1. In **Share a sighting**, choose **Upload a photo**. On a phone, visitors can take a new picture or pick one from their photo library. On desktop, they can choose a file.
2. Show a preview with **Replace** and **Remove** controls. Offer an optional caption, image description, and display name. Ask for permission to publish immediately and show accepted file types and the size limit beside the picker.
3. Show upload progress while the server validates and processes the photo. Once the processed photo is live, show **Published to the photo album** with a link to the new entry. If the upload fails, explain how to retry and preserve the text the visitor entered.
4. Add the photo to the top of the album automatically. Use the contributor’s image description as alt text when provided. A designated neighbour can remove an upload or feature it in **Latest from Chonky** later.

## How updates work

- Start with a small collection of real photos and updates provided by neighbours. Keep the content separate from the layout so an approved entry can appear in both the latest updates and the photo album.
- Give each entry a date, a short caption, and, when it has a photo, descriptive alt text and an optional credit. Let people browse with a keyboard and make photo controls easy to tap on a phone.
- Have a designated neighbour review submitted stories before publishing. Use broad location descriptions such as “near the park,” and strip photo location metadata before making the public image. Publish only the display name the contributor agreed to share.
- Keep the latest update dated, and use a friendly invitation to contribute if the feed is empty. Before public submissions are enabled, invite neighbours to send photos through an existing neighbourhood channel.

## Suggested build order

1. **Launch the page.** Build the single-page layout with Chonky’s portrait, a short introduction, a few dated updates, and a small photo album. Use curated content that can be edited in one place.
2. **Add browsing interactions.** Add gallery filters and a keyboard-accessible photo viewer. Check the layout on narrow screens and test it with reduced motion enabled.
3. **Open submissions.** Add automatic album publishing for photo uploads and a private review queue for stories. Test choosing a photo on a phone, retrying a failed upload, seeing a successful upload in the album, and removing a published photo before opening the form to neighbours.

A current portrait, a handful of photos, and two or three real stories are enough to start. The captions and gallery themes above are examples to adapt once Chonky’s photos and stories are available.

## Deployment on Vercel

Host the site on Vercel’s free **Hobby** plan for personal, non-commercial projects. Start with a static site served over HTTPS on the included `vercel.app` address. [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)

1. Once the first version is in GitHub, sign in to Vercel as the repository owner and import `FarisaLana/Chonky`. Grant Vercel access to that repository when prompted. [Vercel for GitHub](https://vercel.com/docs/git/vercel-for-github)
2. Set `main` as the production branch, deploy, and check the live page on a phone before sharing the URL with neighbours.
3. Use preview deployments from feature branches to check layout and content changes. Merging into `main` publishes the production update. [Vercel Git deployments](https://vercel.com/docs/git)

For photo uploads, deploy `/api/photos` and connect a private Vercel Blob store. The site sends still JPEG, PNG and WebP files up to 4 MB to the function, which verifies consent and re-encodes each image without embedded metadata before publishing it. Check storage and function allowances before opening uploads. [Vercel Hobby usage limits](https://vercel.com/docs/plans/hobby)
