# Alvin Winarta, portfolio

Live at https://portfolioalvinwinarta.vercel.app/. Vercel builds and publishes every push to `main` by itself.

## Change something

| What | Where |
| --- | --- |
| Projects, text, dates, links | `client/src/pages/Home.tsx`, the project list is at the top |
| Colours | the first lines of `client/src/index.css` |
| Drawings and demos of the Sampoerna Kayoe projects | `client/src/components/Schematics.tsx` |
| Project pictures | `client/public/img`, in WebP: 640, 1100 and 1600 px wide for the large ones, 480 and 940 px for the small ones |
| Page title, description, link preview | `client/index.html` and `client/public/og.jpg` (1200 x 630) |

A new project goes at the top of the list. The radar, the counters and the filters follow by themselves; the numbers "01", "02" and the words "thirteen systems" are typed by hand.

This repository is public, so leave out prices, vendor names, plant figures and names of colleagues.

## Run and check

```
pnpm install
pnpm dev
pnpm check && pnpm test && pnpm build:web
```

`build:web` also writes the text of the page into the HTML (`scripts/prerender.mjs`), so search engines, link previews and slow phones get it without JavaScript.

The fonts are Space Grotesk and DM Mono, under the Open Font License (`client/public/fonts/OFL.txt`).
