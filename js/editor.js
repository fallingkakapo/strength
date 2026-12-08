/* The session editor, shared by Today and History.
   renderEditor(el, rec, ctx)  ctx = { mode: 'today'|'history', prior: sessions, onFinish, onDelete, onClose }
   Every change is saved straight away, so a session survives the app closing mid-workout. */

const RIR_OPTS = [['0-1', '0–1'], ['2-3', '2–3'], ['4+', '4+']];

let saveTimer = null;
function saveSoon(rec) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => dbPut('sessions', rec), 400);
}
function saveNow(rec) {
  clearTimeout(saveTimer);
  return dbPut('sessions', rec);
}

function chevron() {
  return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6l-6 6"/></svg>`;
}

function setCell(item, s, k, isNext) {
  const ex = exOf(item);
  const unit = ex.unit === 'sec' ? 'sec' : ex.unit === 'm' ? 'metres' : 'reps';
  return `
    <div class="set ${s.done ? 'done' : ''} ${isNext ? 'next' : ''}" data-s="${k}">
      <button type="button" class="adj" data-act="dec" aria-label="Less">−</button>
      <button type="button" class="val" data-act="toggle" aria-label="Set ${k + 1} ${s.done ? 'done' : 'not done'}">${s.v}<small>${s.done ? '✓ ' + unit : 'set ' + (k + 1)}</small></button>
      <button type="button" class="adj" data-act="inc" aria-label="More">+</button>
    </div>`;
}

/* exercise name with the how-to button kept on the same line as the last word */
function nameWithInfo(name) {
  const k = name.lastIndexOf(' ');
  const head = k < 0 ? '' : escapeHtml(name.slice(0, k + 1));
  return `${head}<span class="nw">${escapeHtml(name.slice(k + 1))}<button type="button" class="info-btn" data-act="info" aria-label="How to do it">i</button></span>`;
}

function itemHtml(rec, b, bi, item, ii, last, ui) {
  const ex = exOf(item);
  const code = b.kind === 'plyo' ? 'P' + (ii + 1) : b.items.length > 1 ? b.id + (ii + 1) : b.id;
  const li = last[item.ex];
  const hint = rec.status === 'done' ? null : progressHint(item, li);
  const nextIdx = item.sets.findIndex(s => !s.done);
  const key = `${bi}-${ii}`;
  const lk = loadKind(item);
  // optional added weight stays hidden until it's used (or "+ weight" is tapped)
  const showLoad = lk === 'kg' || (lk === 'opt' && (item.load || ui.load[key]));
  let lastLine = '';
  if (li) {
    lastLine = `Last time, ${fmtDate(li.session.date)}: ${itemSummary(li.item)}${li.item.variant && ex.variants && li.item.variant !== item.variant ? ` (${escapeHtml(li.item.variant)})` : ''}${li.item.rir ? ` · ${li.item.rir.replace('-', '–')} in reserve` : ''}`;
  } else if (lk === 'kg' && rec.status !== 'done') {
    lastLine = ex.unit === 'sec'
      ? `First time: pick a weight you could carry for well over ${repsFor(item)[1]}s without leaning.`
      : `First time: pick a load you could lift for ${repsFor(item)[0]} with 2 to 3 reps to spare.`;
  }
  let opts = '';
  if (ex.variants && ui.variants[key]) {
    opts = `<div class="variant-row">${ex.variants.map(v => `<button type="button" class="chip toggle ${v === item.variant ? 'on' : ''}" data-act="variant" data-val="${escapeHtml(v)}">${escapeHtml(v)}</button>`).join('')}</div>`;
  } else {
    const pills = [];
    if (ex.variants) pills.push(`<button type="button" class="opt-pill" data-act="variants" aria-label="Version: ${escapeHtml(item.variant)}. Tap to change">${escapeHtml(item.variant)}<span class="caret" aria-hidden="true">▾</span></button>`);
    if (lk === 'opt' && !showLoad) pills.push(`<button type="button" class="opt-pill ghost" data-act="show-load">+ weight</button>`);
    if (pills.length) opts = `<div class="ex-opts">${pills.join('')}</div>`;
  }
  // reps in reserve is asked once, after the last set; timed exercises get the hold timer instead
  const rirDue = ex.unit !== 'sec' && item.sets.length && nextIdx < 0;
  const holdDue = ex.unit === 'sec' && nextIdx >= 0;
  return `
    <div class="ex" data-b="${bi}" data-i="${ii}">
      <div class="ex-top">
        <span class="ex-code">${code}</span>
        <span class="ex-name" data-act="info">${nameWithInfo(ex.name.length > 24 && ex.short ? ex.short : ex.name)}</span>
        <span class="ex-target">${targetText(item)}</span>
        <button type="button" class="more-btn ${ui.more[key] ? 'on' : ''}" data-act="more" aria-expanded="${!!ui.more[key]}" aria-label="More: note, add or remove a set">⋯</button>
      </div>
      <div class="ex-body">
        ${opts}
        ${item.note ? `<div class="ex-tags">${escapeHtml(item.note)}</div>` : ''}
        ${lastLine ? `<div class="ex-tags">${lastLine}</div>` : ''}
        ${hint ? `<div class="hint ${hint.warn ? 'warn' : ''}"><span>${escapeHtml(hint.text)}</span>${hint.act ? `<button type="button" class="chip" data-act="${hint.act}" data-val="${escapeHtml(String(hint.val))}">${escapeHtml(hint.label)}</button>` : ''}</div>` : ''}
        ${showLoad ? `<div class="load-row">
          <span class="lbl">${lk === 'opt' ? 'Added' : 'Load'}</span>
          <button type="button" class="stepper-btn" data-act="load-dec" aria-label="Less load">−</button>
          <input type="text" inputmode="decimal" class="load-input" data-field="load" value="${item.load ? fmtNum(item.load) : ''}" placeholder="${lk === 'opt' ? 'BW' : '–'}" aria-label="Load in kg">
          <button type="button" class="stepper-btn" data-act="load-inc" aria-label="More load">+</button>
          <span class="unit">kg</span>
        </div>` : ''}
        <div class="sets">${item.sets.map((s, k) => setCell(item, s, k, k === nextIdx && rec.status !== 'done')).join('')}</div>
        ${rirDue || holdDue ? `<div class="ex-foot">
          ${rirDue ? `<span class="lbl">Reps in reserve</span>
          ${RIR_OPTS.map(([v, l]) => `<button type="button" class="chip toggle ${item.rir === v ? 'on' : ''}" data-act="rir" data-val="${v}">${l}</button>`).join('')}` : ''}
          ${holdDue ? `<button type="button" class="link-btn accent" data-act="hold">▶ ${ex.holdBtn || 'Hold'}</button>` : ''}
        </div>` : ''}
        ${ui.more[key] ? `<div class="ex-more">
          <button type="button" class="link-btn" data-act="xnote">Add a note</button>
          <span class="spacer"></span>
          <button type="button" class="link-btn" data-act="delset">− set</button>
          <button type="button" class="link-btn" data-act="addset">+ set</button>
        </div>` : ''}
        ${item.xnote || ui.notes[key] ? `<input type="text" class="ex-note" data-field="xnote" value="${escapeHtml(item.xnote || '')}" placeholder="Note for this exercise">` : ''}
      </div>
    </div>`;
}

/* A finished block folds to one line per exercise once you've moved on to another block */
function collapsedHtml(b, bi) {
  return `
    <div class="card block collapsed" data-b="${bi}" data-act="expand" role="button" tabindex="0" aria-label="Block ${b.id} done. Tap to open">
      <span class="block-letter">✓</span>
      <div class="cb-rows">${b.items.map(i => {
        const ex = exOf(i);
        return `<div class="cb-row"><span class="cb-name">${escapeHtml(ex.short || ex.name)}</span><span class="cb-val">${escapeHtml(itemSummary(i))}</span></div>`;
      }).join('')}</div>
      ${chevron()}
    </div>`;
}

function blockHtml(rec, b, bi, last, ui) {
  const complete = b.items.every(i => i.sets.every(s => s.done));
  if (complete && ui.active !== bi) return collapsedHtml(b, bi);
  return `
    <div class="card block ${complete ? 'complete' : ''}" data-b="${bi}">
      <div class="block-head">
        <span class="block-letter">${complete ? '✓' : b.id}</span>
        <span class="block-title">${b.title ? escapeHtml(b.title) : ''}</span>
        ${b.restSec ? `<button type="button" class="rest-btn" data-act="rest" data-b="${bi}">Rest ${escapeHtml(b.rest)}</button>` : b.rest ? `<span class="block-title" style="flex:0;white-space:nowrap">${escapeHtml(b.rest)}</span>` : ''}
      </div>
      ${b.note ? `<div class="block-note">${escapeHtml(b.note)}</div>` : ''}
      ${b.items.map((item, ii) => itemHtml(rec, b, bi, item, ii, last, ui)).join('')}
    </div>`;
}

// notes the app no longer shows (the first-two-weeks rule is still applied, and explained in the Guide)
const HIDDEN_NOTES = /^(First two weeks|The base phase starts)/;

function renderEditor(el, rec, ctx) {
  const ui = el._ui || (el._ui = { active: null, notes: {}, more: {}, variants: {}, load: {} });
  const last = {};
  for (const b of rec.blocks) for (const item of b.items) {
    if (!(item.ex in last)) last[item.ex] = lastInstance(item.ex, ctx.prior, rec);
  }
  const isToday = ctx.mode === 'today';
  const done = rec.status === 'done';
  const actions = done
    ? (isToday
      ? `<button class="btn primary full" data-act="close">Done editing</button>`
      : `<div class="finish-row"><button class="btn danger" data-act="delete">Delete</button><button class="btn" data-act="close">Close</button></div>`)
    : `<div class="finish-row"><button class="btn" data-act="discard">Discard</button><button class="btn primary" data-act="finish">Finish session</button></div>`;

  el.innerHTML = `
    ${isToday && !done ? (rec.notes || []).filter(n => !HIDDEN_NOTES.test(n)).map(n => `<div class="nudge">${escapeHtml(n)}</div>`).join('') : ''}
    ${rec.blocks.map((b, bi) => blockHtml(rec, b, bi, last, ui)).join('')}
    <div class="card">
      <h2>Notes</h2>
      <textarea data-field="note" rows="2" placeholder="How did it feel? Any niggles?">${escapeHtml(rec.note || '')}</textarea>
      ${actions}
    </div>`;

  const rerender = () => renderEditor(el, rec, ctx);
  /* re-render without the page jumping: keep the block you touched where it was on screen,
     even when a finished block above it folds away */
  const rerenderKeeping = (bi) => {
    const before = el.querySelector(`.block[data-b="${bi}"]`);
    const top = before ? before.getBoundingClientRect().top : null;
    rerender();
    const after = el.querySelector(`.block[data-b="${bi}"]`);
    if (top != null && after) window.scrollBy(0, after.getBoundingClientRect().top - top);
  };

  el.onclick = async (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || !el.contains(t)) return;
    const act = t.dataset.act;
    const exEl = t.closest('.ex');
    const bi = exEl ? Number(exEl.dataset.b) : Number(t.dataset.b);
    const b = rec.blocks[bi];
    const item = exEl ? b.items[Number(exEl.dataset.i)] : null;
    const setEl = t.closest('.set');
    const s = setEl ? item.sets[Number(setEl.dataset.s)] : null;
    const ex = item ? exOf(item) : null;
    const key = exEl ? `${bi}-${exEl.dataset.i}` : null;
    if (!Number.isNaN(bi) && b) ui.active = bi;

    switch (act) {
      case 'toggle': {
        ensureAudio();
        const before = blockRounds(b);
        s.done = !s.done;
        if (s.done) {
          if (!rec.startedAt) rec.startedAt = Date.now();
          if (isToday) lockWake();
          if (settings.autoRest && blockRounds(b) > before) maybeAutoRest(rec, bi);
        }
        break;
      }
      case 'dec': s.v = Math.max(0, s.v - stepFor(ex)); break;
      case 'inc': s.v = s.v + stepFor(ex); break;
      case 'expand': rerenderKeeping(bi); return;
      case 'more': ui.more[key] = !ui.more[key]; rerenderKeeping(bi); return;
      case 'variants': ui.variants[key] = true; rerenderKeeping(bi); return;
      case 'show-load': ui.load[key] = true; rerenderKeeping(bi); return;
      case 'variant':
      case 'apply-variant': {
        ui.variants[key] = false;
        const oldLo = repsFor(item)[0];
        item.variant = t.dataset.val;
        if (!loadKind(item)) item.load = null;
        const lo = repsFor(item)[0];
        if (act === 'apply-variant' || lo !== oldLo) item.sets.forEach(x => { if (!x.done) x.v = lo; });
        break;
      }
      case 'apply-load':
        item.load = Number(t.dataset.val);
        item.sets.forEach(x => { if (!x.done) x.v = repsFor(item)[0]; });
        break;
      case 'load-dec': item.load = Math.max(0, Math.round(((item.load || 0) - (ex.step || 2)) * 10) / 10) || null; break;
      case 'load-inc': item.load = Math.round(((item.load || 0) + (ex.step || 2)) * 10) / 10; break;
      case 'rir': item.rir = item.rir === t.dataset.val ? null : t.dataset.val; break;
      case 'addset': item.sets.push({ v: item.sets.length ? item.sets[item.sets.length - 1].v : repsFor(item)[0], done: false }); break;
      case 'delset': if (item.sets.length > 1) item.sets.pop(); break;
      case 'xnote': ui.notes[key] = true; ui.more[key] = false; rerenderKeeping(bi); { const inp = $(`.ex[data-b="${bi}"][data-i="${exEl.dataset.i}"] .ex-note`, el); if (inp) inp.focus(); } return;
      case 'hold': startHold(rec, bi, item, el, ctx); return;
      case 'rest': ensureAudio(); startRest(rec, bi); return;
      case 'info': openExerciseSheet(item.ex); return;
      case 'finish':
        if (!doneSetCount(rec)) { toast('Tick off at least one set first'); return; }
        rec.status = 'done';
        rec.finishedAt = Date.now();
        await saveNow(rec);
        stopTimer();
        unlockWake();
        toast('Session saved');
        if (ctx.onFinish) ctx.onFinish(rec);
        return;
      case 'discard':
        if (doneSetCount(rec) && !confirm('Discard this session and everything logged in it?')) return;
        await dbDelete('sessions', rec.id);
        stopTimer();
        unlockWake();
        if (ctx.onDelete) ctx.onDelete(rec);
        return;
      case 'delete':
        if (!confirm(`Delete ${typeLabel(rec.type)} on ${fmtDate(rec.date)}? This can't be undone.`)) return;
        await dbDelete('sessions', rec.id);
        toast('Session deleted');
        if (ctx.onDelete) ctx.onDelete(rec);
        return;
      case 'close':
        await saveNow(rec);
        if (ctx.onClose) ctx.onClose(rec);
        return;
      default: return;
    }
    await saveNow(rec);
    if (!Number.isNaN(bi) && b) rerenderKeeping(bi); else rerender();
  };

  el.onkeydown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.block.collapsed')) { e.preventDefault(); e.target.click(); }
  };

  el.oninput = (e) => {
    const f = e.target.dataset.field;
    if (!f) return;
    if (f === 'note') rec.note = e.target.value;
    else {
      const exEl = e.target.closest('.ex');
      const item = rec.blocks[Number(exEl.dataset.b)].items[Number(exEl.dataset.i)];
      if (f === 'xnote') item.xnote = e.target.value;
      if (f === 'load') {
        const v = parseFloat(e.target.value.replace(',', '.'));
        item.load = isNaN(v) || v <= 0 ? null : v;
      }
    }
    saveSoon(rec);
  };
  /* re-render after editing the load so the progression hint catches up */
  el.onchange = (e) => { if (e.target.dataset.field === 'load') rerender(); };
}

/* Completed rounds in a block: the fewest done sets across its exercises */
function blockRounds(b) {
  return Math.min(...b.items.map(i => i.sets.filter(s => s.done).length));
}

/* What comes after this rest, for the timer label */
function nextUp(rec, bi) {
  const b = rec.blocks[bi];
  for (const item of b.items) {
    const k = item.sets.findIndex(s => !s.done);
    if (k >= 0) return `${exOf(item).short || exOf(item).name}, set ${k + 1}`;
  }
  for (let j = bi + 1; j < rec.blocks.length; j++) {
    const first = rec.blocks[j].items.find(i => i.sets.some(s => !s.done));
    if (first) return exOf(first).short || exOf(first).name;
  }
  return null;
}

function startRest(rec, bi) {
  const b = rec.blocks[bi];
  const next = nextUp(rec, bi);
  startTimer([{ label: next ? `Rest · next ${next}` : 'Rest', secs: b.restSec || 60, doneLabel: next ? `Go · ${next}` : 'Rest over' }]);
}

/* Supersets: rest once both exercises in the pair have done the same number of sets
   (a single exercise rests after each set). No auto-rest for the plyo series, or
   after the last set of the session */
function maybeAutoRest(rec, bi) {
  const b = rec.blocks[bi];
  if (!b.restSec || b.kind === 'plyo') return;
  if (!nextUp(rec, bi)) return;
  startRest(rec, bi);
}

/* Timed holds and carries: 5 s to get set, the hold (both sides when sided), then the set ticks itself off */
function startHold(rec, bi, item, el, ctx) {
  const k = item.sets.findIndex(s => !s.done);
  if (k < 0) return;
  const secs = item.sets[k].v;
  const ex = exOf(item);
  const name = ex.short || ex.name;
  const doneLabel = ex.holdBtn ? 'Done' : 'Hold done';
  const phases = [{ label: `Get set · ${name}`, secs: 5 }];
  if (isSided(item)) {
    phases.push({ label: `${name} · first side`, secs }, { label: ex.switchText || 'Switch sides', secs: 5 }, { label: `${name} · second side`, secs, doneLabel });
  } else {
    phases.push({ label: name, secs, doneLabel });
  }
  if (!rec.startedAt) rec.startedAt = Date.now();
  startTimer(phases, async () => {
    const b = rec.blocks[bi];
    const before = blockRounds(b);
    item.sets[k].done = true;
    await saveNow(rec);
    if (el._ui) el._ui.active = bi;
    renderEditor(el, rec, ctx);
    if (settings.autoRest && blockRounds(b) > before) setTimeout(() => maybeAutoRest(rec, bi), 1500);
  });
}
