/* Shared helpers: dates, phases, building a session from its template,
   last-time lookups and the double-progression hint */

let settings = { phaseOverride: 'auto', sound: true, autoRest: true };
let heavyWeeks = [];   // Monday dates of weeks when legs felt heavy on a key run

/* ---------- small helpers ---------- */

function $(s, root) { return (root || document).querySelector(s); }
function pad(n) { return String(n).padStart(2, '0'); }

function ymd(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function todayStr() { return ymd(new Date()); }

function dateFromStr(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function fmtDate(s, withYear) {
  const opts = { weekday: 'short', day: 'numeric', month: 'short' };
  if (withYear) opts.year = 'numeric';
  return dateFromStr(s).toLocaleDateString('en-GB', opts);
}

function fmtLongDate(s) {
  return dateFromStr(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

function addDays(s, n) {
  const d = dateFromStr(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
}

function daysBetween(a, b) {
  return Math.round((dateFromStr(b) - dateFromStr(a)) / 86400000);
}

/* Weeks run Monday to Sunday */
function mondayOf(s) {
  const d = dateFromStr(s);
  return addDays(s, -((d.getDay() + 6) % 7));
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtNum(v) {
  return v % 1 ? (Math.round(v * 10) / 10).toFixed(1) : String(v);
}

function newId() {
  return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

let toastTimer = null;
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- phases ---------- */

/* The phase a date falls in by the calendar; before the plan starts counts as base */
function phaseByDate(date) {
  if (date < PHASES[0].from) return PHASES[0];
  return PHASES.find(p => date >= p.from && date <= p.to) || PHASES[PHASES.length - 1];
}

/* What today's sessions follow: the calendar phase unless overridden in Settings */
function currentPhase(date) {
  if (settings.phaseOverride && settings.phaseOverride !== 'auto') {
    const p = PHASES.find(x => x.id === settings.phaseOverride);
    if (p) return p;
  }
  return phaseByDate(date);
}

function phaseWeek(phase, date) {
  return Math.max(1, Math.floor(daysBetween(mondayOf(phase.from), mondayOf(date)) / 7) + 1);
}

function phaseWeeks(phase) {
  return Math.floor(daysBetween(mondayOf(phase.from), mondayOf(phase.to)) / 7) + 1;
}

function sessionTypes(phase) {
  return [...Object.keys(phase.sessions), 'Q', 'C'];
}

function typeLabel(type) {
  return { A: 'Session A', B: 'Session B', T: 'Taper', Q: '15 min', C: 'Core' }[type] || type;
}

/* ---------- exercises ---------- */

function exOf(item) { return EXERCISES[item.ex]; }

/* 'kg' | 'opt' | null for this item: some exercises only take a load in one variant */
function loadKind(item) {
  const ex = exOf(item);
  if (ex.loadVariants) return ex.loadVariants.includes(item.variant) ? 'kg' : null;
  return ex.load;
}

function repsFor(item) {
  const ex = exOf(item);
  return (ex.variantReps && ex.variantReps[item.variant]) || [item.lo, item.hi];
}

function isSided(item) {
  const ex = exOf(item);
  return ex.sidedVariants ? ex.sidedVariants.includes(item.variant) : !!ex.sided;
}

function unitShort(ex) { return ex.unit === 'sec' ? 's' : ex.unit === 'm' ? 'm' : ''; }

function rangeText(item) {
  const [lo, hi] = repsFor(item);
  return (lo === hi ? lo : `${lo}–${hi}`) + unitShort(exOf(item));
}

function sideText(item) {
  if (!isSided(item)) return '';
  return item.ex === 'bandwalk' ? ' each way' : ' each side';
}

function targetText(item) {
  return `${item.sets.length} × ${rangeText(item)}${sideText(item)}`;
}

function stepFor(ex) { return ex.unit === 'reps' ? 1 : 5; }

/* "12 kg · 10 · 10 · 9" — done sets only */
function itemSummary(item) {
  const ex = exOf(item);
  const done = item.sets.filter(s => s.done);
  if (!done.length) return 'skipped';
  const u = unitShort(ex);
  const load = item.load ? `${fmtNum(item.load)} kg · ` : '';
  return load + done.map(s => s.v + u).join(' · ') + (isSided(item) ? (item.ex === 'bandwalk' ? ' each way' : ' each') : '');
}

function doneSetCount(rec) {
  let n = 0;
  for (const b of rec.blocks) for (const i of b.items) n += i.sets.filter(s => s.done).length;
  return n;
}

/* Finished with at least one set done */
function isFinished(s) {
  return s.status === 'done' && doneSetCount(s) > 0;
}

/* What counts towards the weekly target: a finished session, but not the optional core top-up */
function countsAsSession(s) {
  return isFinished(s) && s.type !== 'C';
}

function durationMin(rec) {
  if (!rec.startedAt || !rec.finishedAt) return null;
  const m = Math.round((rec.finishedAt - rec.startedAt) / 60000);
  return m > 0 && m < 240 ? m : null;
}

/* ---------- building a session ---------- */

/* Template for a phase + session type on a date, with the routine's automatic
   adjustments applied. Returns { blocks, notes } */
function templateFor(phase, type, date) {
  const src = type === 'Q' ? QUICK : type === 'C' ? phase.core : phase.sessions[type];
  let blocks = JSON.parse(JSON.stringify(src));
  const notes = [];
  if (type === 'C') return { blocks, notes };
  const week = phaseWeek(phase, date);

  // first two weeks of base (and before it starts): 2 sets of everything. Explained in the Guide, not on Today
  if (phase.id === 'base' && (week <= 2 || date < phase.from)) {
    blocks.forEach(b => b.items.forEach(i => { i.sets = Math.min(i.sets, 2); }));
  }

  if (heavyWeeks.includes(addDays(mondayOf(date), -7))) {
    blocks.forEach(b => b.items.forEach(i => {
      const g = EXERCISES[i.ex].group;
      if (g === 'lower' || g === 'calf') i.sets = Math.max(1, i.sets - 1);
    }));
    notes.push('Legs were heavy last week, so lower-body exercises have one set fewer.');
  }

  if (phase.id === 'taper5k' && type === 'T') {
    if (date >= addDays(RACE_5K, -3) && date <= RACE_5K) {
      blocks = blocks.filter(b => b.kind !== 'plyo');
      blocks.forEach(b => { b.items = b.items.filter(i => i.ex !== 'rfess'); });
      blocks = blocks.filter(b => b.items.length);
      notes.push('Last 4 days before the race: no plyometrics or heavy lifts, so they\'re left out.');
    } else {
      notes.push('Half the usual sets. No plyometrics or heavy lifts in the last 4 days before the race.');
    }
  }
  if (phase.id === 'taperUltra' && type === 'T') notes.push('One light session a week. Keep every set easy.');
  if (phase.id === 'post' && week <= 2 && type !== 'Q') notes.push('Return to these sessions after 1 to 2 easy weeks following the race.');
  return { blocks, notes };
}

/* Most recent logged instance of an exercise before `rec` (a session or {id, date}) */
function lastInstance(exId, sessions, rec) {
  for (const s of sessions) {
    if (s.id === rec.id || s.date > rec.date) continue;
    if (s.status !== 'done' && s.date === rec.date) continue;
    for (const b of s.blocks) for (const item of b.items) {
      if (item.ex === exId && item.sets.some(x => x.done)) return { item, session: s };
    }
  }
  return null;
}

function buildSession(date, type, phase, sessions) {
  const { blocks, notes } = templateFor(phase, type, date);
  const rec = { id: newId(), date, type, phase: phase.id, status: 'active', startedAt: null, finishedAt: null, note: '', notes, blocks: [] };
  rec.blocks = blocks.map(b => ({
    id: b.id, kind: b.kind || null, title: b.title || null, rest: b.rest, restSec: b.restSec || 0, note: b.note || null,
    items: b.items.map(t => makeItem(t, sessions, rec)),
  }));
  return rec;
}

function makeItem(t, sessions, rec) {
  const ex = EXERCISES[t.ex];
  const last = lastInstance(t.ex, sessions, rec);
  const prev = last && last.item;
  const variant = t.variant || (prev && prev.variant) || ex.defaultVariant || (ex.variants ? ex.variants[0] : null);
  const item = { ex: t.ex, lo: t.lo, hi: t.hi, note: t.note || null, variant, load: null, rir: null, xnote: '', sets: [] };
  if (loadKind(item) && prev && prev.load && prev.variant === variant) item.load = prev.load;
  const [lo] = repsFor(item);
  const sameVariant = prev && prev.variant === variant;
  const prevVals = sameVariant ? prev.sets.filter(s => s.done).map(s => s.v) : [];
  for (let i = 0; i < t.sets; i++) {
    const v = prevVals.length ? prevVals[Math.min(i, prevVals.length - 1)] : lo;
    item.sets.push({ v, done: false });
  }
  return item;
}

/* ---------- double progression ---------- */

/* What to do next time, from the last logged instance. Returns
   { text, warn?, act?, val?, label? } or null */
function progressHint(item, last) {
  if (!last) return null;
  const ex = exOf(item);
  const prev = last.item;
  const [, hi] = repsFor(prev);
  const [lo] = repsFor(item);
  if (prev.rir === '0-1') {
    return { warn: true, text: 'Last time was close to failure. Keep the same load and leave 2 to 3 reps in reserve.' };
  }
  const allTop = prev.sets.length && prev.sets.every(s => s.done && s.v >= hi);
  if (!allTop || prev.variant !== item.variant) return null;
  if ((item.load || 0) !== (prev.load || 0)) return null; // already moved on
  if (loadKind(item) === 'kg' || (prev.load || 0) > 0) {
    const next = Math.round(((prev.load || 0) + (ex.step || 2)) * 10) / 10;
    return { text: `Top of the range on every set last time. Add load and drop back to ${lo}${unitShort(ex)}.`, act: 'apply-load', val: next, label: `${fmtNum(next)} kg` };
  }
  const ladder = LADDER[item.ex];
  const k = ladder ? ladder.indexOf(prev.variant) : -1;
  if (k >= 0 && k < ladder.length - 1) {
    return { text: 'Top of the range on every set last time. Time for one step harder.', act: 'apply-variant', val: ladder[k + 1], label: ladder[k + 1] };
  }
  return { text: `Top of the range on every set last time. Make it harder: ${ex.harder}` };
}
