# Muse Code Relay

Community pool for Muse invite codes. Draw a random code, redeem it in
Muse within 48 hours of joining, and leave your own code for the next
person. Both sides get 1 billion Muse tokens on a successful redemption.

This is a community pool, **not an official Muse product**. Codes added
here are public. Rewards and the deadline follow Muse.

## How it works

1. **Draw a random code** — the server picks one random open code from the
   shared pool (never the one you already hold).
2. **Redeem it** — join at https://muse.ai/join, then in Muse go to
   Settings → Redeem invite code. Codes are 6 alphanumeric characters and
   must be redeemed within 48 hours of joining.
3. **Confirm you used it** — "I redeemed this code" decrements the code's
   remaining uses by 1. At 0 uses the code leaves the pool.
4. **If a code doesn't work** — "This code is exhausted" reports it.
   The 1st report deprioritises the code (warning badge, drawn last);
   the 2nd report removes it from the pool. Right after a code is
   exhausted you can immediately draw a new one.
5. **Leave your code** — add your own code with its remaining uses
   (default 30). Re-adding an existing code refreshes it.

The pool list is in a seed-stable random order, 10 at a time
("Load more +10"), with search and sort (random / most uses left / newest).
Stats (open codes, remaining uses, codes shared, confirmed joins) are live.

Languages: Korean, English, Spanish, Chinese, Japanese — auto-detected
from the browser, overridable with `?lang=en` (or `ko`, `es`, `zh`, `ja`).

## Run locally

Requires Node.js 20+ (production runs Node 26 LTS).

```bash
npm install
npm start
# open http://localhost:3000
```

`PORT` env var changes the port: `PORT=8080 npm start`.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port to listen on. |
| `DATA_DIR` | `./data` | Directory holding `db.json` (the pool). **Set this outside the code folder in production**, e.g. `DATA_DIR=/var/lib/code_relay/muse`, so redeploying the code never wipes the pool. The directory is created on first start if missing. |
| `GTM_ID` | _(unset)_ | Google Tag Manager container id, e.g. `GTM_ID=GTM-XXXXXXX`. Only when set does the page load GTM (head snippet + `noscript` iframe). Unset means no tracking scripts at all. |
| `BASE_URL` | _(unset)_ | Public URL of the deployment, e.g. `BASE_URL=https://relay.example.com`. Only when set does the server emit `<link rel="canonical">`, `og:url` and `hreflang` tags (5 languages via `?lang=`, `x-default` is Korean). Without it those tags are omitted — relative canonical/hreflang URLs are invalid — and `sitemap.xml` falls back to the request Host. Behind a reverse proxy, always set `BASE_URL` so sitemap and canonical URLs are the public ones. |

## Analytics (GTM)

With `GTM_ID` set, the page loads Google Tag Manager and the client pushes
these events to `window.dataLayer` (invite codes are never included):

| Event | Params | When |
|---|---|---|
| `code_draw` | `result`: `ok` / `empty` | A random code was drawn, or the pool was empty |
| `code_copy` | | The drawn code was copied |
| `join_click` | `location`: `drawn_box` / `carousel` | The Muse join link was opened |
| `code_confirm` | `exhausted` | "I redeemed this code" succeeded |
| `code_report` | `location`: `drawn_box` / `pool`, `exhausted` | An exhausted-code report succeeded |
| `code_add` | `restored` | A code was added (or an existing one refreshed) |
| `language_change` | `language` | The visitor picked a language |

`app.js` and `style.css` are linked as `?v=<hash of both files>`, so a
deploy is picked up immediately even where browsers or a CDN cache static
files for hours.

## SEO & AI search (GEO)

The page is built to be found by search engines and AI crawlers:

- **Server-rendered FAQ** — the Korean FAQ is in the HTML itself, so
  crawlers that don't run JavaScript can still read it. The client
  re-renders it in the active language on load. The FAQ text in the HTML
  is identical to the `FAQPage` JSON-LD below.
- **Structured data** — `WebSite` + `FAQPage` + `WebApplication`
  JSON-LD in `<head>` (`public/index.html`).
- **Open Graph / Twitter Card** — `og:*` and `twitter:*` meta tags in
  `<head>`; `og:url` is added only when `BASE_URL` is set.
- **hreflang** — `ko` / `en` / `zh` / `ja` / `es` plus `x-default`
  (Korean), as `?lang=` URLs, emitted only when `BASE_URL` is set.
- **`/robots.txt`** — public pages open to search and AI crawlers
  (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot); `/api/`
  disallowed. Includes a `Sitemap:` line.
- **`/sitemap.xml`** — the single page URL plus its five language
  variants (`?lang=`), with `lastmod` of the request day.
- **`/llms.txt`** — plain-text service summary for AI crawlers: how it
  works (draw → redeem within 48 hours → 1 billion tokens → leave your
  code), FAQ summary, links, languages.
- **Semantic HTML** — one `<h1>`, heading order `h1` → `h2`, carousel
  titles are styled paragraphs (not headings), inline-SVG character has
  `role="img"` + `aria-label`, carousel has an `aria-label`.

## Deploy (recommended: direct Node + systemd)

No Docker needed. On a small server (1 GB RAM), run the Node 26 LTS
binary directly under systemd — `code-relay.service` in this repo is
ready to copy to `/etc/systemd/system/` (edit the paths, `User`, and
`BASE_URL` first):

```bash
git clone https://github.com/thishw/code_relay.git /opt/code_relay
cd /opt/code_relay && npm install
sudo mkdir -p /var/lib/code_relay/muse
sudo chown code-relay:code-relay /var/lib/code_relay/muse
sudo cp code-relay.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now code-relay
```

Put it behind a reverse proxy (Caddy / nginx) with HTTPS and set
`BASE_URL` to the public URL. Redeploy with `git pull` — the pool lives
in `DATA_DIR` outside the code folder, so it survives code updates.

**Back up the pool daily** — the whole pool is one file:

```cron
0 3 * * * cp /var/lib/code_relay/muse/db.json /var/lib/code_relay/muse/backup/db-$(date +\%F).json && find /var/lib/code_relay/muse/backup -name 'db-*.json' -mtime +30 -delete
```

## Run with Docker (optional)

The Dockerfile uses Node 26 LTS (`node:26-alpine`).

```bash
docker build -t code-relay .
docker run -p 3000:3000 -v code-relay-data:/app/data code-relay
```

The pool is stored in `DATA_DIR` (`/app/data` in the image). Mount a
volume or bind-mount a host directory, otherwise the pool resets when the
container is removed. `data/` is gitignored — real invite codes are
never committed.

## Deploy (other options)

Any host that runs Node or Docker works: build the image or run
`npm install && npm start` under systemd / pm2 with `PORT` and
`DATA_DIR` set, persist the data directory across deploys, and put it
behind a reverse proxy with HTTPS.

No other services are needed — no database server, no build step.

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/stats` | `{ openCodes, remainingUses, sharedCodes, confirmedJoins }` |
| `GET` | `/api/pool?offset=&limit=&q=&sort=random\|uses\|newest&seed=` | Paginated open codes (default limit 10). `seed` keeps the random order stable across pages. |
| `POST` | `/api/codes` | `{ code, usesLeft }` — add a code (6 alphanumeric chars, uses default 30, max 30). Re-adding refreshes it. |
| `POST` | `/api/draw` | `{ excludeId? }` — one random open code, or `{ code: null }` when the pool is empty. |
| `POST` | `/api/confirm-used` | `{ id }` — decrement remaining uses; at 0 the code leaves the pool. |
| `POST` | `/api/report-exhausted` | `{ id }` — 1st report deprioritises, 2nd removes. |
| `GET` | `/api/codes/:code` | Check whether a code is still open. |
| `GET` | `/api/health` | `{ ok: true }` |

## Storage

`$DATA_DIR/db.json` (default `./data/db.json`) — a single JSON file,
written atomically (temp file + rename). Shape:

```json
{
  "codes": [
    { "id": "...", "code": "ABC123", "usesLeft": 30, "reports": 0, "exhausted": false, "createdAt": 1730000000000 }
  ],
  "stats": { "sharedCodes": 0, "confirmedJoins": 0 }
}
```

The shipped repository contains **no codes** — the pool starts empty.
Back up `$DATA_DIR/db.json` daily if the pool matters to you (see
Deploy); deleting it resets the pool (stats included).

## Design

Toss Design System style: `#3182F6` accent, `#f2f4f6` background, white
round cards (20/24px radius), Pretendard font, mobile-first. The hero
carousel character is inline SVG — there are no binary image assets in
this repo.
