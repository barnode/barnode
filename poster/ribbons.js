// Tapered parallel ribbons, echoing the logo's "S".
// A Catmull-Rom spline through pts is the centre line; each band sits at an offset from it,
// and offset and width shrink to zero at the tips so the bands converge like the logo.
// Band edges are smoothed so tight bends never fold into kinks.
function spline(pts, n) {
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < n; k++) {
    const t = k / n, t2 = t * t, t3 = t2 * t;
    const f = (a, b, c, d) => 0.5 * (2*b + (-a + c)*t + (2*a - 5*b + 4*c - d)*t2 + (-a + 3*b - 3*c + d)*t3);
    out.push([0, 1].map(j => f(P[i-1][j], P[i][j], P[i+1][j], P[i+2][j])));
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function resample(c, step) {
  const out = [c[0]]; let acc = 0;
  for (let i = 1; i < c.length; i++) {
    let [x0, y0] = c[i - 1]; const [x1, y1] = c[i];
    let seg = Math.hypot(x1 - x0, y1 - y0);
    while (acc + seg >= step) {
      const t = (step - acc) / seg;
      x0 += (x1 - x0) * t; y0 += (y1 - y0) * t;
      out.push([x0, y0]); seg = Math.hypot(x1 - x0, y1 - y0); acc = 0;
    }
    acc += seg;
  }
  out.push(c[c.length - 1]);
  return out;
}
function smooth(p, iters) {
  for (let k = 0; k < iters; k++)
    p = p.map((v, i) => i && i < p.length - 1 ? [0, 1].map(j => (p[i-1][j] + 2 * v[j] + p[i+1][j]) / 4) : v);
  return p;
}
function ribbon(pts, bands, taper = [0.6, 0.6]) {
  const c = smooth(resample(spline(pts, 60), 4), 40), N = c.length; let html = '';
  const prof = i => { const t = i / (N - 1); return Math.pow(Math.max(0, Math.sin(Math.PI * t)), t < .5 ? taper[0] : taper[1]); };
  const nrm = i => {
    const a = c[Math.max(0, i - 3)], b = c[Math.min(N - 1, i + 3)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [-dy / L, dx / L];
  };
  for (const bd of bands) {
    const edge = o => smooth(c.map((q, i) => { const p = prof(i), n = nrm(i); return [q[0] + n[0] * o * p, q[1] + n[1] * o * p]; }), 120);
    const f = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    const L = edge(bd.o - bd.w / 2), R = edge(bd.o + bd.w / 2).reverse();
    html += `<path d="M${L.map(f).join('L')}L${R.map(f).join('L')}Z" fill="${bd.fill}" opacity="${bd.op || 1}"/>`;
  }
  return html;
}
