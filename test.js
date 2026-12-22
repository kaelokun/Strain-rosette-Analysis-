const M = require('../js/mechanics.js');
const cases = require('../js/cases.js');
let fail = 0, n = 0;
const check = (name, got, want, tol = 1e-3) => {
  n++;
  if (!(Math.abs(got - want) <= tol)) { fail++; console.log(`FAIL ${name}: got ${got}, expected ${want}`); }
};
for (const c of cases) {
  const i = c.input;
  const r = c.kind === 'stress' ? M.analyzeStress(i.sx, i.sy, i.txy, i.theta)
                                : M.analyzeRosette(i.type, i.ea, i.eb, i.ec, i.E, i.nu);
  for (const [k, v] of Object.entries(c.expected)) check(`${c.id}.${k}`, r[k], v);
}
// Round trip: the recovered components must reproduce the three gauge readings.
for (const [type, angles] of [['rectangular', [0, 45, 90]], ['delta', [0, 60, 120]]]) {
  const g = [123, -456, 789];
  const c = M.rosetteComponents(type, ...g);
  angles.forEach((a, k) => check(`${type} gauge ${a}`, M.rotate(c.ex, c.ey, c.gxy / 2, a).n, g[k], 1e-9));
}
// Special states
const h = M.analyzeStress(50, 50, 0, 33);
check('hydrostatic R', h.R, 0); check('hydrostatic flag', Number(h.isotropic), 1);
const s = M.analyzeStress(0, 0, 40, 45);
check('pure shear sn', s.sn, 40); check('pure shear theta1', s.theta1, 45);
const u = M.analyzeStress(0, 100, 0, 0);
check('sy > sx theta1', u.theta1, 90);
check('abs max shear', M.analyzeStress(100, 60, 0, 0).tauAbsMax, 50);
for (const bad of [[0, 0.3], [200, 0.6], [200, -1]]) {
  n++; try { M.analyzeRosette('delta', 1, 2, 3, ...bad); fail++; console.log('FAIL accepted', bad); } catch (e) {}
}
console.log(`${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
