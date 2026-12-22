/* Pure mechanics: no DOM code, so it can be tested with Node.
   Signs: tension +; tau_xy + acts in +y on the +x face; angles CCW from +x, in degrees. */
(function (root) {
  'use strict';
  const RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const EPS = 1e-9;

  // Map a plane angle to (-90, 90]: planes 180 deg apart are the same plane.
  function wrap(a) {
    let r = ((a % 180) + 180) % 180;
    if (r > 90) r -= 180;
    return Math.abs(r) < EPS ? 0 : r;
  }

  // Shared 2D tensor transformation. s = TENSOR shear component.
  function rotate(x, y, s, theta) {
    const c2 = Math.cos(2 * theta * RAD), s2 = Math.sin(2 * theta * RAD);
    const avg = (x + y) / 2, half = (x - y) / 2;
    return {
      n: avg + half * c2 + s * s2,
      t: avg - half * c2 - s * s2,
      nt: -half * s2 + s * c2
    };
  }

  function principal(x, y, s) {
    const center = (x + y) / 2, half = (x - y) / 2;
    const R = Math.hypot(half, s);
    const isotropic = R <= EPS * Math.max(1, Math.abs(x), Math.abs(y));
    // atan2 keeps the correct quadrant, so theta1 always belongs to the LARGER value.
    const theta1 = isotropic ? 0 : wrap(0.5 * Math.atan2(s, half) * DEG);
    return { center, R, p1: center + R, p2: center - R, theta1,
             theta2: wrap(theta1 + 90), isotropic };
  }

  function analyzeStress(sx, sy, txy, theta) {
    const p = principal(sx, sy, txy);
    const plane = rotate(sx, sy, txy, theta);
    return {
      sx, sy, txy, theta, ...p,
      tauMax: p.R,
      thetaS: wrap(p.theta1 - 45),          // plane on which tau = +R
      tauAbsMax: Math.max(p.p1 - p.p2, Math.abs(p.p1), Math.abs(p.p2)) / 2, // sigma3 = 0
      sn: plane.n, st: plane.t, tn: plane.nt
    };
  }

  // Strains in and out in the same unit (microstrain in the app).
  function rosetteComponents(type, ea, eb, ec) {
    if (type === 'rectangular') return { ex: ea, ey: ec, gxy: 2 * eb - ea - ec };
    if (type === 'delta') return {
      ex: ea, ey: (2 * eb + 2 * ec - ea) / 3, gxy: 2 * (eb - ec) / Math.sqrt(3)
    };
    throw new Error('Unknown rosette type: ' + type);
  }

  // E in GPa, strains in microstrain, stresses out in MPa (GPa x 1e-6 = 1e-3 MPa).
  function analyzeRosette(type, ea, eb, ec, E, nu) {
    if (!(E > 0)) throw new Error("Young's modulus must be greater than 0.");
    if (!(nu > -1 && nu <= 0.5)) throw new Error("Poisson's ratio must be in the range -1 < v <= 0.5.");
    const c = rosetteComponents(type, ea, eb, ec);
    const e = principal(c.ex, c.ey, c.gxy / 2);   // note gamma/2
    const k = E * 1e-3 / (1 - nu * nu);
    const G = E / (2 * (1 + nu));
    const sx = k * (c.ex + nu * c.ey);
    const sy = k * (c.ey + nu * c.ex);
    const txy = G * 1e-3 * c.gxy;
    return {
      ...c,
      e1: e.p1, e2: e.p2, theta1: e.theta1, theta2: e.theta2,
      gmax: 2 * e.R, isotropic: e.isotropic,
      e3: -nu / (1 - nu) * (c.ex + c.ey),
      G, sx, sy, txy,
      s1: k * (e.p1 + nu * e.p2),
      s2: k * (e.p2 + nu * e.p1)
    };
  }

  const api = { wrap, rotate, principal, analyzeStress, rosetteComponents, analyzeRosette };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Mechanics = api;
})(this);
