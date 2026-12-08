/* Progress tab — hand-drawn SVG charts, no dependencies (same chart style as Daily Log).
   renderProgress(container, sessions, windowWeeks, selectedEx, onChange) is called from app.js */

const CHART_W = 320;
const CHART_H = 74;
const LABEL_H = 16;
const PAD = 24;

function yAxis(max, min) {
  min = min || 0;
  const fmt = v => (Number.isInteger(v) ? String(v) : v.toFixed(1));
  const rows = [[max, 4], [(max + min) / 2, (CHART_H + 4) / 2], [min, CHART_H]];
  const parts = [];
  for (const [val, y] of rows) {
    parts.push(`<line x1="${PAD}" x2="${CHART_W}" y1="${y}" y2="${y}" stroke="currentColor" opacity="0.08"/>`);
    if (val === min || val === max || Number.isInteger(val)) {
      parts.push(`<text x="${PAD - 4}" y="${y + 3}" font-size="8.5" fill="currentColor" opacity="0.45" text-anchor="end">${fmt(val)}</text>`);
    }
  }
  return parts.join('');
}

function labelAnchor(i, n) {
  return n <= 8 ? 'middle' : (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle');
}

/* opts.ref: dashed reference line (the weekly target) */
function barChart(values, max, color, labels, opts) {
  opts = opts || {};
  const n = values.length;
  const gap = n <= 8 ? 6 : n <= 26 ? 3 : 1;
  const bw = (CHART_W - PAD - gap * (n - 1)) / n;
  const parts = [yAxis(max)];
  if (opts.ref != null) {
    const y = CHART_H - (opts.ref / max) * (CHART_H - 4);
    parts.push(`<line x1="${PAD}" x2="${CHART_W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" opacity="0.35" stroke-dasharray="3 3"/>`);
  }
  for (let i = 0; i < n; i++) {
    const x = PAD + i * (bw + gap);
    if (!values[i]) {
      parts.push(`<rect x="${x.toFixed(1)}" y="${CHART_H - 2}" width="${bw.toFixed(1)}" height="2" rx="1" fill="currentColor" opacity="0.12"/>`);
    } else {
      const h = Math.max(2, (values[i] / max) * (CHART_H - 4));
      parts.push(`<rect x="${x.toFixed(1)}" y="${(CHART_H - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(2.5, bw / 3).toFixed(1)}" fill="${color}"/>`);
    }
    if (labels && labels[i]) {
      parts.push(`<text x="${(x + bw / 2).toFixed(1)}" y="${CHART_H + 12}" font-size="9" fill="currentColor" opacity="0.5" text-anchor="${labelAnchor(i, n)}">${labels[i]}</text>`);
    }
  }
  return `<svg viewBox="0 0 ${CHART_W} ${CHART_H + LABEL_H}" role="img">${parts.join('')}</svg>`;
}

function lineChart(values, color, labels) {
  const n = values.length;
  const vals = values.filter(v => v != null);
  let lo = Math.floor(Math.min(...vals));
  let hi = Math.ceil(Math.max(...vals));
  if (hi === lo) { hi += 2; lo = Math.max(0, lo - 2); }
  const span = hi - lo;
  const step = n > 1 ? (CHART_W - PAD - 6) / (n - 1) : 0;
  const x0 = n > 1 ? PAD + 3 : (CHART_W + PAD) / 2;
  const pts = values.map((v, i) => v == null ? null : [x0 + i * step, CHART_H - 3 - ((v - lo) / span) * (CHART_H - 8)]);
  const parts = [yAxis(hi, lo)];
  const line = pts.filter(Boolean);
  if (line.length > 1) parts.push(`<polyline points="${line.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
  for (const p of line) parts.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${n <= 16 ? 3 : 2}" fill="${color}"/>`);
  labels.forEach((l, i) => {
    if (l) parts.push(`<text x="${(x0 + i * step).toFixed(1)}" y="${CHART_H + 12}" font-size="9" fill="currentColor" opacity="0.5" text-anchor="${n === 1 ? 'middle' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${l}</text>`);
  });
  return `<svg viewBox="0 0 ${CHART_W} ${CHART_H + LABEL_H}" role="img">${parts.join('')}</svg>`;
}

function chartCard(title, avgText, svg, extra) {
  return `
    <div class="card chart-card">
      <div class="chart-head"><h2 style="margin:0">${title}</h2><span class="avg">${avgText}</span></div>
      ${svg}${extra || ''}
    </div>`;
}

function shortDate(s) {
  const d = dateFromStr(s);
  return `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'short' })}`;
}

/* Every logged instance of an exercise, oldest first: [{date, item}] */
function exerciseHistory(sessions, exId, fromDate) {
  const out = [];
  for (const s of sessions) {
    if (!isFinished(s) || s.date < fromDate) continue;
    for (const b of s.blocks) for (const item of b.items) {
      if (item.ex === exId && item.sets.some(x => x.done)) out.push({ date: s.date, item });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/* One number per logged instance: the load when it was loaded, else the best set */
function exerciseMetric(entries) {
  const loaded = entries.some(e => (e.item.load || 0) > 0);
  const ex = EXERCISES[entries[0].item.ex];
  const unit = loaded ? 'kg' : ex.unit === 'sec' ? 's' : ex.unit === 'm' ? 'm' : 'reps';
  const values = entries.map(e => loaded ? (e.item.load || 0) : Math.max(...e.item.sets.filter(x => x.done).map(x => x.v)));
  return { values, unit, label: loaded ? 'load' : ex.unit === 'sec' ? (ex.holdBtn ? 'best time' : 'best hold') : ex.unit === 'm' ? 'best distance' : 'best set' };
}

function renderProgress(container, sessions, windowWeeks, selectedEx, onChange) {
  const today = todayStr();
  const thisMon = mondayOf(today);
  const done = sessions.filter(countsAsSession);
  const segRow = `
    <div class="seg-row">
      ${[[8, '8 wk'], [26, '6 mo'], [52, '1 yr']].map(([w, l]) => `<button class="seg ${w === windowWeeks ? 'on' : ''}" data-w="${w}">${l}</button>`).join('')}
    </div>`;

  if (!done.length) {
    container.innerHTML = segRow + `<div class="card"><p class="empty-note">No sessions yet. Charts appear after your first finished session on the Today tab.</p></div>`;
    wireProgress(container, onChange);
    return;
  }

  /* weeks in the window, but not before the first logged session */
  const firstMon = mondayOf(done[done.length - 1].date);
  const weeks = [];
  for (let i = windowWeeks - 1; i >= 0; i--) {
    const m = addDays(thisMon, -7 * i);
    if (m >= firstMon) weeks.push(m);
  }
  const counts = weeks.map(m => done.filter(s => mondayOf(s.date) === m).length);
  const targets = weeks.map(m => phaseByDate(m).target);
  const thisCount = counts[counts.length - 1];
  const thisTarget = targets[targets.length - 1];
  /* the current week only counts against you once it's over */
  const judged = weeks.map((m, i) => ({ c: counts[i], t: targets[i], cur: m === thisMon })).filter(w => !w.cur || w.c >= w.t);
  const onTarget = judged.filter(w => w.c >= w.t).length;
  const avgPerWeek = judged.length ? judged.reduce((a, w) => a + w.c, 0) / judged.length : thisCount;

  /* push vs pull working sets in the window */
  const winStart = weeks[0];
  let push = 0, pull = 0, lowerSets = 0, upperSets = 0;
  for (const s of done) {
    if (s.date < winStart) continue;
    for (const b of s.blocks) for (const item of b.items) {
      const ex = EXERCISES[item.ex];
      const n = item.sets.filter(x => x.done).length;
      if (ex.pattern === 'push') push += n;
      if (ex.pattern === 'pull') pull += n;
      if (ex.group === 'lower' || ex.group === 'calf' || ex.group === 'plyo') lowerSets += n;
      if (ex.group === 'upper') upperSets += n;
    }
  }

  const labels = weeks.map((m, i) => {
    const n = weeks.length;
    if (n <= 4) return shortDate(m);
    if (n <= 8) return shortDate(m).split(' ')[0];
    const every = n <= 26 ? 4 : 8;
    return (i % every === 0 && n - 1 - i >= every / 2) || i === n - 1 ? shortDate(m) : '';
  });

  /* exercise picker: everything logged in the window, in programme order */
  const logged = Object.keys(EXERCISES).filter(id => exerciseHistory(sessions, id, winStart).length);
  if (!logged.includes(selectedEx)) selectedEx = logged[0];
  let exHtml = '';
  if (selectedEx) {
    const ex = EXERCISES[selectedEx];
    const entries = exerciseHistory(sessions, selectedEx, winStart);
    const m = exerciseMetric(entries);
    const n = entries.length;
    const exLabels = entries.map((e, i) => (i === 0 || i === n - 1 || n <= 6) ? shortDate(e.date) : '');
    const best = Math.max(...m.values);
    const recent = entries.slice(-6).reverse();
    exHtml = `
      <div class="ex-picker">
        ${logged.map(id => `<button class="chip toggle ${id === selectedEx ? 'on' : ''}" data-ex="${id}">${escapeHtml(EXERCISES[id].short || EXERCISES[id].name)}</button>`).join('')}
      </div>
      ${chartCard(escapeHtml(ex.short || ex.name), `${m.label} · best ${fmtNum(best)} ${m.unit}`, lineChart(m.values, 'var(--accent)', exLabels),
        `<table class="log-table">${recent.map(e => `<tr><td>${fmtDate(e.date)}</td><td>${e.item.variant && ex.variants ? escapeHtml(e.item.variant) + ' · ' : ''}${itemSummary(e.item)}</td></tr>`).join('')}</table>`)}
    `;
  }

  container.innerHTML = segRow + `
    <div class="metric-grid">
      <div class="metric"><div class="m-label">This week</div><div class="m-val">${thisCount}<small> / ${thisTarget}</small> ${thisCount >= thisTarget ? '<span class="ok">✓</span>' : ''}</div></div>
      <div class="metric"><div class="m-label">Weeks on target</div><div class="m-val">${onTarget}<small> / ${judged.length}</small></div></div>
      <div class="metric"><div class="m-label">Avg sessions / week</div><div class="m-val">${avgPerWeek.toFixed(1)}</div></div>
      <div class="metric"><div class="m-label">Total sessions</div><div class="m-val">${done.length}</div></div>
      <div class="metric"><div class="m-label">Pull : push sets</div><div class="m-val">${pull}<small> : ${push}</small> ${pull >= push && pull ? '<span class="ok">✓</span>' : ''}</div></div>
      <div class="metric"><div class="m-label">Lower : upper sets</div><div class="m-val">${lowerSets}<small> : ${upperSets}</small></div></div>
    </div>
    ${chartCard('Sessions per week', `target ${thisTarget}`, barChart(counts, Math.max(3, ...counts), 'var(--accent)', labels, { ref: thisTarget }),
      `<p class="chart-note"><span class="key-ref"></span>weekly target</p>`)}
    ${pull < push ? `<div class="nudge warn">Pulling less than pushing in this window. The routine aims to pull at least as much as you push.</div>` : ''}
    ${exHtml}
  `;
  wireProgress(container, onChange);
}

function wireProgress(container, onChange) {
  container.querySelectorAll('.seg').forEach(s =>
    s.addEventListener('click', () => onChange({ window: Number(s.dataset.w) })));
  container.querySelectorAll('.ex-picker .chip').forEach(c =>
    c.addEventListener('click', () => onChange({ ex: c.dataset.ex })));
}
