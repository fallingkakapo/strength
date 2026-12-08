/* Strength — app shell, Today and History tabs, sheets and boot.
   Session editing is in editor.js, the timer in timer.js, charts in progress.js, the Guide tab in guide.js */

const APP_VERSION = 'v6'; // keep in step with VERSION in sw.js

let currentTab = 'today';
let todayType = null;     // session type picked on Today
let todayDraft = null;    // today's session before anything is logged (not saved yet)
let editingDone = false;  // Today: re-opened a finished session
let expandedId = null;    // History: open session
let progressWindow = 8;
let progressEx = null;

/* ---------- tabs ---------- */

const TAB_TITLES = { today: 'Today', running: 'Running', history: 'History', progress: 'Progress', guide: 'Guide' };

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.id !== 'tab-' + tab; });
  $('#topbar-title').textContent = TAB_TITLES[tab];
  window.scrollTo(0, 0);
  render();
}

async function render() {
  if (currentTab === 'today') await renderToday();
  else if (currentTab === 'history') await renderHistory();
  else if (currentTab === 'progress') await renderProgressTab();
  else if (currentTab === 'running') renderRunning($('#tab-running'));
  else renderGuide($('#tab-guide'));
}

/* ---------- Today ---------- */

function weekCard(sessions, date, phase) {
  const mon = mondayOf(date);
  const week = sessions.filter(s => mondayOf(s.date) === mon);
  const count = week.filter(countsAsSession).length;
  const heavyNow = heavyWeeks.includes(mon);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i);
    const logged = week.filter(s => s.date === d && doneSetCount(s) > 0);
    const ss = logged.filter(s => s.type !== 'C');   // a core top-up alone shows as a small "c"
    const fin = ss.filter(s => s.status === 'done');
    const label = ss.length ? (fin.length ? fin : ss).map(s => s.type === 'Q' ? '15' : s.type).join('') : logged.length ? 'c' : '';
    days.push(`<div class="week-day ${d === date ? 'today' : ''}">${dateFromStr(d).toLocaleDateString('en-GB', { weekday: 'narrow' })}
      <div class="wd-dot ${fin.length ? 'on' : ss.length ? 'active' : logged.length ? 'core' : ''}">${label}</div></div>`);
  }
  return `
    <div class="card">
      <div class="week-head"><h2 style="margin:0">This week</h2>
        <span class="week-count">${count}<small> / ${phase.target} sessions${count >= phase.target ? ' ✓' : ''}</small></span></div>
      <div class="week-dots">${days.join('')}</div>
      <button type="button" class="heavy-line ${heavyNow ? 'on' : ''}" id="heavy-toggle" aria-pressed="${heavyNow}">
        ${heavyNow ? '✓ Legs heavy this week: one set fewer on lower body next week. Tap to undo' : 'Legs heavy on a key run? Tap to drop a lower-body set next week'}
      </button>
    </div>`;
}

function pickType(types, todays, weekDone) {
  const active = todays.find(s => s.status !== 'done');
  if (active && types.includes(active.type)) return active.type;
  const fin = todays.find(s => s.status === 'done');
  if (fin && types.includes(fin.type)) return fin.type;
  return types.find(t => t !== 'Q' && t !== 'C' && !weekDone.includes(t)) || types[0];
}

async function renderToday() {
  const container = $('#tab-today');
  const date = todayStr();
  const phase = currentPhase(date);
  const sessions = await allSessions();
  const types = sessionTypes(phase);
  const todays = sessions.filter(s => s.date === date);
  const weekDone = sessions.filter(s => mondayOf(s.date) === mondayOf(date) && countsAsSession(s)).map(s => s.type);
  if (!todayType || !types.includes(todayType)) todayType = pickType(types, todays, weekDone);

  let rec = todays.find(s => s.type === todayType);
  if (!rec) {
    if (!todayDraft || todayDraft.type !== todayType || todayDraft.date !== date || todayDraft.phase !== phase.id) {
      todayDraft = buildSession(date, todayType, phase, sessions);
    }
    rec = todayDraft;
  }
  const meta = SESSION_META[todayType];
  const week = phaseWeek(phase, date);
  const phaseLabel = date < phase.from ? `${phase.name} · starts ${fmtDate(phase.from)}` : `${phase.name} · week ${week} of ${phaseWeeks(phase)}`;

  container.innerHTML = `
    <p class="date-heading">${fmtLongDate(date)} <span class="phase-pill">${escapeHtml(phaseLabel)}</span></p>
    ${weekCard(sessions, date, phase)}
    <div class="seg-row" id="type-seg">
      ${types.map(t => `<button class="seg ${t === todayType ? 'on' : ''}" data-type="${t}">${typeLabel(t)}${weekDone.includes(t) ? '<span class="tick">✓</span>' : ''}</button>`).join('')}
    </div>
    <div class="session-head">
      <h2>${meta.name}</h2>
      <p class="when">${meta.when} · ${todayType === 'Q' ? '15 min' : todayType === 'C' ? '5 min' : phase.length}</p>
    </div>
    <div id="session-body"></div>
  `;

  container.querySelectorAll('#type-seg .seg').forEach(b => b.addEventListener('click', () => {
    todayType = b.dataset.type;
    editingDone = false;
    renderToday();
  }));
  $('#heavy-toggle', container).addEventListener('click', async () => {
    const mon = mondayOf(date);
    heavyWeeks = heavyWeeks.includes(mon) ? heavyWeeks.filter(m => m !== mon) : [...heavyWeeks, mon];
    await setMeta('heavyWeeks', heavyWeeks);
    toast(heavyWeeks.includes(mon) ? 'Next week: one fewer lower-body set' : 'Cleared');
    renderToday();
  });

  const body = $('#session-body', container);
  if (rec.status === 'done' && !editingDone) {
    renderSummary(body, rec, () => { editingDone = true; renderToday(); });
    return;
  }
  renderEditor(body, rec, {
    mode: 'today',
    prior: sessions,
    onFinish: () => { todayDraft = null; editingDone = false; renderToday(); window.scrollTo(0, 0); },
    onDelete: () => { todayDraft = null; editingDone = false; renderToday(); },
    onClose: () => { editingDone = false; renderToday(); },
  });
}

function renderSummary(el, rec, onEdit) {
  const mins = durationMin(rec);
  el.innerHTML = `
    <div class="card">
      <h2>${typeLabel(rec.type)} <span class="sub">· done ✓${mins ? ` · ${mins} min` : ''} · ${doneSetCount(rec)} sets</span></h2>
      <div class="summary-list">
        ${rec.blocks.flatMap(b => b.items).map(i => {
          const ex = exOf(i);
          const summary = itemSummary(i);
          return `<div class="summary-row ${summary === 'skipped' ? 'skipped' : ''}">
            <span class="s-name">${escapeHtml(ex.short || ex.name)}${i.variant && ex.variants ? ` <small>${escapeHtml(i.variant)}</small>` : ''}</span>
            <span class="s-val">${summary}</span></div>`;
        }).join('')}
      </div>
      ${rec.note ? `<p class="empty-note" style="margin-top:8px">${escapeHtml(rec.note)}</p>` : ''}
      <button class="btn full" id="summary-edit">Edit</button>
    </div>`;
  $('#summary-edit', el).addEventListener('click', onEdit);
}

/* ---------- History ---------- */

async function renderHistory() {
  const container = $('#tab-history');
  const sessions = await allSessions();
  const addBtn = `<button class="btn full" id="add-past" style="margin:0 0 14px">Log a past session</button>`;
  if (!sessions.length) {
    container.innerHTML = addBtn + `<div class="card"><p class="empty-note">Nothing logged yet. Start a session on the Today tab and it will show up here.</p></div>`;
    $('#add-past').addEventListener('click', openAddPastSheet);
    return;
  }

  const thisMon = mondayOf(todayStr());
  const firstMon = mondayOf(sessions[sessions.length - 1].date);
  let html = addBtn;
  for (let mon = thisMon, guard = 0; mon >= firstMon && guard < 160; mon = addDays(mon, -7), guard++) {
    const inWeek = sessions.filter(s => mondayOf(s.date) === mon);
    const count = inWeek.filter(countsAsSession).length;
    const target = phaseByDate(mon).target;
    html += `<div class="week-row"><span>Week of ${fmtDate(mon)}</span><span class="${count >= target ? 'met' : ''}">${count} / ${target}${count >= target ? ' ✓' : ''}</span></div>`;
    if (!inWeek.length) { html += `<p class="empty-week">No sessions</p>`; continue; }
    html += `<div class="card" style="padding-top:2px;padding-bottom:2px">`;
    for (const s of inWeek) {
      const mins = durationMin(s);
      html += `
        <div class="day-row" data-id="${s.id}">
          <span class="day-date">${fmtDate(s.date)}</span>
          <span class="type-badge ${s.status !== 'done' ? 'active' : ''}">${s.type === 'Q' ? '15 min' : s.type === 'T' ? 'Taper' : s.type === 'C' ? 'Core' : s.type}</span>
          <span class="day-meta">${doneSetCount(s)} sets${mins ? ` · ${mins} min` : ''}</span>
          ${chevron()}
        </div>
        <div class="day-detail" data-detail="${s.id}" ${expandedId === s.id ? '' : 'hidden'}></div>`;
    }
    html += `</div>`;
  }
  container.innerHTML = html;
  $('#add-past').addEventListener('click', openAddPastSheet);

  container.querySelectorAll('.day-row').forEach(row => row.addEventListener('click', () => {
    expandedId = expandedId === row.dataset.id ? null : row.dataset.id;
    renderHistory();
  }));
  if (expandedId) {
    const rec = sessions.find(s => s.id === expandedId);
    const el = container.querySelector(`[data-detail="${expandedId}"]`);
    if (rec && el) {
      renderEditor(el, rec, {
        mode: 'history',
        prior: sessions,
        onFinish: () => renderHistory(),
        onDelete: () => { expandedId = null; renderHistory(); },
        onClose: () => { expandedId = null; renderHistory(); },
      });
    }
  }
}

function openAddPastSheet() {
  const yesterday = addDays(todayStr(), -1);
  const sheet = openSheet(`
    <h2>Log a past session</h2>
    <div class="sheet-row"><p class="field-label">Date</p><input type="date" id="past-date" value="${yesterday}" max="${todayStr()}"></div>
    <div class="sheet-row"><p class="field-label">Session</p><div class="chip-row" id="past-types" style="margin-top:0"></div></div>
    <div class="actions"><button class="btn" id="past-cancel">Cancel</button><button class="btn primary" id="past-go">Add</button></div>
  `);
  let type = null;
  const dateEl = $('#past-date', sheet);
  const drawTypes = () => {
    const types = sessionTypes(phaseByDate(dateEl.value || yesterday));
    if (!types.includes(type)) type = types[0];
    $('#past-types', sheet).innerHTML = types.map(t => `<button type="button" class="chip toggle ${t === type ? 'on' : ''}" data-t="${t}">${typeLabel(t)}</button>`).join('');
    sheet.querySelectorAll('#past-types .chip').forEach(c => c.addEventListener('click', () => { type = c.dataset.t; drawTypes(); }));
  };
  dateEl.addEventListener('change', drawTypes);
  drawTypes();
  $('#past-cancel', sheet).addEventListener('click', closeSheet);
  $('#past-go', sheet).addEventListener('click', async () => {
    const date = dateEl.value;
    if (!date || date > todayStr()) { toast('Pick a date up to today'); return; }
    const sessions = await allSessions();
    const rec = buildSession(date, type, phaseByDate(date), sessions);
    rec.status = 'done';
    rec.notes = [];
    await dbPut('sessions', rec);
    expandedId = rec.id;
    closeSheet();
    renderHistory();
  });
}

/* ---------- Progress ---------- */

async function renderProgressTab() {
  const sessions = await allSessions();
  renderProgress($('#tab-progress'), sessions, progressWindow, progressEx, (c) => {
    if (c.window) progressWindow = c.window;
    if (c.ex) progressEx = c.ex;
    renderProgressTab();
  });
}

/* ---------- sheets ---------- */

function openSheet(html) {
  const overlay = $('#sheet-overlay');
  const sheet = $('#sheet');
  sheet.innerHTML = html;
  sheet.scrollTop = 0;
  overlay.hidden = false;
  overlay.onclick = (e) => { if (e.target === overlay) closeSheet(); };
  return sheet;
}

function closeSheet() {
  $('#sheet-overlay').hidden = true;
}

async function openExerciseSheet(id) {
  const ex = EXERCISES[id];
  const sessions = await allSessions();
  const last = lastInstance(id, sessions, { id: null, date: todayStr() });
  const sheet = openSheet(`
    <div class="ex-sheet">
      <h2>${escapeHtml(ex.name)}</h2>
      <p class="tag">${GROUP_LABEL[ex.group]}${ex.sided ? ' · each side' : ''}</p>
      ${FIG.html(id)}
      <h3>Why</h3><p>${escapeHtml(ex.why)}</p>
      <h3>How</h3><ol>${ex.how.map(h => `<li>${escapeHtml(h)}</li>`).join('')}</ol>
      <h3>Common mistakes</h3><p>${escapeHtml(ex.mistakes)}</p>
      <h3>Easier</h3><p>${escapeHtml(ex.easier)}</p>
      <h3>Harder</h3><p>${escapeHtml(ex.harder)}</p>
      ${ex.without ? `<h3>Without a band</h3>${FIG.html(id, 'alt')}<p>${escapeHtml(ex.without)}</p>` : ''}
      ${ex.caution ? `<h3>Timing</h3><p>${escapeHtml(ex.caution)}</p>` : ''}
      ${last ? `<h3>Last logged</h3><p>${fmtDate(last.session.date)}: ${last.item.variant && ex.variants ? escapeHtml(last.item.variant) + ' · ' : ''}${itemSummary(last.item)}</p>` : ''}
      ${ex.extra ? `<p class="extra-note">Your routine names this exercise for the ${ex.extra} phase without a how-to, so these are standard coaching cues.</p>` : ''}
      <button class="btn full" id="ex-close">Close</button>
    </div>
  `);
  $('#ex-close', sheet).addEventListener('click', closeSheet);
}

function switchHtml(on) { return `<span class="switch ${on ? 'on' : ''}"></span>`; }

function openSettingsSheet() {
  const sheet = openSheet(`
    <h2>Settings</h2>
    <div class="settings-group">
      <label class="settings-item"><span>Phase</span>
        <select id="s-phase">
          <option value="auto">By date (${escapeHtml(phaseByDate(todayStr()).name)})</option>
          ${PHASES.map(p => `<option value="${p.id}" ${settings.phaseOverride === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
        </select></label>
    </div>
    <div class="settings-group">
      <button class="settings-item" id="s-autorest"><span>Start rest timer after each pair</span>${switchHtml(settings.autoRest)}</button>
      <button class="settings-item" id="s-sound"><span>Timer sounds</span>${switchHtml(settings.sound)}</button>
      <button class="settings-item" id="s-test"><span>Test sound</span><span class="val">▶</span></button>
    </div>
    <div class="settings-group">
      <button class="settings-item" id="s-export">Export backup <span>↓</span></button>
      <button class="settings-item" id="s-import">Import backup <span>↑</span></button>
      <button class="settings-item" id="s-clear" style="color:#E24B4A">Clear all data</button>
    </div>
    <input type="file" id="s-file" accept=".json,application/json" hidden>
    <p class="settings-note">Phases follow the dates in your routine: base from 7 Dec, 5k speed from 1 Mar, the 5k taper from 27 May, ultra from 7 Jun, the ultra taper from 12 Sep and after the race from 26 Sep. Pick a phase here if your plan shifts.</p>
    <p class="settings-note">All data stays on this device. Nothing is uploaded anywhere. Export a backup every week or two and keep it somewhere safe (Files, iCloud Drive). Importing a backup merges it with what's already here.</p>
    <p class="settings-note" style="text-align:center">Strength ${APP_VERSION}</p>
  `);
  $('#s-phase', sheet).value = settings.phaseOverride || 'auto';
  $('#s-phase', sheet).addEventListener('change', async (e) => {
    settings.phaseOverride = e.target.value;
    await setMeta('settings', settings);
    todayDraft = null;
    todayType = null;
    toast(`Phase: ${e.target.value === 'auto' ? 'by date' : currentPhase(todayStr()).name}`);
    render();
  });
  const toggle = (id, key) => $(id, sheet).addEventListener('click', async (e) => {
    settings[key] = !settings[key];
    await setMeta('settings', settings);
    e.currentTarget.querySelector('.switch').classList.toggle('on', settings[key]);
  });
  toggle('#s-autorest', 'autoRest');
  toggle('#s-sound', 'sound');
  $('#s-test', sheet).addEventListener('click', testSound);
  $('#s-export', sheet).addEventListener('click', async () => {
    const data = await exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `strength-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Backup exported');
  });
  const fileInput = $('#s-file', sheet);
  $('#s-import', sheet).addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      const res = await importData(JSON.parse(await file.text()));
      await loadSettings();
      closeSheet();
      toast(`Imported ${res.sessions} sessions`);
      render();
    } catch (err) {
      toast(err.message || 'Import failed');
    }
  });
  $('#s-clear', sheet).addEventListener('click', async () => {
    if (!confirm('Delete ALL sessions and settings? Export a backup first if you might want this data back.')) return;
    await dbClearAll();
    await loadSettings();
    todayDraft = null;
    closeSheet();
    toast('All data cleared');
    render();
  });
}

/* ---------- boot ---------- */

async function loadSettings() {
  settings = Object.assign({ phaseOverride: 'auto', sound: true, autoRest: true }, await getMeta('settings', {}));
  heavyWeeks = await getMeta('heavyWeeks', []);
}

/* Unfinished sessions from earlier days: keep (as finished) if anything was logged, else drop */
async function tidyStaleSessions() {
  const today = todayStr();
  for (const s of await allSessions()) {
    if (s.status === 'done' || s.date >= today) continue;
    if (doneSetCount(s)) { s.status = 'done'; await dbPut('sessions', s); }
    else await dbDelete('sessions', s.id);
  }
}

document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
$('#settings-btn').addEventListener('click', openSettingsSheet);
$('#timer-minus').addEventListener('click', () => adjustTimer(-15));
$('#timer-plus').addEventListener('click', () => adjustTimer(15));
$('#timer-stop').addEventListener('click', stopTimer);

let renderedFor = todayStr();
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) return;
  if (wantWake) lockWake();
  if (TM.active) tickTimer();
  if (todayStr() !== renderedFor) {
    renderedFor = todayStr();
    todayDraft = null;
    todayType = null;
    await tidyStaleSessions();
    render();
  }
});

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js');
}

(async () => {
  await loadSettings();
  await tidyStaleSessions();
  render();
})();
