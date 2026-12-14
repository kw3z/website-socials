# Quesz Links

Astro static site for Quesz's profile, interests, projects, live stats, music player, and Bad Apple ASCII video.

## Development

```sh
npm install
npm run dev
```

Build the production site with `npm run build`. The generated static files are written to `dist/`.

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Production URL: `https://quesz.pages.dev`
- Deploy through the Pages Git integration or Wrangler from the project root. Dashboard drag-and-drop Direct Upload does not deploy Pages Functions, so `/api/tree` will return 404 if used.
- For local testing of the API, build the site and run `npx wrangler pages dev dist` from the project root. The regular Astro dev server serves the page but does not run Cloudflare Pages Functions.

## Christmas wish tree storage

The site has one personal wish tree. Visitors can hang ornaments and leave wishes on that tree; there is no public tree-creation feature. The shared tree uses Cloudflare Pages Functions and a D1 database.

1. Create a D1 database named `quesz-christmas` in Cloudflare, or run `npx wrangler d1 create quesz-christmas`.
2. Apply the schema: `npx wrangler d1 execute quesz-christmas --remote --file=migrations/0001_christmas_trees.sql`.
3. In the Cloudflare Pages project, add a D1 binding named `TREE_DB` and select `quesz-christmas`.
4. Add encrypted Pages secrets `TREE_OWNER_TOKEN` and `TREE_RATE_LIMIT_SECRET`, each with a long random value. The owner token unlocks private moderation controls. The rate-limit key hashes visitor IPs for short limits; raw IP addresses are not stored.
5. Optionally add the Pages variable `TREE_NAME` to change the displayed name of your tree.
6. Redeploy the Pages project so the binding and values are available to the Functions.

Cloudflare's Pages Functions read D1 through the configured binding. The first tree request initializes your single tree from the configured name and owner key. The shared tree API returns a setup message until these steps are completed.
