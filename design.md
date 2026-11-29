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
| **Share a sighting** | Submit a short story, an optional photo, and an optional display name. Show a confirmation that the submission is waiting for review. |

Keep the navigation to **Latest**, **Photos**, and **Share**. Each item can jump to its section on the same page.

## How updates work

- Start with a small collection of real photos and updates provided by neighbours. Keep the content separate from the layout so an approved entry can appear in both the latest updates and the photo album.
- Give each entry a date, a short caption, and, when it has a photo, descriptive alt text and an optional credit. Let people browse with a keyboard and make photo controls easy to tap on a phone.
- Have a designated neighbour review sightings before publishing. Use broad location descriptions such as “near the park,” and strip photo location metadata before publication. Share submitted photos and credits with the contributor’s permission.
- Keep the latest update dated, and use a friendly invitation to contribute if the feed is empty. Before public submissions are enabled, invite neighbours to send photos through an existing neighbourhood channel.

## Suggested build order

1. **Launch the page.** Build the single-page layout with Chonky’s portrait, a short introduction, a few dated updates, and a small photo album. Use curated content that can be edited in one place.
2. **Add browsing interactions.** Add gallery filters and a keyboard-accessible photo viewer. Check the layout on narrow screens and test it with reduced motion enabled.
3. **Open submissions.** Add the sighting form, a private review queue, and a publish action. Test submitting, approving, and removing a post before opening the form to neighbours.

A current portrait, a handful of photos, and two or three real stories are enough to start. The captions and gallery themes above are examples to adapt once Chonky’s photos and stories are available.

## Deployment on Vercel

Host the site on Vercel’s free **Hobby** plan for personal, non-commercial projects. Start with a static site served over HTTPS on the included `vercel.app` address. [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)

1. Once the first version is in GitHub, sign in to Vercel as the repository owner and import `FarisaLana/Chonky`. Grant Vercel access to that repository when prompted. [Vercel for GitHub](https://vercel.com/docs/git/vercel-for-github)
2. Set `main` as the production branch, deploy, and check the live page on a phone before sharing the URL with neighbours.
3. Use preview deployments from feature branches to check layout and content changes. Merging into `main` publishes the production update. [Vercel Git deployments](https://vercel.com/docs/git)

When the submissions form is ready, check the storage and function allowances before accepting photo uploads. Keep pending submissions in private storage and publish only approved entries. [Vercel Hobby usage limits](https://vercel.com/docs/plans/hobby)
