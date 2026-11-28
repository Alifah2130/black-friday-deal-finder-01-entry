[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Alifah2130/black-friday-deal-finder-01-entry/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Alifah2130/black-friday-deal-finder-01-entry/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Friday Finder — black-friday-deal-finder-01

A Black Friday deal finder, built for the make.fun competition of the same
name. Sixteen real Black Friday 2026 deals from Best Buy, Walmart, Amazon
and Target, each with its sale price, usual price, store link, check time,
source, and an honest verdict (new low / strong price / routine sale).

## How the deals were checked

Every price was read on 28 Nov 2026, either on the store's own product
page (Best Buy, Target) or in The Shortcut's Black Friday roundup, which
names the store and the price it checked that Friday afternoon. A deal is
listed only when its store link opens that exact product. Where a second
store's price was checked the same day, the deal page shows it in a
comparison table. Nothing here is invented, and no "was" price is inflated:
the Hisense 98" TV really is $799.99 against a $2,499.99 list, and the
Switch 2 bundle really is only $50 off — the site says so.

## What the site does

- Search across name, brand, category and store
- Filter by category, store, minimum discount and verdict; saved-deals-only
- Sort by deal score, discount, saving, or price
- Deal score 0–99: discount percentage + verdict bonus (new low 20,
  strong 12, routine 4) + up to 10 points for dollars saved
- Deal pages (`#/deal/<slug>`) with evidence notes and a cross-store
  comparison table where a second price was checked
- Sale end dates on every card (Best Buy Sat 28 Nov, Walmart and Target
  Sun 29 Nov, Amazon Mon 30 Nov), as published on 28 Nov 2026
- Save deals (kept in the browser's local storage)
- Phone layout at 390px; hash routes so every view has a link

## Files

- `app/index.html` — page shell, toolbar, footer with the method note
- `app/style.css` — all styling, system fonts only, no network loads
- `app/deals.js` — the 16 checked deals and their sources
- `app/filters.js` — pure deal logic (discount, score, filter, sort)
- `app/render.js` — card and detail views as HTML strings
- `app/main.js` — state, toolbar wiring, hash routing, saved deals
- `tests/filters.test.js` — `node:test` tests for the pure logic
- `main.ts` — copies `app/` and `screenshots/` to the output dir and
  writes `dossier.json` with the kit's vendored library
- `serve.ts` — tiny static server for local development
- `shots.json` — the four screenshots and the views they show
- `vendor/makefun-frontend.ts` — the kit's library, unchanged

## Run it

```sh
node --test tests/filters.test.js   # logic tests
node serve.ts                       # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the entry
```
