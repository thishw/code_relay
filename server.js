// Muse Code Relay — standalone server.
// Node + Express, JSON-file store with atomic writes (tmp file + rename).
// No database server required. The store lives in DATA_DIR (default
// ./data/db.json) and is created empty on first start. It is gitignored:
// never commit real codes. Point DATA_DIR outside the code folder in
// production (e.g. /var/lib/code_relay/muse) so redeploys never wipe the
// pool: DATA_DIR=/var/lib/code_relay/muse node server.js
const crypto = require('crypto');
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

app.use(express.json({ limit: '64kb' }));

// ---- SEO / crawler support ---------------------------------------------
// BASE_URL is the public URL of the deployment, e.g. https://relay.example.com.
// Canonical, hreflang and og:url tags are emitted only when it is set, so the
// app works on any host without edits and never hardcodes a domain.
// Behind a reverse proxy, set BASE_URL so sitemap/canonical URLs are the
// public ones (the request Host would otherwise be the internal address).
const BASE_URL = (process.env.BASE_URL || '').trim().replace(/\/+$/, '');
const VALID_BASE_URL = /^https?:\/\/\S+$/.test(BASE_URL) ? BASE_URL : '';
const SEO_LANGS = ['ko', 'en', 'zh', 'ja', 'es'];

const escAttr = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escXml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Absolute base for sitemap.xml / robots.txt Sitemap line: BASE_URL first,
// otherwise the host of the incoming request.
function siteBase(req) {
  if (VALID_BASE_URL) return VALID_BASE_URL;
  return `${req.protocol}://${req.get('host')}`;
}

// Canonical + og:url + hreflang tags injected into index.html's
// <!--SEO-INJECT--> placeholder. Empty string when BASE_URL is unset
// (relative hreflang/canonical URLs are invalid, so they are omitted).
function seoTags(req) {
  if (!VALID_BASE_URL) return '';
  const lang = SEO_LANGS.includes(req.query.lang) ? req.query.lang : null;
  const canonical = VALID_BASE_URL + (lang ? `/?lang=${lang}` : '/');
  const tags = [
    `<link rel="canonical" href="${escAttr(canonical)}">`,
    `<meta property="og:url" content="${escAttr(canonical)}">`,
  ];
  for (const l of SEO_LANGS) {
    tags.push(`<link rel="alternate" hreflang="${l}" href="${escAttr(`${VALID_BASE_URL}/?lang=${l}`)}">`);
  }
  tags.push(`<link rel="alternate" hreflang="x-default" href="${escAttr(`${VALID_BASE_URL}/?lang=ko`)}">`);
  return tags.join('\n');
}

// ---- analytics (Google Tag Manager) ------------------------------------
// GTM_ID is a GTM container id, e.g. GTM-XXXXXXX. Only when it is set does
// the page load GTM; without it the page has no tracking scripts. The client
// pushes UI events to window.dataLayer (see track() in public/app.js).
const GTM_ID = /^GTM-[A-Z0-9]+$/.test((process.env.GTM_ID || '').trim()) ? process.env.GTM_ID.trim() : '';

const GTM_HEAD = GTM_ID
  ? `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');</script>
<!-- End Google Tag Manager -->`
  : '';
const GTM_BODY = GTM_ID
  ? `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`
  : '';

// Asset version: a hash of app.js + style.css, appended as ?v= to their URLs
// so browsers and CDNs fetch the new files right after a deploy instead of
// serving a cached copy of the previous release.
const ASSET_VERSION = crypto
  .createHash('sha256')
  .update(fs.readFileSync(path.join(__dirname, 'public', 'app.js')))
  .update(fs.readFileSync(path.join(__dirname, 'public', 'style.css')))
  .digest('hex')
  .slice(0, 10);

// GET / — serve index.html with GTM, SEO tags (if BASE_URL is set) and
// versioned asset URLs injected. Registered before express.static so / gets
// the injected page.
app.get('/', (req, res) => {
  let html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
  if (GTM_ID) html = html.replace('<head>', `<head>\n${GTM_HEAD}`).replace('<body>', `<body>\n${GTM_BODY}`);
  html = html
    .replace('<!--SEO-INJECT-->', seoTags(req))
    .replace('href="/style.css"', `href="/style.css?v=${ASSET_VERSION}"`)
    .replace('src="/app.js"', `src="/app.js?v=${ASSET_VERSION}"`);
  res.type('html').send(html);
});

// GET /robots.txt — public pages open to search and AI crawlers; /api/ closed.
app.get('/robots.txt', (req, res) => {
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    'User-agent: GPTBot',
    'User-agent: ClaudeBot',
    'User-agent: PerplexityBot',
    'User-agent: Google-Extended',
    'User-agent: CCBot',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${siteBase(req)}/sitemap.xml`,
    '',
  ];
  res.type('text/plain').send(lines.join('\n'));
});

// GET /sitemap.xml — one URL plus its five language variants.
app.get('/sitemap.xml', (req, res) => {
  const base = siteBase(req);
  const today = new Date().toISOString().slice(0, 10);
  const alternates = SEO_LANGS.map(
    (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${escXml(`${base}/?lang=${l}`)}" />`
  ).join('\n');
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    '  <url>\n' +
    `    <loc>${escXml(`${base}/`)}</loc>\n` +
    `    <lastmod>${today}</lastmod>\n` +
    `${alternates}\n` +
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escXml(`${base}/?lang=ko`)}" />\n` +
    '  </url>\n' +
    '</urlset>\n';
  res.type('application/xml').send(xml);
});

// GET /llms.txt — plain-text summary for AI crawlers (llms.txt convention).
app.get('/llms.txt', (req, res) => {
  const base = siteBase(req);
  const txt = `# Muse Code Relay

> Community pool for Muse invite codes. Not an official Muse product.
> Draw a random code, redeem it within 48 hours of joining at muse.ai/join,
> and both you and the code owner get 1 billion Muse tokens.

## How it works

- Draw a random code: the server picks one random open 6-character alphanumeric code from the shared pool (never the one you already hold).
- Redeem it: join at https://muse.ai/join, then in Muse go to Settings -> Redeem invite code, within 48 hours of joining.
- Reward: 1 billion Muse tokens for you and for the code owner.
- Confirm: after redeeming, press "I redeemed this code" - the code's remaining uses drop by 1. At 0 uses it leaves the pool.
- Report exhausted codes: the 1st report deprioritises the code (warning badge, drawn last); the 2nd report removes it from the pool. Then draw a new code immediately.
- Leave your code: add your own 6-character code with its remaining uses (default 30, max 30). Codes in the pool are public. Re-adding an existing code refreshes it.
- Pool list: seed-stable random order, 10 at a time ("Load more +10"), with search and sort (random / most uses left / newest).
- Stats: open codes, remaining uses, codes shared, confirmed joins - all live.

## FAQ

- What is the reward? If you redeem a code within 48 hours of joining, you and the code owner both get 1 billion Muse tokens.
- Where do I enter the code? Join at muse.ai/join, then enter it in Muse Settings -> Redeem invite code.
- How long is a code? A 6-character alphanumeric code. It is not case-sensitive.
- What if a code does not work? Report it as exhausted and draw a new one. One report deprioritises it; two remove it from the pool.
- What happens when I leave my code? It becomes public in the pool. Each confirmed redemption decreases its remaining uses by 1. At 0 it leaves the pool.

## Links

- Service: ${base}/
- Join Muse: https://muse.ai/join

## Languages

Korean, English, Spanish, Chinese, Japanese - auto-detected from the browser, overridable with ?lang= (ko, en, es, zh, ja).
`;
  res.type('text/plain').send(txt);
});

app.use(express.static(path.join(__dirname, 'public')));

// ---- store -------------------------------------------------------------
function emptyDb() {
  return { codes: [], stats: { sharedCodes: 0, confirmedJoins: 0 } };
}

function loadDb() {
  try {
    if (!fs.existsSync(DATA_FILE)) return emptyDb();
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const db = JSON.parse(raw);
    if (!Array.isArray(db.codes)) db.codes = [];
    if (!db.stats) db.stats = { sharedCodes: 0, confirmedJoins: 0 };
    return db;
  } catch (e) {
    console.error('Failed to load db, starting empty:', e.message);
    return emptyDb();
  }
}

function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE); // atomic on POSIX
}

function openCodes(db) {
  return db.codes.filter((c) => !c.exhausted && c.usesLeft > 0);
}

// Deterministic pseudo-random order, stable for a given seed.
// hash(seed + id) -> sort key. Client keeps one seed per session so the
// "Load more" pagination never repeats or skips a code.
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function publicCode(c) {
  return {
    id: c.id,
    code: c.code,
    usesLeft: c.usesLeft,
    reports: c.reports || 0,
    deprioritised: (c.reports || 0) >= 1,
    createdAt: c.createdAt,
  };
}

function parsePagination(req) {
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  return { offset, limit };
}

// ---- API ---------------------------------------------------------------
// GET /api/stats — open codes, remaining uses, shared codes, confirmed joins
app.get('/api/stats', (req, res) => {
  const db = loadDb();
  const open = openCodes(db);
  res.json({
    openCodes: open.length,
    remainingUses: open.reduce((s, c) => s + c.usesLeft, 0),
    sharedCodes: db.stats.sharedCodes,
    confirmedJoins: db.stats.confirmedJoins,
  });
});

// GET /api/pool?offset=&limit=&q=&sort=random|uses|newest&seed=
app.get('/api/pool', (req, res) => {
  const db = loadDb();
  const { offset, limit } = parsePagination(req);
  const q = (req.query.q || '').trim().toUpperCase();
  const sort = req.query.sort || 'random';
  const seed = req.query.seed || 'default';

  let list = openCodes(db);
  if (q) list = list.filter((c) => c.code.includes(q));

  if (sort === 'uses') {
    list = [...list].sort((a, b) => b.usesLeft - a.usesLeft || b.createdAt - a.createdAt);
  } else if (sort === 'newest') {
    list = [...list].sort((a, b) => b.createdAt - a.createdAt);
  } else {
    // random, seed-stable; deprioritised (1 report) codes sink to the end
    list = [...list].sort((a, b) => {
      const da = a.reports >= 1 ? 1 : 0;
      const dbp = b.reports >= 1 ? 1 : 0;
      if (da !== dbp) return da - dbp;
      return hashStr(seed + a.id) - hashStr(seed + b.id);
    });
  }

  const total = list.length;
  const page = list.slice(offset, offset + limit).map(publicCode);
  res.json({ total, offset, limit, codes: page, hasMore: offset + page.length < total });
});

// POST /api/codes { code, usesLeft } — add a code (default 30 uses)
app.post('/api/codes', (req, res) => {
  const rawCode = String(req.body.code || '').trim().toUpperCase();
  let usesLeft = parseInt(req.body.usesLeft, 10);
  if (!/^[A-Z0-9]{6}$/.test(rawCode)) {
    return res.status(400).json({ error: 'Code must be exactly 6 alphanumeric characters.' });
  }
  if (!Number.isFinite(usesLeft) || usesLeft < 1) usesLeft = 30;
  usesLeft = Math.min(usesLeft, 30);

  const db = loadDb();
  const existing = db.codes.find((c) => c.code === rawCode);
  if (existing) {
    // Re-adding a code refreshes it: restores uses, clears exhaustion/reports.
    existing.usesLeft = usesLeft;
    existing.exhausted = false;
    existing.reports = 0;
    saveDb(db);
    return res.json({ code: publicCode(existing), restored: true });
  }
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    code: rawCode,
    usesLeft,
    reports: 0,
    exhausted: false,
    createdAt: Date.now(),
  };
  db.codes.push(entry);
  db.stats.sharedCodes += 1;
  saveDb(db);
  res.status(201).json({ code: publicCode(entry), restored: false });
});

// POST /api/draw { excludeId? } — one random open code
app.post('/api/draw', (req, res) => {
  const db = loadDb();
  let pool = openCodes(db);
  const excludeId = req.body && req.body.excludeId;
  if (excludeId) pool = pool.filter((c) => c.id !== excludeId);
  // Prefer codes with no reports; only fall back to reported ones if needed.
  const clean = pool.filter((c) => (c.reports || 0) === 0);
  const pickFrom = clean.length ? clean : pool;
  if (!pickFrom.length) return res.json({ code: null });
  const picked = pickFrom[Math.floor(Math.random() * pickFrom.length)];
  res.json({ code: publicCode(picked) });
});

// POST /api/confirm-used { id } — the drawn code was actually redeemed:
// decrement remaining uses; at 0 it leaves the pool.
app.post('/api/confirm-used', (req, res) => {
  const db = loadDb();
  const entry = db.codes.find((c) => c.id === req.body.id);
  if (!entry || entry.exhausted) return res.status(404).json({ error: 'Code not found.' });
  if (entry.usesLeft <= 0) return res.status(410).json({ error: 'Code already exhausted.' });
  entry.usesLeft -= 1;
  db.stats.confirmedJoins += 1;
  if (entry.usesLeft <= 0) entry.exhausted = true;
  saveDb(db);
  res.json({ code: publicCode(entry), exhausted: entry.exhausted });
});

// POST /api/report-exhausted { id } — cumulative:
// 1st report: deprioritised + warning badge. 2nd report: removed from pool.
app.post('/api/report-exhausted', (req, res) => {
  const db = loadDb();
  const entry = db.codes.find((c) => c.id === req.body.id);
  if (!entry || entry.exhausted) return res.status(404).json({ error: 'Code not found.' });
  entry.reports = (entry.reports || 0) + 1;
  if (entry.reports >= 2) entry.exhausted = true;
  saveDb(db);
  res.json({ code: publicCode(entry), exhausted: entry.exhausted, reports: entry.reports });
});

// GET /api/codes/:code — check whether a code is still open (my-code status)
app.get('/api/codes/:code', (req, res) => {
  const db = loadDb();
  const entry = db.codes.find((c) => c.code === req.params.code.toUpperCase());
  if (!entry) return res.json({ found: false });
  res.json({ found: true, code: publicCode(entry), exhausted: !!entry.exhausted });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Muse Code Relay listening on port ${PORT}`);
  console.log(`Store: ${DATA_FILE}`);
});
