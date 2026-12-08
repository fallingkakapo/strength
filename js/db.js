/* IndexedDB wrapper. Two stores:
   sessions: {id, date 'YYYY-MM-DD', type 'A'|'B'|'T'|'Q'|'C', phase, status 'active'|'done',
              startedAt, finishedAt (ms), note, notes (nudges shown on Today),
              blocks: [{id, kind, title, rest, restSec, note,
                        items: [{ex, lo, hi, note, variant, load (kg|null), rir '0-1'|'2-3'|'4+'|null, xnote,
                                 sets: [{v, done}]}]}]}
              The blocks are a snapshot of the template at the time, so old sessions
              still read correctly if the programme changes.
   meta:     {key, value} — settings and flags (phaseOverride, sound, autoRest, heavyWeeks[]) */

const DB_NAME = 'strength';
const DB_VERSION = 1;
let _db = null;

function openDB() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('sessions')) {
        const s = db.createObjectStore('sessions', { keyPath: 'id' });
        s.createIndex('date', 'date');
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => { _db = req.result; resolve(_db); };
    req.onerror = () => reject(req.error);
  });
}

function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(store, obj) {
  const db = await openDB();
  return reqToPromise(db.transaction(store, 'readwrite').objectStore(store).put(obj));
}

async function dbDelete(store, key) {
  const db = await openDB();
  return reqToPromise(db.transaction(store, 'readwrite').objectStore(store).delete(key));
}

async function dbGet(store, key) {
  const db = await openDB();
  return reqToPromise(db.transaction(store, 'readonly').objectStore(store).get(key));
}

async function dbGetAll(store) {
  const db = await openDB();
  return reqToPromise(db.transaction(store, 'readonly').objectStore(store).getAll());
}

/* All sessions, newest first */
async function allSessions() {
  const list = await dbGetAll('sessions');
  list.sort((a, b) => b.date.localeCompare(a.date) || (b.startedAt || 0) - (a.startedAt || 0));
  return list;
}

async function getMeta(key, fallback) {
  const rec = await dbGet('meta', key);
  return rec ? rec.value : fallback;
}

async function setMeta(key, value) {
  return dbPut('meta', { key, value });
}

async function dbClearAll() {
  const db = await openDB();
  await reqToPromise(db.transaction('sessions', 'readwrite').objectStore('sessions').clear());
  await reqToPromise(db.transaction('meta', 'readwrite').objectStore('meta').clear());
}

async function exportData() {
  const [sessions, meta] = await Promise.all([dbGetAll('sessions'), dbGetAll('meta')]);
  return { app: 'strength', version: 1, exportedAt: new Date().toISOString(), sessions, meta };
}

/* Merge-import: upserts by session id / meta key, never deletes existing records */
async function importData(data) {
  if (!data || data.app !== 'strength' || !Array.isArray(data.sessions)) {
    throw new Error('Not a valid Strength backup file');
  }
  for (const s of data.sessions) if (s.id && s.date) await dbPut('sessions', s);
  for (const m of (data.meta || [])) if (m.key) await dbPut('meta', m);
  return { sessions: data.sessions.length };
}
