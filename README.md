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

Requires Node.js 18+.

```bash
npm install
npm start
# open http://localhost:3000
```

`PORT` env var changes the port: `PORT=8080 npm start`.

## Run with Docker

```bash
docker build -t code-relay .
docker run -p 3000:3000 -v code-relay-data:/app/data code-relay
```

The pool is stored in `data/db.json` inside the container. Mount a volume
at `/app/data` (as above) or bind-mount a host directory, otherwise the
pool resets when the container is removed. `data/` is gitignored — real
invite codes are never committed.

## Deploy

Any host that runs Node or Docker works:

- **Docker / VPS:** build the image, run it with a persistent volume for
  `/app/data`, put it behind a reverse proxy (Caddy / nginx) with HTTPS.
- **Node host:** `npm install && npm start`, run under systemd / pm2 with
  `PORT` set, and persist the `data/` directory across deploys.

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

`data/db.json` — a single JSON file, written atomically (temp file +
rename). Shape:

```json
{
  "codes": [
    { "id": "...", "code": "ABC123", "usesLeft": 30, "reports": 0, "exhausted": false, "createdAt": 1730000000000 }
  ],
  "stats": { "sharedCodes": 0, "confirmedJoins": 0 }
}
```

The shipped repository contains **no codes** — the pool starts empty.
Back up `data/db.json` if the pool matters to you; deleting it resets the
pool (stats included).

## Design

Toss Design System style: `#3182F6` accent, `#f2f4f6` background, white
round cards (20/24px radius), Pretendard font, mobile-first. The hero
carousel character is inline SVG — there are no binary image assets in
this repo.
