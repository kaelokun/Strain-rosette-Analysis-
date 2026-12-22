(function () {
  'use strict';
  const M = window.Mechanics, $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180;
  const C = { ink: '#18212b', mute: '#8794a3', blue: '#1259a7', hot: '#c2410c', shear: '#7c3aed', green: '#15803d' };
  const fmt = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);

  function el(svg, tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    svg.appendChild(e);
    return e;
  }
  const line = (s, x1, y1, x2, y2, color, extra) =>
    el(s, 'line', Object.assign({ x1, y1, x2, y2, stroke: color, 'stroke-width': 1.5 }, extra));
  const label = (s, x, y, text, color = C.ink, anchor = 'middle') =>
    el(s, 'text', { x, y, 'text-anchor': anchor, style: 'fill:' + color }, text);
  function arrow(s, x1, y1, x2, y2, color) {
    line(s, x1, y1, x2, y2, color, { 'stroke-width': 2.5 });
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = d => `${x2 - 9 * Math.cos(a + d)},${y2 - 9 * Math.sin(a + d)}`;
    el(s, 'polygon', { points: `${x2},${y2} ${p(0.45)} ${p(-0.45)}`, fill: color });
  }
  const table = rows => '<table>' + rows.map(r =>
    `<tr><td>${r[0]}</td><td class="num">${r[1]}</td></tr>`).join('') + '</table>';

  /* ---------- Mohr's circle: shear axis positive DOWNWARD ---------- */
  // points: [{n, s, name, color, dash}], returns the pixel mapping for dragging
  function drawMohr(svg, p, points, xName, yName, unit, arc) {
    svg.textContent = '';
    const W = 520, H = 440, cx = W / 2, cy = H / 2;
    const scale = 150 / (p.R || Math.max(1, Math.abs(p.center)));
    const X = v => cx + (v - p.center) * scale, Y = s => cy + s * scale;
    // vertical axis sits at zero normal value when visible, else at the left edge
    const zero = X(0), axisX = zero > 30 && zero < W - 30 ? zero : 30;
    arrow(svg, 10, cy, W - 12, cy, C.mute);
    arrow(svg, axisX, 20, axisX, H - 24, C.mute);
    label(svg, W - 8, cy - 8, `${xName} (${unit})`, C.ink, 'end');
    label(svg, axisX + 6, H - 8, `+${yName} (${unit})`, C.ink, 'start');
    if (axisX !== zero) label(svg, axisX, 14, 'axis offset from 0', C.mute, 'start');
    el(svg, 'circle', { cx: X(p.center), cy, r: p.R * scale, fill: '#1259a710', stroke: C.blue, 'stroke-width': 2 });
    const dot = (v, s, color) => el(svg, 'circle', { cx: X(v), cy: Y(s), r: 5, fill: color });
    dot(p.center, 0, C.ink); label(svg, X(p.center), cy + 16, `C ${fmt(p.center)}`);
    dot(p.p1, 0, C.hot); label(svg, X(p.p1) + 6, cy - 8, `1: ${fmt(p.p1)}`, C.hot, 'start');
    dot(p.p2, 0, C.hot); label(svg, X(p.p2) - 6, cy - 8, `2: ${fmt(p.p2)}`, C.hot, 'end');
    dot(p.center, p.R, C.shear); label(svg, X(p.center), Y(p.R) + 16, `max ${yName} = ${fmt(p.R)}`, C.shear);
    dot(p.center, -p.R, C.shear);
    for (const q of points) {
      line(svg, X(p.center), cy, X(q.n), Y(q.s), q.color, q.dash ? { 'stroke-dasharray': '5 4' } : {});
      dot(q.n, q.s, q.color);
      const right = X(q.n) >= X(p.center);
      label(svg, X(q.n) + (right ? 8 : -8), Y(q.s) + (q.s >= 0 ? 14 : -8),
        `${q.name} (${fmt(q.n, 1)}, ${fmt(q.s, 1)})`, q.color, right ? 'start' : 'end');
    }
    if (arc && p.R > 0) { // arc showing 2θ, CCW on screen for θ > 0
      const start = Math.atan2(-arc.s0, arc.n0 - p.center), sweep = 2 * arc.theta * RAD, r = 34;
      let d = '';
      for (let i = 0; i <= 60; i++) {
        const a = start + sweep * i / 60;
        d += `${i ? 'L' : 'M'}${X(p.center) + r * Math.cos(a)},${cy - r * Math.sin(a)}`;
      }
      el(svg, 'path', { d, fill: 'none', stroke: C.hot, 'stroke-width': 1.5 });
      const mid = start + sweep / 2;
      label(svg, X(p.center) + 56 * Math.cos(mid), cy - 56 * Math.sin(mid), `2θ = ${fmt(2 * arc.theta, 1)}°`, C.hot);
    }
    return { X, Y };
  }

  /* ---------- Stress element ---------- */
  function drawElement(svg, st, theta) {
    svg.textContent = '';
    const cx = 220, cy = 220, a = 70, c = Math.cos(theta * RAD), s = Math.sin(theta * RAD);
    // local (u along n, v along t, y up) -> screen
    const P = (u, v) => [cx + u * c - v * s, cy - (u * s + v * c)];
    arrow(svg, 20, 420, 75, 420, C.mute); label(svg, 84, 424, 'x', C.mute);
    arrow(svg, 20, 420, 20, 365, C.mute); label(svg, 20, 357, 'y', C.mute);
    el(svg, 'rect', { x: cx - a, y: cy - a, width: 2 * a, height: 2 * a, fill: 'none', stroke: C.mute, 'stroke-dasharray': '4 4' });
    el(svg, 'polygon', { points: [P(a, a), P(-a, a), P(-a, -a), P(a, -a)].join(' '), fill: '#1259a718', stroke: C.blue, 'stroke-width': 2 });
    line(svg, cx, cy, ...P(a * 0.8, 0), C.hot); label(svg, ...P(a * 0.55, 13), 'n', C.hot);
    line(svg, cx, cy, cx + 55, cy, C.mute);
    label(svg, cx, cy + 30, `θ = ${fmt(theta, 2)}°`, C.hot);
    const zero = v => Math.abs(v) < 0.005;
    const normal = (val, du, dv) => {
      if (zero(val)) return;
      const near = P(du * (a + 14), dv * (a + 14)), far = P(du * (a + 70), dv * (a + 70));
      if (val > 0) arrow(svg, ...near, ...far, C.hot); else arrow(svg, ...far, ...near, C.hot);
    };
    normal(st.n, 1, 0); normal(st.n, -1, 0); normal(st.t, 0, 1); normal(st.t, 0, -1);
    if (!zero(st.nt)) {
      const k = Math.sign(st.nt), h = a * 0.7, o = a + 8;
      arrow(svg, ...P(o, -k * h), ...P(o, k * h), C.shear);     // +n face
      arrow(svg, ...P(-o, k * h), ...P(-o, -k * h), C.shear);   // -n face
      arrow(svg, ...P(-k * h, o), ...P(k * h, o), C.shear);     // +t face
      arrow(svg, ...P(k * h, -o), ...P(-k * h, -o), C.shear);   // -t face
    }
    label(svg, ...P(a + 88, 0), `σn ${fmt(Math.abs(st.n))}`, C.hot);
    label(svg, ...P(0, a + 84), `σt ${fmt(Math.abs(st.t))}`, C.hot);
    if (!zero(st.nt)) label(svg, ...P(a + 24, a + 24), `τ ${fmt(Math.abs(st.nt))}`, C.shear);
    label(svg, 430, 20, `σn=${fmt(st.n)}  σt=${fmt(st.t)}  τnt=${fmt(st.nt)} MPa`, C.ink, 'end');
  }

  function read(ids, errId) {
    const v = {};
    for (const id of ids) {
      const raw = $(id).value.trim();
      v[id] = Number(raw);
      if (raw === '' || !Number.isFinite(v[id])) { $(errId).textContent = 'Enter a number in every field. Results below are from the last valid input.'; return null; }
    }
    $(errId).textContent = '';
    return v;
  }

  /* ---------- Stress tab ---------- */
  let state, map;
  function updateStress() {
    const v = read(['sx', 'sy', 'txy', 'theta'], 'sErr');
    if (!v) return;
    state = M.analyzeStress(v.sx, v.sy, v.txy, v.theta);
    const r = state;
    $('slider').value = M.wrap(v.theta);
    const dir = a => r.isotropic ? 'any direction' : fmt(a) + '°';
    $('sOut').innerHTML = table([
      ['Principal stress σ1', fmt(r.p1) + ' MPa'], ['Direction θp1', dir(r.theta1)],
      ['Principal stress σ2', fmt(r.p2) + ' MPa'], ['Direction θp2', dir(r.theta2)],
      ['Max in-plane shear τmax', fmt(r.tauMax) + ' MPa'], ['Plane of +τmax, θs', dir(r.thetaS)],
      ['Normal stress on max shear planes', fmt(r.center) + ' MPa'],
      ['Absolute max shear (σ3 = 0)', fmt(r.tauAbsMax) + ' MPa'],
      [`σn on plane θ = ${fmt(v.theta)}°`, fmt(r.sn) + ' MPa'],
      ['τnt on that plane', fmt(r.tn) + ' MPa'],
      ['σt on perpendicular plane', fmt(r.st) + ' MPa']]);
    map = drawMohr($('mohr'), r, [
      { n: r.sx, s: r.txy, name: 'x', color: C.mute, dash: true },
      { n: r.sy, s: -r.txy, name: 'y', color: C.mute, dash: true },
      { n: r.sn, s: r.tn, name: 'X', color: C.hot }
    ], 'σ', 'τ', 'MPa', { n0: r.sx, s0: r.txy, theta: M.wrap(v.theta) });
    drawElement($('element'), { n: r.sn, t: r.st, nt: r.tn }, v.theta);
  }
  const setTheta = a => { $('theta').value = Math.round(a * 1000) / 1000; updateStress(); };
  ['sx', 'sy', 'txy', 'theta'].forEach(id => $(id).addEventListener('input', updateStress));
  $('slider').addEventListener('input', e => setTheta(Number(e.target.value)));
  $('goP').onclick = () => setTheta(state.theta1);
  $('goS').onclick = () => setTheta(state.thetaS);
  $('go0').onclick = () => setTheta(0);

  // Drag on the circle: pointer angle from centre = angle of point X = 2θ from point x.
  function drag(e) {
    if (!state || state.R === 0) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform($('mohr').getScreenCTM().inverse());
    const pointer = Math.atan2(map.Y(0) - pt.y, pt.x - map.X(state.center));
    const start = Math.atan2(-state.txy, state.sx - state.center);
    setTheta(Math.round(M.wrap((pointer - start) / (2 * RAD)) * 10) / 10);
  }
  $('mohr').addEventListener('pointerdown', e => { $('mohr').setPointerCapture(e.pointerId); drag(e); });
  $('mohr').addEventListener('pointermove', e => { if (e.buttons) drag(e); });

  /* ---------- Rosette tab ---------- */
  const angles = () => $('type').value === 'delta' ? [0, 60, 120] : [0, 45, 90];
  function drawGauges(theta1, isotropic) {
    const s = $('gauges'); s.textContent = '';
    const cx = 180, cy = 200;
    const end = (a, r) => [cx + r * Math.cos(a * RAD), cy - r * Math.sin(a * RAD)];
    angles().forEach((a, i) => {
      line(s, cx, cy, ...end(a, 120), C.mute);
      line(s, ...end(a, 50), ...end(a, 110), C.blue, { 'stroke-width': 12 });
      label(s, ...end(a, 140), `${'abc'[i]} ${a}°`, C.blue);
    });
    if (!isotropic) {
      line(s, ...end(theta1 + 180, 45), ...end(theta1, 165), C.hot, { 'stroke-dasharray': '6 4', 'stroke-width': 2 });
      label(s, 180, 250, `dashed: ε1 direction, ${fmt(theta1)}° from gauge a`, C.hot);
    }
  }
  function updateRosette() {
    const type = $('type').value, [, b, c] = angles();
    $('lb').textContent = `εb at ${b}° (µε)`; $('lc').textContent = `εc at ${c}° (µε)`;
    const v = read(['ea', 'eb', 'ec', 'E', 'nu'], 'rErr');
    if (!v) return;
    let r;
    try { r = M.analyzeRosette(type, v.ea, v.eb, v.ec, v.E, v.nu); }
    catch (err) { $('rErr').textContent = err.message + ' Results below are from the last valid input.'; return; }
    const dir = a => r.isotropic ? 'any direction' : fmt(a) + '°';
    $('rOut').innerHTML = '<b>Strain components</b>' + table([
      ['Normal strain εx', fmt(r.ex) + ' µε'], ['Normal strain εy', fmt(r.ey) + ' µε'],
      ['Engineering shear strain γxy', fmt(r.gxy) + ' µε']]) +
      '<b>Principal strains</b>' + table([
      ['ε1', fmt(r.e1) + ' µε'], ['Direction θp1', dir(r.theta1)],
      ['ε2', fmt(r.e2) + ' µε'], ['Direction θp2', dir(r.theta2)],
      ['Max in-plane engineering shear γmax', fmt(r.gmax) + ' µε'],
      ['Out-of-plane strain ε3', fmt(r.e3) + ' µε']]) +
      '<b>Stresses (plane stress)</b>' + table([
      ['σ1', fmt(r.s1) + ' MPa'], ['σ2', fmt(r.s2) + ' MPa'],
      ['σx', fmt(r.sx) + ' MPa'], ['σy', fmt(r.sy) + ' MPa'], ['τxy', fmt(r.txy) + ' MPa'],
      ['Shear modulus G', fmt(r.G) + ' GPa']]);
    const p = M.principal(r.ex, r.ey, r.gxy / 2);
    const gauge = angles().map((a, i) => {
      const t = M.rotate(r.ex, r.ey, r.gxy / 2, a);
      return { n: t.n, s: t.nt, name: 'ABC'[i], color: C.green };
    });
    drawMohr($('mohrE'), p, gauge, 'ε', 'γ/2', 'µε');
    drawElement($('elementR'), { n: r.s1, t: r.s2, nt: 0 }, r.theta1);
    drawGauges(r.theta1, r.isotropic);
  }
  ['type', 'ea', 'eb', 'ec', 'E', 'nu'].forEach(id => $(id).addEventListener('input', updateRosette));

  /* ---------- Validation tab ---------- */
  const names = { p1: 'σ1 (MPa)', p2: 'σ2 (MPa)', theta1: 'θp1 (°)', tauMax: 'τmax (MPa)', thetaS: 'θs (°)', sn: 'σn (MPa)', st: 'σt (MPa)', tn: 'τnt (MPa)',
    ex: 'εx (µε)', ey: 'εy (µε)', gxy: 'γxy (µε)', e1: 'ε1 (µε)', e2: 'ε2 (µε)', sx: 'σx (MPa)', sy: 'σy (MPa)', txy: 'τxy (MPa)', s1: 'σ1 (MPa)', s2: 'σ2 (MPa)' };
  function buildValidation() {
    for (const k of window.CASES) {
      const i = k.input;
      const r = k.kind === 'stress' ? M.analyzeStress(i.sx, i.sy, i.txy, i.theta)
        : M.analyzeRosette(i.type, i.ea, i.eb, i.ec, i.E, i.nu);
      const div = document.createElement('div');
      div.innerHTML = `<h2>${k.id}. ${k.title}</h2><p class="note">${Object.entries(i).map(([a, b]) => a + ' = ' + b).join(', ')}</p>
        <table><tr><th>Quantity</th><th>Hand calculation</th><th>Application</th><th>Result</th></tr>${Object.entries(k.expected).map(([q, want]) => {
          const ok = Math.abs(r[q] - want) <= 0.001;
          return `<tr><td>${names[q]}</td><td class="num">${fmt(want, 4)}</td><td class="num">${fmt(r[q], 4)}</td><td class="${ok ? 'pass' : 'fail'}">${ok ? 'Pass' : 'FAIL'}</td></tr>`;
        }).join('')}</table><button>Load ${k.id} into the calculator</button>`;
      div.querySelector('button').onclick = () => {
        for (const [a, b] of Object.entries(i)) $(a).value = b;
        show(k.kind === 'stress' ? 'stress' : 'rosette');
        updateStress(); updateRosette(); window.scrollTo(0, 0);
      };
      $('vOut').appendChild(div);
    }
  }
  function show(tab) {
    document.querySelectorAll('section').forEach(s => s.hidden = s.id !== tab);
    document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  }
  document.querySelectorAll('nav button').forEach(b => b.onclick = () => show(b.dataset.tab));

  updateStress(); updateRosette(); buildValidation();
})();
