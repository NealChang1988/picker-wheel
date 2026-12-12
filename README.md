# Pick and Wheel

A static, browser-only site for wheels, name picks, shuffles, coins, dice, numbers, cards, and teams. English, Spanish, French, and Japanese pages are generated into `dist/`. Nothing you type is sent to a server.

## Scripts

```bash
npm install
npm test
npm audit --omit=dev
SITE_URL=https://example.com npm run build
npm run dev
```

`npm test` runs `node --test --test-concurrency=1`.

`SITE_URL` is optional. When it is missing, the build uses `http://127.0.0.1:8787` and prints a warning. `NOINDEX=1` (or `true`) adds a noindex meta tag, `Disallow: /` in `robots.txt`, and `X-Robots-Tag: noindex`.

## Preview deploy

Do not deploy until you mean to. The preview Worker is the only one that should be published, and it stays out of search indexes:

```bash
SITE_URL=https://picker-wheel-preview.<account>.workers.dev NOINDEX=1 npx wrangler deploy --env preview
```

There is no `/ads.txt` in this version. Add one only after an ad account is approved. The production Worker in `wrangler.jsonc` has `workers_dev` turned off because there is no domain yet.

The site name is `Pick and Wheel` in `src/site.config.js` (`SITE_NAME`). The domain is `https://pickandwheel.com`. Changing that one constant updates the header, manifest, and copied result text.
