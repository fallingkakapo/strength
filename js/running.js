/* Running tab: the 2027 running plan (running-2027-plan.md, drafted 2 Dec 2026) as a
   read-only page. Nothing here is tracked. Changing the plan means editing the data below. */

const RUN_PHASES = [
  {
    id: 'base', name: 'Base', from: '2026-12-07', to: '2027-02-28',
    summary: 'Rebuild consistency and volume.',
    aims: ['No week with zero runs.', 'Build from about 10 miles to 21 to 22 miles a week.', 'Bring back strides and hill sprints.', 'Get two benchmark 5ks.'],
    // [week starts (Monday), running miles, long run, intensity, notes, key session]
    // Miles are converted from the plan's km: weekly totals to the nearest mile, long runs to the nearest half mile under 10.
    weeks: [
      ['2026-12-07', '10–11', '4½–5 mi', 'Strides (4 to 6 × 20s)', 'Restart, and the first strength sessions'],
      ['2026-12-14', '11–13', '5–5½ mi', 'Sat 19 Dec: hard parkrun (benchmark 1), with a 15-minute warm-up (not volunteering that week)', 'Tests the 22 to 23 minute estimate', true],
      ['2026-12-21', '9–12', '5 mi, or a hike', 'Strides if possible', 'Christmas: the fallback week is fine'],
      ['2026-12-28', '9–12', '5½ mi, or a hike', 'No strides or hills', 'Lighter week'],
      ['2027-01-04', '14–15', '6 mi', 'Strides', ''],
      ['2027-01-11', '15–17', '7 mi', '6 × 10 to 15s steep hill sprints', ''],
      ['2027-01-18', '17–19', '7½–8 mi', 'Strides, or football', ''],
      ['2027-01-25', '12–14', '6 mi', 'Strides', 'Lighter week'],
      ['2027-02-01', '17–19', '8–8½ mi, hilly', '8 × 15s hill sprints', ''],
      ['2027-02-08', '19–21', '8½–9½ mi', 'Strides, or football', ''],
      ['2027-02-15', '21–22', '10–11 mi, or a long hill day', '6 × 1 minute brisk, 2 minutes easy', 'First structured effort'],
      ['2027-02-22', '16–17', '7½ mi', 'Sat 27 Feb: hard parkrun (benchmark 2) (not volunteering that week)', 'Lighter week. Set the 5k tier', true],
    ],
  },
  {
    id: 'speed', name: '5k speed', from: '2027-03-01', to: '2027-06-05',
    summary: 'Aim for my fastest 5k in years by my birthday on 4 June.',
    week: { mi: '22–28', long: '10–14 mi', quality: '5k intervals, progressing: 6 to 8 × 400m early on, then 5 × 1km, then 3 × 1 mile at goal pace by May',
      extra: 'One long hill day a month (3 to 4 hours of mixed running and hiking).',
      taper: ['2027-05-26', 'Taper: about 30% less volume in the final 7 to 10 days before Saturday 5 June.'] },
    points: [
      ['Volume', '22 to 28 miles a week. This keeps the aerobic base for the ultra phase while making room for speed.'],
      ['Quality session', '5k-specific intervals, progressing over the block. For example, 6 to 8 × 400m early on, moving to 5 × 1km and then 3 × 1 mile at goal pace by May.'],
      ['parkrun', 'On Saturdays when I\'m not volunteering, use it for a tempo effort or an easy run. Run the monthly time trials (late March, late April and mid-May) on parkruns I\'ve planned not to volunteer at. If parkrun isn\'t possible, any measured 5k works.'],
      ['Long run', '10 to 14 miles, mostly easy and hilly. Add one long hill day a month (3 to 4 hours of mixed running and hiking) so I don\'t lose my durability for long days.'],
      ['Taper', 'Reduce volume by about 30% in the final 7 to 10 days before Saturday 5 June.'],
      ['31 May checkpoint', 'Stay with the 7 Valleys (68 miles) or step down to the 5 Valleys (34 miles).'],
    ],
  },
  {
    id: 'ultra', name: 'Ultra', from: '2027-06-07', to: '2027-09-25',
    summary: 'Build towards the 7 Valleys Ultra on Saturday 25 September.',
    week: { mi: '37–50', miNote: 'Peak weeks in August, building from June (28–34 mi if stepping down)', long: '16–22 mi', longNote: 'Then 9–16 mi the next day, 2 or 3 times in Jul–Aug', quality: 'Hill reps, steady climbing and practising descents',
      extra: 'Easy runs rise to 3 a week. Weekday sessions stay within 60 to 90 minutes; the extra time goes into the weekends.',
      first: 'Recovery week: one easy week after the 5k, then build.',
      taper: ['2027-09-04', 'Taper: about two to three weeks, with the last long day around early September.'] },
    points: [
      ['Recovery', 'One easy week after the 5k, then build.'],
      ['Volume, if staying with the 7 Valleys', 'Build to 37 to 50 mile peak weeks in August, or about 9 to 12 hours a week including hikes. Weekday sessions stay within 60 to 90 minutes. The extra time goes into the weekends.'],
      ['Volume, if stepping down to the 5 Valleys', '28 to 34 mile peak weeks.'],
      ['Back-to-back long days', 'For example, 16 to 22 miles followed by 9 to 16 miles the next day, mostly on hilly ground. Plan two or three of these in July and August, on a weekend off from volunteering, or Sunday and Monday.'],
      ['Long training days', 'One or two long days of 25 to 31 miles, run as a training day, not raced. Run the Borders 50K (21 Aug) could be one of them.'],
      ['Race-specific practice', 'Recce sections of the route (the Lakes are about 2.5 to 3 hours\' drive from Edinburgh). At least one run that goes into the dark. Navigating from route notes and a GPX on my watch. Eating regularly on every long day.'],
      ['Quality', 'Shifts from 5k intervals to hill reps, steady climbing and practising descents.'],
      ['Taper', 'About two to three weeks, with the last long day around early September.'],
      ['After the race', 'Schedule the post-race recovery and a light November block in advance. Late summer to winter is when my running has most often stopped since 2021.'],
    ],
  },
];

const RUN_DATES = [
  { from: '2026-12-01', to: '2026-12-31', when: 'December', what: 'Enter the 7 Valleys, and confirm the step-down option with the organisers when entering' },
  { from: '2026-12-15', what: 'Decide on Run the Borders (a possible August training day) before the early bird closes' },
  { from: '2026-12-19', what: 'Benchmark 5k 1' },
  { from: '2027-02-27', what: 'Benchmark 5k 2. Set the 5k tier' },
  { from: '2027-03-01', to: '2027-04-30', when: 'Mar to Apr', what: 'Check whether the 5 Valleys is close to selling out. If it is, make the stay or step-down call early' },
  { from: '2027-03-22', to: '2027-05-21', when: 'Late Mar, late Apr, mid-May', what: 'parkrun time trials' },
  { from: '2027-05-31', what: 'Stay with the 7 Valleys or step down to the 5 Valleys' },
  { from: '2027-06-05', what: '5k attempt', race: true },
  { from: '2027-09-01', to: '2027-09-30', when: 'September', what: 'Lakeland 50 ballot for 2028, if it follows the 2026 timing' },
  { from: '2027-09-25', what: '7 Valleys Ultra (expected race day)', race: true },
];

const RUN_SESSIONS = [
  ['Long run or hike', '1', 'Sunday by default. A hike of 2 hours or more counts. Builds from about 75 minutes in December to 3+ hours in summer'],
  ['Quality run', '1', 'Strides or hill sprints added to an easy run (Dec to Feb), 5k intervals (Mar to May), then hills and steady climbing (Jun to Sep)'],
  ['Easy runs', '2, rising to 3 in the ultra phase', '30 to 60 minutes, conversational (average HR roughly 135 to 145)'],
  ['Strength', '2, of 20 to 30 minutes', 'After the quality run, or after an easy run'],
  ['Swim', '1 to 2', 'On any easy day. Fine on the same day as padel or an easy run'],
  ['Padel', 'Whenever it\'s booked', 'Light. Fine on the same day as an easy run or a swim'],
  ['Football', 'Optional, Monday evenings', 'Counts as a hard session'],
  ['Rest', '1 full day', 'Saturday by default, as a volunteering day'],
];

const RUN_RULES = [
  '<b>Hard sessions are the quality run, football, a hard parkrun and the long run.</b> Avoid hard sessions on consecutive days, except for one allowed pair: a Saturday parkrun followed by an easy Sunday long run. In the ultra phase, back-to-back long weekend days are also deliberate.',
  '<b>The quality run is never the day after football or the day before the long run.</b>',
  '<b>Strength goes on a hard day (after the session) or after an easy run.</b> Never the day before the quality run or the long run.',
  '<b>A hard parkrun counts as that week\'s quality run.</b> If I run parkrun instead of volunteering, the rest day moves to another day that week.',
  '<b>Football:</b> from December to February it can stand in for the quality run. From March, the quality run stays, and football is an extra hard session. Rule 2 keeps them apart.',
  '<b>Padel and swimming go wherever they fit</b>, but preferably not in the 24 hours before the quality run.',
];

const RUN_SQUEEZED = [
  'Long run or hike',
  'Quality run',
  'At least one easy run',
  'At least one strength session (15 minutes of bodyweight work counts when travelling)',
  'Swimming, padel and football, as time allows',
];

const RUN_FIXED = [
  ['Saturday mornings', 'Usually volunteering at Holyrood parkrun, so Saturday is the default rest day. When I\'m around and not volunteering, I run a parkrun instead.'],
  ['Football', 'Monday evenings, weekly, but optional.'],
  ['Padel', 'Weekly, with timings that vary from week to week.'],
  ['Lunchtimes', 'Usually a two-hour Lunch/Exercise window on Mondays, Tuesdays, Thursdays and Fridays, and a shorter lunch on Wednesdays.'],
];

const RUN_EXAMPLES = [
  ['A typical week', 'Football on Monday, padel on Thursday, volunteering on Saturday', [
    ['Mon', 'Football'], ['Tue', 'Easy run, plus a swim'], ['Wed', 'Quality run, then strength A'], ['Thu', 'Padel, plus an easy run or a swim'],
    ['Fri', 'Easy run, then strength B'], ['Sat', 'Volunteering (rest)'], ['Sun', 'Long run or hike']]],
  ['Running parkrun', 'No football, padel on Monday, running parkrun on Saturday', [
    ['Mon', 'Padel, plus a swim'], ['Tue', 'Quality run, then strength A'], ['Wed', 'Easy run'], ['Thu', 'Easy run, then strength B'],
    ['Fri', 'Rest'], ['Sat', 'parkrun (easy, steady, or the week\'s time trial)'], ['Sun', 'Easy long run']]],
  ['A travel week', '', [['Any three days', 'Runs of 30 to 45 minutes, one with strides'], ['One of them', '15 minutes of bodyweight strength']]],
];

const RUN_SWIM = [
  'One guaranteed swim a week on an easy day, on its own or with an easy run or padel. A second swim when time allows.',
  'While technique is the focus, swims are short drills and easy lengths (30 to 45 minutes). They count as recovery rather than training load, and don\'t replace any runs.',
  'A swimming goal for 2027, such as an open-water event, would need its own plan. The best window is probably between the June 5k and the peak of the ultra build.',
];

// [name, url, date, distance and ascent, fit]
const RUN_RACES = [
  ['Main target and long alternatives', [
    ['13 Valleys Ultra: 7 Valleys', 'https://www.letsdothis.com/gb/e/altra-13-valleys-ultra-2027-254834', 'Expected Sat 25 Sep', '68 miles (110km), about 3,700 to 4,000m, Ambleside to Keswick', 'Main target. Event dates confirmed; the 6 Valleys (50 miles) is sold out'],
    ['Lakes in a Day', 'https://running.life/en/event/lakes-in-a-day', 'Expected Sat 9 Oct', '50 miles, about 4,000m, Caldbeck to Cartmel via the Helvellyn ridge', 'A serious mountain day, two weeks after the 7 Valleys. The alternative if the 7 Valleys falls through'],
  ]],
  ['31 to 37 mile and mountain races (the step-down, or a training race)', [
    ['Run the Borders 50K', 'https://www.breakingstrain.co.uk/run-the-borders/', 'Sat 21 Aug', '31 miles (50km), about 523m', 'Confirmed. Early bird ends 15 Dec 2026. Flat and runnable: could be a long training day five weeks before the 7 Valleys'],
    ['13 Valleys Ultra: 5 Valleys', 'https://www.letsdothis.com/gb/e/altra-13-valleys-ultra-2027-254834', '24 to 26 Sep', '34 miles (55km), Lake District', 'Confirmed. The step-down option from the 7 Valleys'],
    ['Skyline Scotland', 'https://utmb.world/news/SKYLINE-2026', '17 to 19 Sep', 'Formats TBC', 'Dates confirmed. Mountain terrain like the 2021 Ben Nevis Ultra'],
    ['Lakes in a Day Half', 'https://www.timeoutdoors.com/events/lakes-in-a-day/lakes-in-a-day-half', 'Sat 9 Oct', '23 miles, about 850m, Ambleside to Cartmel', 'Confirmed (£120). A feel for the full Lakes in a Day course'],
    ['Carnethy Skyloop', 'https://gotrail.run/fr/course/carnethy-skyloop-hill-race', 'Expected Sun 10 Oct', 'About 19 miles (30km), 1,700m, Pentland Hills', 'Local hill race (11 Oct in 2026)'],
    ['Aberfoyle Ultra', 'https://www.runabc.co.uk/aberfoyle-trail-half-marathon', 'Expected Sat 9 Oct', '39 miles (63km)', 'Trossachs forest trails, capped at 200 places (10 Oct in 2026)'],
    ['Jedburgh Three Peaks Ultra', 'https://www.entrycentral.com/J3P', 'Expected late Oct', '38 miles (about 61km)', 'Late enough to give the whole autumn purpose (24 Oct in 2026)'],
    ['Glen Ogle 33', 'https://www.entrycentral.com/event130279', 'Expected early Nov', '33 miles (about 53km), runnable', 'Runnable enough that spring speed work carries over (7 Nov in 2026)'],
  ]],
];
const RUN_RACE_NOTES = [
  'Not targets: the Highland Fling (18 Sep) and the Ochil Ultra 50 mile (25 Sep). The routes don\'t appeal.',
  'Snowdonia (Eryri): Eryri by UTMB is on Sat 15 May 2027 (100K and 50K), which clashes with the spring 5k block. More of a 2028 option.',
  'For 2028: the Lakeland 50 (late July, about 3,000m), entry by ballot. A natural next step if an autumn 2027 ultra goes well.',
  '"Expected" dates follow recent years and need checking. The organiser\'s page is the final word on dates, entry and prices.',
];

/* ---------- rendering ---------- */

function runPhaseOn(date) { return RUN_PHASES.find(p => date >= p.from && date <= p.to) || null; }

function weekRange(mon) {
  const sun = addDays(mon, 6);
  const a = dateFromStr(mon), b = dateFromStr(sun);
  const m = d => d.toLocaleDateString('en-GB', { month: 'short' });
  return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${m(b)}` : `${a.getDate()} ${m(a)} – ${b.getDate()} ${m(b)}`;
}

function runDateLabel(d) { return d.when || fmtDate(d.from); }

function runThisWeekCard(today) {
  const mon = mondayOf(today);
  const phase = runPhaseOn(today) || runPhaseOn(mon);
  const soon = RUN_DATES.filter(d => d.from <= addDays(today, 14) && (d.to || d.from) >= today).sort((a, b) => a.from.localeCompare(b.from));
  const soonHtml = soon.length ? `<p class="section-label">Coming up</p>
    ${soon.map(d => `<div class="rw-date ${d.from <= today ? 'now' : 'next'}"><span class="w">${escapeHtml(runDateLabel(d))}</span><span>${escapeHtml(d.what)}</span></div>`).join('')}` : '';
  const tile = (v, l) => `<div class="rw-tile"><div class="v">${escapeHtml(v)}</div><div class="l">${escapeHtml(l)}</div></div>`;

  if (!phase) {
    const first = RUN_PHASES[0];
    if (today < first.from) {
      return `<div class="card"><h2>Before the plan starts</h2><p class="guide-p">The base phase starts on ${fmtLongDate(first.from)}.</p>${soonHtml}</div>`;
    }
    return `<div class="card"><h2>After the race</h2><p class="guide-p">The plan runs to Saturday 25 September 2027. ${escapeHtml(RUN_PHASES[2].points.at(-1)[1])}</p>${soonHtml}</div>`;
  }

  const n = Math.round((dateFromStr(mon) - dateFromStr(mondayOf(phase.from))) / (7 * 864e5)) + 1; // round: clock changes make a week an hour short or long
  const total = Math.round((dateFromStr(mondayOf(phase.to)) - dateFromStr(mondayOf(phase.from))) / (7 * 864e5)) + 1;
  const head = `<h2>This week <span class="sub">· ${escapeHtml(phase.name)} week ${n} of ${total} · ${weekRange(mon)}</span></h2>`;

  if (phase.weeks) {
    const w = phase.weeks.find(x => x[0] === mon);
    const next = phase.weeks.find(x => x[0] === addDays(mon, 7));
    if (!w) return `<div class="card">${head}${soonHtml}</div>`;
    return `<div class="card">${head}
      <div class="rw-tiles">${tile(w[1] + ' mi', 'Running')}${tile(w[2], 'Long run')}</div>
      <p class="rw-line"><b>Intensity:</b> <span class="${w[5] ? 'rw-key' : ''}">${escapeHtml(w[3])}</span></p>
      ${w[4] ? `<p class="rw-line rw-muted">${escapeHtml(w[4])}</p>` : ''}
      ${next ? `<p class="rw-line rw-muted"><b>Next week:</b> ${escapeHtml(next[1])} mi · long run ${escapeHtml(next[2])} · ${escapeHtml(next[3])}</p>` : ''}
      ${soonHtml}
    </div>`;
  }
  const wk = phase.week;
  const lines = [];
  if (n === 1 && wk.first) lines.push(`<p class="rw-line rw-key">${escapeHtml(wk.first)}</p>`);
  if (wk.taper && mon >= mondayOf(wk.taper[0])) lines.push(`<p class="rw-line rw-key">${escapeHtml(wk.taper[1])}</p>`);
  return `<div class="card">${head}
    <div class="rw-tiles">${tile(wk.mi + ' mi', wk.miNote || 'Running')}${tile(wk.long, wk.longNote || 'Long run')}</div>
    ${lines.join('')}
    <p class="rw-line"><b>Quality:</b> ${escapeHtml(wk.quality)}</p>
    ${wk.extra ? `<p class="rw-line rw-muted">${escapeHtml(wk.extra)}</p>` : ''}
    ${soonHtml}
  </div>`;
}

function runPhaseCard(p, today) {
  const status = today > p.to ? 'done' : today >= p.from ? 'now' : '';
  const head = `<h2>${escapeHtml(p.name)}${status === 'now' ? ' · now' : ''} <span class="sub">· ${fmtDate(p.from)} to ${fmtDate(p.to)}</span></h2>
    <p class="guide-p">${escapeHtml(p.summary)}</p>`;
  if (p.weeks) {
    const mon = mondayOf(today);
    return `<div class="card ${status === 'done' ? 'rw-past-card' : ''}">${head}
      <p class="section-label">Aims</p>
      <ul class="plain-list">${p.aims.map(a => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      <p class="section-label">Week by week</p>
      ${p.weeks.map((w, i) => `
        <div class="rw-week ${w[0] === mon ? 'now' : w[0] < mon ? 'past' : ''}">
          <span class="n">${i + 1}</span>
          <div>
            <div class="top"><span class="vol">${escapeHtml(w[1])} mi <span class="long">· long ${escapeHtml(w[2])}</span></span><span class="dates">${weekRange(w[0])}</span></div>
            <div class="sub ${w[5] ? 'rw-key' : ''}">${escapeHtml(w[3])}</div>
            ${w[4] ? `<div class="note">${escapeHtml(w[4])}</div>` : ''}
          </div>
        </div>`).join('')}
    </div>`;
  }
  return `<div class="card ${status === 'done' ? 'rw-past-card' : ''}">${head}
    ${p.points.map(([k, v]) => `<p class="guide-p"><b>${escapeHtml(k)}.</b> ${escapeHtml(v)}</p>`).join('')}
  </div>`;
}

function runDatesCard(today) {
  const dates = [...RUN_DATES].sort((a, b) => a.from.localeCompare(b.from));
  const nextIdx = dates.findIndex(d => d.from > today);
  return `<div class="card"><h2>Key dates</h2>
    ${dates.map((d, i) => {
      const cls = (d.to || d.from) < today ? 'past' : d.from <= today ? 'now' : i === nextIdx ? 'next' : '';
      return `<div class="rw-date ${cls} ${d.race ? 'race' : ''}"><span class="w">${escapeHtml(runDateLabel(d))}</span><span>${escapeHtml(d.what)}</span></div>`;
    }).join('')}
  </div>`;
}

function runGoalsCard() {
  return `<div class="card"><h2>Goals</h2>
    <p class="guide-p"><b>1. 5k on Saturday 5 June 2027</b>, the day after my birthday. Edinburgh parkrun at Cramond is a sensible venue (18:33 there in 2019).</p>
    <div class="rw-tiers">
      <div><b>Sub-20:00</b><span>Base goal. Ambitious but realistic</span></div>
      <div><b>Sub-19:00</b><span>Stretch. Needs a clean spring</span></div>
      <div><b>Sub-18:19</b><span>PB. A long shot</span></div>
    </div>
    <p class="guide-p">The 27 February benchmark sets the tier (rough rules of thumb): about 20:00 or faster, the PB is live. About 20:00 to 21:30, aim for sub-19. Slower than about 21:30, aim for sub-20.</p>
    <p class="guide-p"><b>2. 7 Valleys Ultra, expected Saturday 25 September 2027.</b> 68 miles (110km) with about 3,700 to 4,000m of climbing, from Waterhead, Ambleside, at 06:00 to Keswick. Navigation is by route notes, the cut-off was 27 hours in 2026, and part of it may be in the dark. My rough estimate is 18 to 24 hours on course.</p>
    <p class="guide-p"><b>31 May decision.</b> Stay with the 7 Valleys if I averaged 22 miles (35km) a week or more from March to May, with no week at zero, and have no current injury. Otherwise step down to the 5 Valleys (34 miles, about 2,500m, 18-hour cut-off), and the 7 Valleys moves to 2028.</p>
    <p class="guide-p"><b>Underneath both:</b> no week with zero runs.</p>
  </div>`;
}

function runWeekCard() {
  return `<div class="card"><h2>Each week</h2>
    <p class="guide-p">A set list of sessions, placed around meetings, travel and social plans during the Monday weekly review. Six training days of 60 to 90 minutes plus a longer Sunday: about 6 to 9 hours a week, more in the ultra phase.</p>
    ${RUN_SESSIONS.map(([name, n, note]) => `<div class="rw-sess"><div class="top"><b>${escapeHtml(name)}</b><span>${escapeHtml(n)}</span></div><div class="note">${escapeHtml(note)}</div></div>`).join('')}
    <p class="section-label">Spacing rules</p>
    <ol class="plain-list">${RUN_RULES.map(r => `<li>${r}</li>`).join('')}</ol>
    <p class="section-label">When a week gets squeezed, keep in this order</p>
    <ol class="plain-list">${RUN_SQUEEZED.map(r => `<li>${escapeHtml(r)}</li>`).join('')}</ol>
    <p class="guide-p" style="margin-top:10px"><b>Fallback week</b>, for travel, illness recovery or a very full week: three runs of 30 minutes, plus one strength session. It counts as a completed week. If I miss a week entirely, repeat the previous week's targets rather than jumping ahead.</p>
    <p class="section-label">Swimming</p>
    <ul class="plain-list">${RUN_SWIM.map(r => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
  </div>`;
}

function runFold(title, body) {
  return `<details class="card fold"><summary><h2>${escapeHtml(title)}</h2>${chevron()}</summary>${body}</details>`;
}

function runExamplesFold() {
  return runFold('Fixed points and example weeks', `
    ${RUN_FIXED.map(([k, v]) => `<p class="guide-p"><b>${escapeHtml(k)}.</b> ${escapeHtml(v)}</p>`).join('')}
    ${RUN_EXAMPLES.map(([t, sub, days]) => `
      <p class="section-label">${escapeHtml(t)}</p>
      ${sub ? `<p class="rw-line rw-muted" style="margin:0 0 4px">${escapeHtml(sub)}</p>` : ''}
      ${days.map(([d, s]) => `<div class="rw-day"><span class="d">${escapeHtml(d)}</span><span>${escapeHtml(s)}</span></div>`).join('')}`).join('')}`);
}

function runRacesFold() {
  return runFold('Race options', `
    ${RUN_RACES.map(([group, races]) => `
      <p class="section-label">${escapeHtml(group)}</p>
      ${races.map(([name, url, date, dist, fit]) => `
        <div class="rw-race">
          <div class="top"><a href="${url}" target="_blank" rel="noopener">${escapeHtml(name)}</a><span>${escapeHtml(date)}</span></div>
          <div class="sub">${escapeHtml(dist)}</div>
          <div class="note">${escapeHtml(fit)}</div>
        </div>`).join('')}`).join('')}
    <p class="section-label">Also</p>
    <ul class="plain-list">${RUN_RACE_NOTES.map(r => `<li>${escapeHtml(r)}</li>`).join('')}</ul>`);
}

function renderRunning(container) {
  const today = todayStr();
  // current phase first, then the ones still to come, then the ones already done
  const order = [...RUN_PHASES].sort((a, b) => {
    const rank = p => today > p.to ? 2 : today >= p.from ? 0 : 1;
    return rank(a) - rank(b) || a.from.localeCompare(b.from);
  });
  container.innerHTML = `
    ${runThisWeekCard(today)}
    ${order.map(p => runPhaseCard(p, today)).join('')}
    ${runDatesCard(today)}
    ${runGoalsCard()}
    ${runWeekCard()}
    ${runExamplesFold()}
    ${runRacesFold()}
    <p class="settings-note" style="text-align:center">From running-2027-plan.md, drafted 2 December 2026. Distances are converted from the plan's km and rounded. Interval reps and climbing stay metric.</p>
  `;
}
