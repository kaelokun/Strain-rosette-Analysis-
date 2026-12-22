/* Validation scenarios. "expected" values come from the hand working in docs/VALIDATION.md. */
(function (root) {
  const cases = [
    { id: 'S1', kind: 'stress', title: 'Stress: tension, compression and shear',
      input: { sx: 80, sy: -40, txy: 25, theta: 30 },
      expected: { p1: 85, p2: -45, theta1: 11.3099, tauMax: 65, thetaS: -33.6901, sn: 71.6506, st: -31.6506, tn: -39.4615 } },
    { id: 'S2', kind: 'stress', title: 'Stress: negative shear and negative plane angle',
      input: { sx: -30, sy: 90, txy: -80, theta: -20 },
      expected: { p1: 130, p2: -70, theta1: -63.4349, tauMax: 100, thetaS: 71.5651, sn: 35.4604, st: 24.5396, tn: -99.8508 } },
    { id: 'R1', kind: 'rosette', title: 'Rectangular rosette on steel',
      input: { type: 'rectangular', ea: 400, eb: 300, ec: -200, E: 200, nu: 0.3 },
      expected: { ex: 400, ey: -200, gxy: 400, e1: 460.5551, e2: -260.5551, theta1: 16.8450, sx: 74.7253, sy: -17.5824, txy: 30.7692, s1: 84.0415, s2: -26.8986 } },
    { id: 'D1', kind: 'rosette', title: 'Delta rosette on aluminium',
      input: { type: 'delta', ea: 600, eb: -100, ec: 200, E: 70, nu: 0.33 },
      expected: { ex: 600, ey: -133.3333, gxy: -346.4102, e1: 638.8508, e2: -172.1841, theta1: -12.6434, s1: 45.7214, s2: 3.0351 } }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = cases;
  else root.CASES = cases;
})(this);
