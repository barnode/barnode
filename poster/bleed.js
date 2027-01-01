// Print-bleed mode: open a page with #bleed and everything touching the trim edge is extended
// outward by B css-px on every side; content stays exactly where it is on the trimmed sheet.
(function () {
  if (location.hash !== '#bleed') return;
  const B = 18, W = 1240, H = 1754, E = 60;   // 18 css-px = 36 px at 300 dpi = 3.05 mm
  const poster = document.querySelector('.poster');
  for (const el of [document.documentElement, document.body]) { el.style.width = W + 2 * B + 'px'; el.style.height = H + 2 * B + 'px'; }
  document.body.style.padding = B + 'px';
  document.body.style.overflow = 'hidden';
  poster.style.overflow = 'visible';
  poster.querySelectorAll(':scope > svg.layer').forEach(svg => {
    Object.assign(svg.style, { inset: 'auto', left: -B + 'px', top: -B + 'px', width: W + 2 * B + 'px', height: H + 2 * B + 'px' });
    svg.setAttribute('viewBox', `${-B} ${-B} ${W + 2 * B} ${H + 2 * B}`);
    svg.querySelectorAll('rect').forEach(r => {
      const n = a => parseFloat(r.getAttribute(a) || 0);
      let x = n('x'), y = n('y'), w = n('width'), h = n('height');
      if (x + w >= W) w += E;
      if (x <= 0) { x -= E; w += E; }
      if (y + h >= H) h += E;
      if (y <= 0) { y -= E; h += E; }
      Object.entries({ x, y, width: w, height: h }).forEach(([k, v]) => r.setAttribute(k, v));
    });
  });
  poster.querySelectorAll(':scope > [data-bleed]').forEach(el => {
    el.style.left = el.style.right = -B + 'px';
    el.querySelectorAll('pattern').forEach(p => p.setAttribute('x', B));   // keep the mesh grid in phase
    const inner = el.querySelector('.inner');
    inner.style.left = inner.style.right = 64 + B + 'px';
  });
})();
