/* Rest and hold timer, sounds and wake lock.
   Beeps are scheduled on the AudioContext clock (as in Limber) so they land on
   time even if the main thread is throttled. The countdown itself is worked out
   from an end timestamp, so it's right again as soon as the page wakes up. */

let actx = null, master = null, beepNode = null;

function ensureAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!actx) {
    actx = new AC();
    master = actx.createGain();
    master.gain.value = 0.6;
    master.connect(actx.destination);
  }
  if (actx.state === 'suspended') actx.resume();
}

function toneAt(when, freq, dur, vol, dest) {
  const t = Math.max(when, actx.currentTime + 0.01);
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + Math.max(0.02, dur - 0.05));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.06);
}

const tickTone = (dest, at) => toneAt(at, 880, 0.09, 0.5, dest);
const switchTone = (dest, at) => { toneAt(at, 1175, 0.14, 0.7, dest); toneAt(at + 0.13, 1568, 0.3, 0.7, dest); };
const doneTone = (dest, at) => { toneAt(at, 880, 0.12, 0.6, dest); toneAt(at + 0.14, 1175, 0.12, 0.6, dest); toneAt(at + 0.28, 1568, 0.42, 0.6, dest); };

function dropBeeps() {
  const node = beepNode;
  beepNode = null;
  if (node) { try { node.disconnect(); } catch (e) { /* already gone */ } }
}

function scheduleBeeps() {
  dropBeeps();
  if (!actx || !settings.sound || !TM.active) return;
  const remain = (TM.endAt - Date.now()) / 1000;
  if (remain <= 0.05) return;
  beepNode = actx.createGain();
  beepNode.connect(master);
  const base = actx.currentTime;
  for (const s of [3, 2, 1]) if (remain - s > 0.03) tickTone(beepNode, base + remain - s);
  if (TM.idx < TM.phases.length - 1) switchTone(beepNode, base + remain);
  else doneTone(beepNode, base + remain);
}

function testSound() {
  ensureAudio();
  if (!actx) return;
  const base = actx.currentTime;
  tickTone(master, base);
  tickTone(master, base + 0.35);
  doneTone(master, base + 0.7);
}

/* ---------- wake lock: keep the screen on mid-session ---------- */

let wakeLock = null, wantWake = false;

async function lockWake() {
  wantWake = true;
  if (wakeLock || document.hidden) return;
  try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* not fatal */ }
  if (wakeLock) wakeLock.addEventListener('release', () => { wakeLock = null; });
}

function unlockWake() {
  wantWake = false;
  try { if (wakeLock) wakeLock.release(); } catch (e) { /* already gone */ }
  wakeLock = null;
}

/* ---------- timer ----------
   phases: [{label, secs}] run back to back; onDone fires after the last */

const TM = { active: false, phases: [], idx: 0, endAt: 0, total: 0, int: null, onDone: null, token: 0 };

function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

function startTimer(phases, onDone) {
  ensureAudio();
  stopTimer();
  TM.active = true;
  TM.phases = phases;
  TM.idx = 0;
  TM.onDone = onDone || null;
  TM.token++;
  const bar = $('#timer-bar');
  bar.hidden = false;
  bar.classList.remove('finished');
  document.body.classList.add('timing');
  lockWake();
  beginPhase();
  TM.int = setInterval(tickTimer, 200);
}

function beginPhase() {
  const p = TM.phases[TM.idx];
  TM.total = p.secs * 1000;
  TM.endAt = Date.now() + TM.total;
  $('#timer-label').textContent = p.label;
  scheduleBeeps();
  tickTimer();
}

function tickTimer() {
  if (!TM.active) return;
  const rem = TM.endAt - Date.now();
  if (rem <= 0) {
    if (TM.idx < TM.phases.length - 1) { TM.idx++; beginPhase(); return; }
    finishTimer();
    return;
  }
  $('#timer-time').textContent = fmtClock(rem);
  $('#timer-fill').style.width = `${Math.min(100, (1 - rem / TM.total) * 100).toFixed(1)}%`;
}

function finishTimer() {
  clearInterval(TM.int);
  TM.active = false;
  const bar = $('#timer-bar');
  bar.classList.add('finished');
  $('#timer-time').textContent = '0:00';
  $('#timer-fill').style.width = '100%';
  const last = TM.phases[TM.phases.length - 1];
  $('#timer-label').textContent = last.doneLabel || 'Go';
  if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
  const cb = TM.onDone;
  TM.onDone = null;
  if (cb) cb();
  const token = TM.token;
  setTimeout(() => { if (TM.token === token && !TM.active) hideTimer(); }, 3000);
}

function adjustTimer(deltaSec) {
  if (!TM.active) return;
  TM.endAt += deltaSec * 1000;
  TM.total = Math.max(1000, TM.total + deltaSec * 1000);
  if (TM.endAt - Date.now() < 500) TM.endAt = Date.now() + 500;
  scheduleBeeps();
  tickTimer();
}

function stopTimer() {
  clearInterval(TM.int);
  TM.active = false;
  TM.onDone = null;
  TM.token++;
  dropBeeps();
  hideTimer();
}

function hideTimer() {
  const bar = $('#timer-bar');
  if (bar) bar.hidden = true;
  document.body.classList.remove('timing');
}
