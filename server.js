// Muse Code Relay — standalone server.
// Node + Express, JSON-file store with atomic writes (tmp file + rename).
// No database server required. The store lives in ./data/db.json and is
// created empty on first start. It is gitignored: never commit real codes.
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

app.use(express.json({ limit: '64kb' }));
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
