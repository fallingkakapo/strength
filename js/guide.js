/* Guide tab: the routine's rules, the phases, and every exercise (tap for the how-to sheet) */

function sessionOutline(blocks) {
  return blocks.map(b => {
    const names = b.items.map(i => `${EXERCISES[i.ex].short || EXERCISES[i.ex].name} ${i.sets}×${i.lo === i.hi ? i.lo : i.lo + '–' + i.hi}${unitShort(EXERCISES[i.ex])}`);
    return `<li><b>${b.kind === 'plyo' ? 'Plyos' : b.id}</b>: ${escapeHtml(names.join(' + '))}</li>`;
  }).join('');
}

function renderGuide(container) {
  const today = todayStr();
  const phase = currentPhase(today);
  const groups = ['lower', 'calf', 'trunk', 'upper', 'plyo'];

  container.innerHTML = `
    <div class="card">
      <h2>${escapeHtml(phase.name)} phase <span class="sub">· ${fmtDate(phase.from)} to ${fmtDate(phase.to)}</span></h2>
      <p class="guide-p"><b>Lower body:</b> ${escapeHtml(phase.lower)}</p>
      <p class="guide-p"><b>Upper body:</b> ${escapeHtml(phase.upper)}</p>
      <p class="guide-p"><b>Each week:</b> ${phase.target} session${phase.target > 1 ? 's' : ''}, ${phase.length}.</p>
      ${Object.entries(phase.sessions).map(([t, blocks]) => `
        <p class="section-label">${SESSION_META[t].name} · ${SESSION_META[t].when.toLowerCase()}</p>
        <ul class="plain-list">${sessionOutline(blocks)}</ul>`).join('')}
      ${phase.id === 'post' ? `<p class="guide-p" style="margin-top:10px">${escapeHtml(PHASE_NOTE_POST)}</p>` : ''}
    </div>

    <div class="card">
      <h2>Effort and progression</h2>
      <p class="guide-p"><b>Effort.</b> Finish every set with 2 to 3 reps still in the tank. You should feel you've worked, but never grind or lose form. Never train to failure: the running is the priority.</p>
      <p class="guide-p"><b>Tempo.</b> Lower each rep under control over 2 to 3 seconds, pause briefly, then lift with intent.</p>
      <p class="guide-p"><b>Double progression.</b> Start at a load where you can manage the bottom of the rep range with 2 to 3 in reserve. Add reps session by session until you hit the top of the range on every set with good form. Then add load (about 2kg for dumbbells, or one step harder on bodyweight exercises) and drop back to the bottom of the range. The app suggests the jump when you've earned it.</p>
      <p class="guide-p"><b>First two weeks.</b> 2 sets of everything at a deliberately easy load. From week 3, 3 sets.</p>
      <p class="guide-p"><b>Fatigue check.</b> If your legs feel heavy on a quality run or long run, cut one set from each lower-body exercise the following week. Tap the "Legs heavy" line on Today and the app does it. Upper body stays as it is.</p>
      <p class="guide-p"><b>Pain.</b> Mild discomfort that eases as you warm up is fine. Stop the exercise if pain changes how you move, gets worse during the set, or is still there the next morning, and see a physio if it persists.</p>
    </div>

    <div class="card">
      <h2>Fitting it into the week</h2>
      <ul class="plain-list">
        <li>Session A straight after the quality run. Session B straight after an easy run.</li>
        <li>No lower-body strength in the 24 hours before the quality run or the long run.</li>
        <li>Upper-body work can go on any day. If Session B can't fit, its upper-body half can move to a swim, padel or rest-adjacent day.</li>
        <li>Strength sessions don't count as hard sessions under the spacing rules.</li>
        <li>35 to 40 minutes including a short warm-up. About 30 minutes if done straight after a run.</li>
        <li>Squeezed week: keep at least one session. The fallback week (three 30-minute runs plus one strength session) can use the 15-minute version.</li>
      </ul>
      <p class="section-label">Warm-up, only if you're not coming straight from a run</p>
      <ul class="plain-list">${WARMUP.map(w => `<li>${escapeHtml(w)}</li>`).join('')}</ul>
      <p class="section-label">If a session gets cut short, drop from the bottom</p>
      <ol class="plain-list">${PRIORITY.map(p => `<li>${p}</li>`).join('')}</ol>
    </div>

    <div class="card">
      <h2>Balancing the upper body</h2>
      <ol class="plain-list">
        <li><b>Pull at least as much as you push.</b> Two pushes (push-up, single-arm press) against two pulls (one-arm row, band lat pulldown), plus external rotation and a loaded carry, which also train the back of the shoulder and upper back. Progress tracks the ratio.</li>
        <li><b>Weaker side first</b> on single-arm and single-leg work, and match its reps on the dominant side. This counters the asymmetry from padel.</li>
        <li><b>Moderate dose:</b> 2 to 3 sets of 6 to 12, 2 to 3 in reserve. Strength and robustness, not size.</li>
        <li><b>Pair upper with lower</b> to use the rest time and keep the session short.</li>
        <li><b>Low interference risk:</b> any interference from running shows up in lower-body strength and is small, so upper-body progress should be fairly reliable.</li>
        <li><b>No heavy overhead pressing just before padel or a swim technique session.</b></li>
      </ol>
    </div>

    <div class="card">
      <h2>Core work</h2>
      <p class="guide-p">Core work lives at the end of Sessions A and B, about 3 to 5 minutes each, rather than in a separate session that would be the first thing to lapse. Single-leg work, the half-kneeling press and the suitcase carry already make the trunk resist bending and twisting. The core exercises fill the gaps, one for each direction:</p>
      <ul class="plain-list">${CORE_DIRECTIONS.map(([dir, why, exs, sess]) => `<li><b>${dir}</b>: ${escapeHtml(why.charAt(0).toLowerCase() + why.slice(1))}. ${exs} (${sess === 'A, B' ? 'Sessions A and B' : 'Session ' + sess}).</li>`).join('')}</ul>
      <p class="guide-p">The aim is control and endurance under fatigue, not a six-pack. Slow, precise reps beat high-rep crunches.</p>
      <p class="guide-p"><b>Optional top-up.</b> 5 minutes on a swim or padel day: one set each of dead bug, side plank and Pallof press. Pick <b>Core</b> on Today. It doesn't count towards the weekly target and is the first thing to drop.</p>
    </div>

    <div class="card">
      <h2>Exercises <span class="sub">· tap for how to do it</span></h2>
      <p class="guide-p"><b>Kit.</b> ${escapeHtml(KIT)}</p>
      ${groups.map(g => {
        const ids = Object.keys(EXERCISES).filter(id => EXERCISES[id].group === g);
        return `<p class="section-label">${GROUP_LABEL[g]}</p>` + ids.map(id => `
          <div class="guide-row" data-ex="${id}"><span class="g-thumb">${FIG.thumb(id)}</span><span class="g-name">${escapeHtml(EXERCISES[id].name)}</span>
          <span class="g-meta">${EXERCISES[id].extra ? 'later phases' : ''}</span>${chevron()}</div>`).join('');
      }).join('')}
    </div>

    <div class="card">
      <h2>Phases</h2>
      ${PHASES.map(p => `
        <div class="phase-row ${p.id === phase.id ? 'current' : ''}">
          <div class="p-head"><span class="p-name">${escapeHtml(p.name)}${p.id === phase.id ? ' · now' : ''}</span><span class="p-dates">${fmtDate(p.from)} – ${fmtDate(p.to)}</span></div>
          <p class="p-text"><b>Lower:</b> ${escapeHtml(p.lower)}</p>
          <p class="p-text"><b>Upper:</b> ${escapeHtml(p.upper)}</p>
          <p class="p-text" style="color:var(--muted)">${p.target} a week · ${p.length}</p>
        </div>`).join('')}
    </div>

    <div class="card">
      <h2>Sources</h2>
      ${SOURCES.map(([t, d, u]) => `<div class="source"><a href="${u}" target="_blank" rel="noopener">${escapeHtml(t)}</a><p>${escapeHtml(d)}</p></div>`).join('')}
      <p class="settings-note">The exercise selection, dosing, pairing and balancing rules are standard coaching practice and judgement, not findings from these studies.</p>
    </div>
  `;

  container.querySelectorAll('.guide-row').forEach(r => r.addEventListener('click', () => openExerciseSheet(r.dataset.ex)));
}
