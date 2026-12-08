/* Simple line drawings for each exercise: a start and a finish position (or one
   position for holds and carries). Figures are built from joint angles so every
   drawing shares the same proportions. Side view, facing right, unless a view is given.

   Frame spec (one per position, 120 × 132 units, floor at y = 108):
     t, hd        torso and head angles. Angles are compass-style: 0 up, 90 right, 180 down, 270 left
     legN, legF   near / far leg: [thigh, shin, foot] angles, or { to: [x, y], bend: ±1, ft } to place the ankle
     armN, armF   near / far arm: [upper, fore] angles, or { to: [x, y], bend: ±1 } to place the hand
     at           [joint, x, y]: where to put the figure (hip, neck, sh, kneeN, ankleN, toeN, handN ...)
     front        front view: limbs start either side of the hips and shoulders, nothing faded
     even         draw far limbs at full strength (lying on the side, stacked legs)
     p            props and marks: ['box', x, y, w, h] ['door', x, top] ['db', at, angle] ['dbEnd', at]
                  ['band', a, b] ['arrow', a, b] ['arrow', a, ctrl, b] ['arrow2', a, b]
                  points are [x, y] or [joint, dx, dy]
     raw          hand-written SVG instead of a figure (the views from above) */

const FIG = (() => {
  const L = { torso: 30, head: 10, r: 6.5, thigh: 23, shin: 22, foot: 8, uarm: 15, farm: 14 };
  const W = 120, GAP = 22, TOP = -16, H = 132, FLOOR = 108;
  const RAD = Math.PI / 180;
  const go = (p, a, len) => [p[0] + Math.sin(a * RAD) * len, p[1] - Math.cos(a * RAD) * len];
  const n = v => Math.round(v * 10) / 10;
  const pts = arr => arr.map(p => n(p[0]) + ',' + n(p[1])).join(' ');
  const LIMBS = {
    legN: ['hip', L.thigh, L.shin, 'kneeN', 'ankleN', 'toeN'],
    legF: ['hip', L.thigh, L.shin, 'kneeF', 'ankleF', 'toeF'],
    armN: ['sh', L.uarm, L.farm, 'elbowN', 'handN'],
    armF: ['sh', L.uarm, L.farm, 'elbowF', 'handF'],
  };
  const FRONT_OFF = { legN: 6, legF: -6, armN: 10, armF: -10 };

  // two-bone reach: root a towards target b; bend +1 puts the middle joint on the right of a→b
  function reach(a, b, l1, l2, bend) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const d0 = Math.hypot(dx, dy) || 0.001;
    const d = Math.min(d0, l1 + l2 - 0.01);
    const ux = dx / d0, uy = dy / d0;
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return [[a[0] + ux * x + uy * h * bend, a[1] + uy * x - ux * h * bend], [a[0] + ux * d, a[1] + uy * d]];
  }

  function joints(s) {
    const J = { hip: [0, 0] };
    const t = s.t || 0;
    J.neck = go(J.hip, t, L.torso);
    J.sh = go(J.hip, t, L.torso - 2);
    J.head = go(J.neck, s.hd == null ? t : s.hd, L.head);
    const later = [];
    for (const k of Object.keys(LIMBS)) {
      const [root, l1, l2, mid, end, toe] = LIMBS[k];
      const off = s.front ? FRONT_OFF[k] : 0;
      J['root' + k] = [J[root][0] + off, J[root][1]];
      const v = s[k] || [180, 180];
      if (Array.isArray(v)) {
        J[mid] = go(J['root' + k], v[0], l1);
        J[end] = go(J[mid], v[1] == null ? v[0] : v[1], l2);
        if (toe && v[2] !== null) J[toe] = go(J[end], v[2] == null ? 100 : v[2], L.foot);
      } else later.push(k);
    }
    if (s.at) {
      const [name, x, y] = s.at, o = J[name], dx = x - o[0], dy = y - o[1];
      for (const k in J) J[k] = [J[k][0] + dx, J[k][1] + dy];
    }
    for (const k of later) {
      const [, l1, l2, mid, end, toe] = LIMBS[k], v = s[k];
      [J[mid], J[end]] = reach(J['root' + k], v.to, l1, l2, v.bend || 1);
      if (toe && v.ft !== null) J[toe] = go(J[end], v.ft == null ? 100 : v.ft, L.foot);
    }
    return J;
  }

  function dumbbell(c, a) {
    return `<g class="f-db" transform="translate(${n(c[0])} ${n(c[1])}) rotate(${a || 0})"><rect x="-7" y="-1.1" width="14" height="2.2" rx="1"/><rect x="-9.5" y="-4.6" width="4.2" height="9.2" rx="1.3"/><rect x="5.3" y="-4.6" width="4.2" height="9.2" rx="1.3"/></g>`;
  }

  function arrow(p0, ctrl, p1, both) {
    const head = (tip, from) => {
      const dx = tip[0] - from[0], dy = tip[1] - from[1], d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d, b = [tip[0] - ux * 5.5, tip[1] - uy * 5.5];
      return `<polygon class="f-head" points="${pts([tip, [b[0] - uy * 3.4, b[1] + ux * 3.4], [b[0] + uy * 3.4, b[1] - ux * 3.4]])}"/>`;
    };
    const trim = (tip, from) => {
      const dx = tip[0] - from[0], dy = tip[1] - from[1], d = Math.hypot(dx, dy) || 1;
      return [tip[0] - dx / d * 4, tip[1] - dy / d * 4];
    };
    const c = ctrl || p0;
    const s = both ? trim(p0, ctrl || p1) : p0, e = trim(p1, c);
    const d = ctrl ? `M${n(s[0])} ${n(s[1])}Q${n(ctrl[0])} ${n(ctrl[1])} ${n(e[0])} ${n(e[1])}` : `M${n(s[0])} ${n(s[1])}L${n(e[0])} ${n(e[1])}`;
    return `<path class="f-arrow" d="${d}"/>` + head(p1, c) + (both ? head(p0, ctrl || p1) : '');
  }

  function frame(s, bare) {
    if (s.raw) return s.raw;
    const J = joints(s);
    const P = p => typeof p === 'string' ? J[p] : typeof p[0] === 'string' ? [J[p[0]][0] + (p[1] || 0), J[p[0]][1] + (p[2] || 0)] : p;
    const back = [], front = [];
    for (const q of s.p || []) {
      const [kind, a, b, c] = q;
      if (kind === 'box') back.push(`<rect class="f-kit" x="${a}" y="${b}" width="${c}" height="${q[4]}" rx="1.5"/>`);
      else if (kind === 'door') back.push(`<rect class="f-kit" x="${a}" y="${b}" width="6" height="${FLOOR - b}" rx="1"/>`);
      else if (kind === 'db') front.push(dumbbell(P(a), b));
      else if (kind === 'dbEnd') { const c0 = P(a); front.push(`<rect class="f-db" x="${n(c0[0] - 4.6)}" y="${n(c0[1] - 4.6)}" width="9.2" height="9.2" rx="2.5"/>`); }
      else if (kind === 'band') front.unshift(`<polyline class="f-band" points="${pts([P(a), P(b)])}"/>`);
      else if (bare && kind.startsWith('arrow')) continue;
      else if (kind === 'arrow') front.push(c ? arrow(P(a), P(b), P(c)) : arrow(P(a), null, P(b)));
      else if (kind === 'arrow2') front.push(arrow(P(a), null, P(b), true));
    }
    const leg = k => [J['rootleg' + k], J['knee' + k], J['ankle' + k], J['toe' + k]].filter(Boolean);
    const arm = k => [J['rootarm' + k], J['elbow' + k], J['hand' + k]];
    const line = (p, far) => `<polyline class="f-limb${far ? ' f-far' : ''}" points="${pts(p)}"/>`;
    const far = !(s.front || s.even);
    const torso = s.front
      ? line([J.rootlegF, J.hip, J.rootlegN]) + line([J.hip, J.neck]) + line([J.rootarmF, J.sh, J.rootarmN])
      : line([J.hip, J.neck]);
    return [
      s.floor === false ? '' : `<line class="f-floor" x1="${bare ? -60 : 2}" y1="${FLOOR}" x2="${bare ? W + 60 : W - 2}" y2="${FLOOR}"/>`,
      ...back,
      line(arm('F'), far), line(leg('F'), far),
      torso,
      `<circle class="f-head-c" cx="${n(J.head[0])}" cy="${n(J.head[1])}" r="${L.r}"/>`,
      line(leg('N')), line(arm('N')),
      ...front,
    ].join('');
  }

  // area the figure and its kit cover, for cropping thumbnails
  function bounds(s) {
    if (s.raw) return [0, 26, 112, 80];
    const J = joints(s);
    const xs = [], ys = [];
    for (const k in J) { xs.push(J[k][0]); ys.push(J[k][1]); }
    xs.push(J.head[0] - L.r, J.head[0] + L.r); ys.push(J.head[1] - L.r);
    for (const q of s.p || []) if (q[0] === 'box') { xs.push(q[1], q[1] + q[3]); ys.push(q[2]); }
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(FLOOR, ...ys)];
  }

  function svg(frames, label) {
    const w = frames.length * W + (frames.length - 1) * GAP;
    let body = '';
    frames.forEach((f, i) => {
      const ox = i * (W + GAP);
      if (i) body += `<path class="f-step" d="M${ox - GAP / 2 - 2.5} ${50}l5 6-5 6"/>`;
      body += `<g transform="translate(${ox} 0)">${frame(f)}</g>`;
    });
    // 260 units is two frames; scale single frames to match so every drawing is the same size
    return `<svg class="fig" viewBox="0 ${TOP} ${w} ${H}" style="width:${n(w / (2 * W + GAP) * 100)}%" role="img" aria-label="${label}">${body}</svg>`;
  }

  return {
    arrow: (a, b, c) => c ? arrow(a, b, c) : arrow(a, null, b),
    // main drawing for an exercise, or 'alt' for the routine's no-band alternative
    html(id, which) {
      const def = FIGURES[id] && (which === 'alt' ? FIGURES[id].alt : FIGURES[id]);
      if (!def) return '';
      const ex = EXERCISES[id];
      const label = def.frames.length > 1 ? `${ex.name}: start and finish positions` : `${ex.name} position`;
      return `<figure class="fig-wrap">${svg(def.frames, label)}${def.view ? `<figcaption>${def.view}</figcaption>` : ''}</figure>`;
    },
    // small single picture (the finish position) for lists
    thumb(id) {
      const def = FIGURES[id];
      if (!def) return '';
      const f = def.frames[def.thumb == null ? def.frames.length - 1 : def.thumb];
      // crop to the figure, padded, at the thumbnail's 40:44 shape, keeping the floor at the bottom
      let [x0, y0, x1, y1] = bounds(f);
      x0 -= 6; x1 += 6; y0 -= 6; y1 += 4;
      let w = x1 - x0, h = y1 - y0;
      const ratio = 40 / 44;
      if (w / h > ratio) { const nh = w / ratio; y0 -= nh - h; h = nh; }
      else { const nw = h * ratio; x0 -= (nw - w) / 2; w = nw; }
      return `<svg class="fig thumb" viewBox="${n(x0)} ${n(y0)} ${n(w)} ${n(h)}" aria-hidden="true">${frame(f, true)}</svg>`;
    },
  };
})();

/* ---------- the drawings ---------- */

const STAND = x => ['ankleN', x, 104];

// person seen from above, facing down the page; anchor post on the left
function fromAbove({ arms, band, arrows }) {
  const post = '<rect class="f-kit" x="4" y="44" width="10" height="12" rx="1.5"/>';
  const limb = p => `<polyline class="f-limb" points="${p.map(q => q.join(',')).join(' ')}"/>`;
  return post + '<ellipse class="f-body" cx="74" cy="42" rx="17" ry="7"/>' +
    (band ? `<polyline class="f-band" points="14,50 ${band.join(',')}"/>` : '') +
    arms.map(limb).join('') +
    limb([[58, 40], [90, 40]]) +
    '<circle class="f-head-c" cx="74" cy="39" r="7.5"/><circle class="f-nose" cx="74" cy="45.5" r="1.6"/>' +
    (arrows || []).map(a => a).join('');
}

const FIGURES = {
  goblet: { frames: [
    { at: STAND(54), armN: [160, 25], armF: [160, 25], p: [['db', ['handN', 1, 3], 90]] },
    { at: STAND(54), t: 30, hd: 15, legN: [95, 200], legF: [95, 200], armN: [165, 35], armF: [165, 35],
      p: [['db', ['handN', 1, 3], 90], ['arrow', ['hip', -13, -22], ['hip', -13, -4]]] },
  ] },
  splitsquat: { frames: [
    { at: ['hip', 46, 67], legN: { to: [70, 104], bend: 1 }, legF: { to: [16, 99.5], bend: 1, ft: 150 }, p: [['db', 'handN']] },
    { at: ['hip', 47, 82], legN: [90, 180], legF: [205, 280, 160],
      p: [['db', 'handN'], ['arrow', ['hip', -14, -24], ['hip', -14, -6]]] },
  ] },
  slrdl: { frames: [
    { at: STAND(60), legF: [195, 230, 140], p: [['db', 'handF']] },
    { at: STAND(60), t: 80, hd: 82, legN: [170, 185], legF: [262, 262, 180],
      p: [['db', 'handF'], ['arrow', ['hip', 4, -36], ['hip', 30, -36], ['hip', 37, -14]]] },
  ] },
  bridge: { frames: [
    { at: ['neck', 26, 102], t: 270, hd: 272, legN: [45, 146.3, 95], legF: [45, 146.3, 95], armN: [95, 90], armF: [95, 90] },
    { at: ['neck', 26, 102], t: 250, hd: 272, legN: [70, 156.7, 95], legF: [70, 156.7, 95], armN: [95, 90], armF: [95, 90],
      p: [['arrow', ['hip', 0, -5], ['hip', 0, -20]]] },
  ] },
  calfstraight: { frames: [
    { at: ['toeN', 60, 86], legN: [180, 180, 50], legF: [180, 180, 50], p: [['box', 55, 88, 63, 20]] },
    { at: ['toeN', 60, 86], legN: [180, 180, 160], legF: [180, 180, 160],
      p: [['box', 55, 88, 63, 20], ['arrow', ['ankleN', -10, 10], ['ankleN', -10, -6]]] },
  ] },
  calfbent: { frames: [
    { at: STAND(55), t: 10, legN: [160, 195, 95], legF: [160, 195, 95] },
    { at: ['toeN', 62.97, 104.7], t: 10, legN: [160, 195, 150], legF: [160, 195, 150],
      p: [['arrow', ['ankleN', -10, 10], ['ankleN', -10, -6]]] },
  ] },
  sideplank: { view: 'Seen from the front', frames: [
    { even: true, at: ['ankleN', 14, 105.5], t: 78, hd: 80, legN: [258, 258, null], legF: [258, 258, null], armN: [180, 90], armF: [300, 200],
      p: [['arrow', ['hip', 0, 11], ['hip', 0, 1]]] },
  ] },
  deadbug: { frames: [
    { at: ['hip', 62, 101], t: 270, hd: 272, legN: [0, 90, 15], legF: [0, 90, 15], armN: [0, 0], armF: [0, 0] },
    { at: ['hip', 62, 101], t: 270, hd: 272, legN: [83, 83, 10], legF: [0, 90, 15], armN: [0, 0], armF: [280, 280],
      p: [['arrow', [92, 70], [109, 72], [112, 85]], ['arrow', [28, 66], [9, 68], [7, 84]]] },
  ] },
  pallof: {
    view: 'Seen from above. The band pulls sideways; don\'t let it turn you',
    frames: [
      { floor: false, raw: fromAbove({ band: [74, 52], arms: [[[60, 40], [61, 53], [72, 52]], [[88, 40], [87, 53], [76, 52]]] }) },
      { floor: false, raw: fromAbove({ band: [74, 74], arms: [[[60, 40], [66, 57], [73, 74]], [[88, 40], [82, 57], [75, 74]]],
        arrows: [FIG.arrow([98, 52], [98, 74])] }) },
    ],
    alt: { frames: [
      { at: ['hip', 48, 82], t: 77.6, hd: 82, legN: [180, 270, 265], legF: [180, 270, 265] },
      { at: ['hip', 48, 82], t: 77.6, hd: 82, legN: [268, 268, 180], legF: [180, 270, 265], armF: [82, 82] },
    ] },
  },
  pushup: { frames: [
    { at: ['handN', 84, 105], t: 70, hd: 72, legN: [250, 250, 155], legF: [250, 250, 155] },
    { at: ['ankleN', 15.4, 101], t: 86, hd: 88, legN: [266, 266, 176], legF: [266, 266, 176],
      armN: { to: [84, 105], bend: -1 }, armF: { to: [84, 105], bend: -1 },
      p: [['arrow', ['neck', -2, -22], ['neck', -2, -8]]] },
  ] },
  row: { frames: [
    { at: ['hip', 42, 61], t: 85, hd: 100, legN: { to: [40, 104], bend: 1 }, legF: [180, 270, 265], armF: { to: [72, 84], bend: -1 },
      p: [['box', 10, 86, 70, 22], ['db', 'handN']] },
    { at: ['hip', 42, 61], t: 85, hd: 100, legN: { to: [40, 104], bend: 1 }, legF: [180, 270, 265], armF: { to: [72, 84], bend: -1 }, armN: [290, 180],
      p: [['box', 10, 86, 70, 22], ['db', 'handN'], ['arrow', ['handN', 0, 25], ['handN', 0, 9]]] },
  ] },
  ohpress: { frames: [
    { at: ['kneeN', 54, 105], legN: [180, 270, 265], legF: [90, 180], armN: [170, 5], p: [['db', 'handN']] },
    { at: ['kneeN', 54, 105], legN: [180, 270, 265], legF: [90, 180], armN: [2, 0],
      p: [['db', 'handN'], ['arrow', ['handN', 12, 24], ['handN', 12, 8]]] },
  ] },
  pulldown: {
    frames: [
      { at: ['kneeN', 52, 105], t: 356, legN: [180, 270, 265], legF: [180, 270, 265], armN: [22, 22], armF: [22, 22],
        p: [['door', 100, -10], ['band', [101, -4], 'handN']] },
      { at: ['kneeN', 52, 105], t: 356, legN: [180, 270, 265], legF: [180, 270, 265], armN: [195, 22], armF: [195, 22],
        p: [['door', 100, -10], ['band', [101, -4], 'handN'], ['arrow', ['elbowN', -10, -18], ['elbowN', -10, -2]]] },
    ],
    alt: { frames: [
      { at: ['neck', 42, 79], t: 293, hd: 260, legN: { to: [96, 104], bend: 1 }, legF: { to: [96, 104], bend: 1 }, armN: [0, 0], armF: [0, 0],
        p: [['box', 26, 83, 30, 25], ['db', ['handN', 0, -2], 90]] },
      { at: ['neck', 42, 79], t: 293, hd: 260, legN: { to: [96, 104], bend: 1 }, legF: { to: [96, 104], bend: 1 }, armN: [300, 285], armF: [300, 285],
        p: [['box', 26, 83, 30, 25], ['db', ['handN', -2, 0], 15], ['arrow', [48, 44], [24, 44], [16, 60]]] },
    ] },
  },
  carry: { frames: [
    { at: STAND(66), legN: [160, 175], legF: [200, 215, 150], armF: [165, 150], p: [['db', 'handN'], ['arrow', [86, 40], [112, 40]]] },
  ] },
  extrot: {
    view: 'Seen from above, band in the hand furthest from the anchor',
    frames: [
      { floor: false, raw: fromAbove({ band: [80, 58], arms: [[[60, 40], [59, 47]], [[88, 40], [90, 47], [80, 58]]] }) },
      { floor: false, raw: fromAbove({ band: [103, 57], arms: [[[60, 40], [59, 47]], [[88, 40], [90, 47], [103, 57]]],
        arrows: [FIG.arrow([80, 66], [94, 72], [106, 64])] }) },
    ],
    alt: { view: 'Lying on your side, seen from the front', frames: [
      { even: true, at: ['hip', 50, 90], t: 90, hd: 92, legN: [235, 270, 250], legF: [235, 270, 250], armF: [160, 90], armN: [270, 150], p: [['dbEnd', 'handN']] },
      { even: true, at: ['hip', 50, 90], t: 90, hd: 92, legN: [235, 270, 250], legF: [235, 270, 250], armF: [160, 90], armN: [270, 0],
        p: [['dbEnd', 'handN'], ['arrow', [76, 98], [86, 84], [76, 72]]] },
    ] },
  },
  pogo: { frames: [
    { at: ['toeN', 62, 106], legN: [166, 194, 135], legF: [166, 194, 135], armN: [195, 145], armF: [195, 145] },
    { at: ['toeN', 62, 90], legN: [177, 181, 160], legF: [177, 181, 160], armN: [190, 150], armF: [190, 150],
      p: [['arrow2', [44, 106], [44, 80]]] },
  ] },
  skipping: { frames: [
    { at: ['toeF', 52, 106], legN: [95, 180, 115], legF: [185, 182, 140], armN: [215, 150], armF: [150, 60], p: [['arrow', [88, 34], [112, 34]]] },
  ] },
  bounds: { frames: [
    { at: ['hip', 58, 58], t: 12, legN: [110, 170, 120], legF: [215, 240, 200], armN: [210, 160], armF: [140, 70], p: [['arrow', [90, 30], [114, 30]]] },
  ] },
  rfess: { frames: [
    { at: ['hip', 54, 64], t: 8, legN: { to: [73, 104], bend: 1 }, legF: { to: [28.9, 84], bend: 1, ft: 268 },
      p: [['box', 2, 86, 32, 22], ['db', 'handN']] },
    { at: ['hip', 50, 82], t: 8, legN: [90, 180], legF: [205, 328.8, 268],
      p: [['box', 2, 86, 32, 22], ['db', 'handN'], ['arrow', ['hip', -13, -26], ['hip', -13, -9]]] },
  ] },
  stepup: { frames: [
    { at: ['hip', 50, 62], t: 14, legN: { to: [74, 84], bend: 1 }, legF: { to: [42, 104], bend: 1 }, p: [['box', 64, 88, 50, 20], ['db', 'handN']] },
    { at: ['ankleN', 74, 84], legF: [188, 215, 140], p: [['box', 64, 88, 50, 20], ['db', 'handN'], ['arrow', ['hip', -14, 16], ['hip', -14, -2]]] },
  ] },
  stepdown: { frames: [
    { at: ['ankleN', 44, 92], legF: [150, 170, 100], armN: [130, 110], armF: [130, 110], p: [['box', 14, 96, 42, 12]] },
    { at: ['hip', 40, 64], t: 22, legN: { to: [44, 92], bend: 1 }, legF: { to: [58, 104], bend: 1, ft: 60 }, armN: [120, 100], armF: [120, 100],
      p: [['box', 14, 96, 42, 12], ['arrow', ['ankleF', 9, -20], ['ankleF', 9, -5]]] },
  ] },
  bandwalk: { view: 'Seen from the front, band above the knees', frames: [
    { front: true, at: ['hip', 60, 64], legN: { to: [70, 104], bend: 1, ft: 120 }, legF: { to: [50, 104], bend: -1, ft: 240 },
      armN: { to: [69, 62], bend: 1 }, armF: { to: [51, 62], bend: -1 }, p: [['band', 'kneeN', 'kneeF']] },
    { front: true, at: ['hip', 64, 64], legN: { to: [84, 104], bend: 1, ft: 120 }, legF: { to: [46, 104], bend: -1, ft: 240 },
      armN: { to: [73, 62], bend: 1 }, armF: { to: [55, 62], bend: -1 }, p: [['band', 'kneeN', 'kneeF'], ['arrow', [94, 92], [114, 92]]] },
  ] },
  slbalance: { frames: [
    { at: STAND(60), legF: [130, 190, 120], armN: [188, 175], armF: [172, 185] },
  ] },
  farmer: { frames: [
    { at: STAND(66), legN: [160, 175], legF: [200, 215, 150], armF: [193, 190], p: [['db', 'handF'], ['db', 'handN'], ['arrow', [86, 40], [112, 40]]] },
  ] },
};
