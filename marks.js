/* Formpress geometry. Returns standalone SVG with no external references. */
(function (root) {
  const turn = 2 * Math.PI;
  const n = value => Math.round(value * 1000) / 1000;
  const limit = (v, min, max, fallback) =>
    Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : fallback;
  const color = (v, fallback) => /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
  const presets = [
    ['Bloom',  16, 48, 34,  18,   0],
    ['Shutter',12, 72, 36,  62,   0],
    ['Asterisk', 8, 24, 45, 0,   0],
    ['Ripple', 24, 28, 36,  24,  15],
    ['Orbit',   9, 20, 42, -39, -15],
    ['Flare',  26, 12, 72,  13,   0],
    ['Fold',    6, 48, 41, -38,   0],
    ['Ripple', 12, 55, 59, -38,  30]
  ].map(([style, count, hole, width, twist, angle]) => ({style, count, hole, width, twist, angle}));

  function mark(options = {}) {
    const {style} = options;
    const count = Math.round(limit(options.count, 3, 48, 16));
    const r = 1.65 * limit(options.hole, 0, 100, 48);
    const w = limit(options.width, 8, 92, 34) / 100;
    const twist = limit(options.twist, -85, 85, 18);
    const a = limit(options.angle, -180, 180, 0);
    const ink = color(options.ink, '#17142b');
    const paper = color(options.paper, '#b6a3ff');
    const delta = turn / count;
    const point = (radius, offset) => n(radius * Math.sin(offset)) + ' ' + n(-radius * Math.cos(offset));
    const t = twist * turn / 360;
    const b = w * delta / 2;
    const R = 219;
    const mid = (r + R) / 2;
    const p = point;
    let base;
    switch (style) {
      case 'Shutter':
        base = '<path d="M' + p(r, -b) + ' L' + p(R, t-b) + ' A219 219 0 0 1 ' +
          p(R, t+b) + ' L' + p(r, b) + 'Z"/>';
        break;
      case 'Asterisk': {
        const half = Math.min(93, mid * b);
        base = '<path d="M' + (-n(half)) + ' -' + n(r) + 'h' + n(2*half) +
          'L' + p(R, t+b/1.7) + ' ' + p(R, t-b/1.7) + 'Z"/>';
        break;
      }
      case 'Ripple':
        base = '<path d="M' + p(r, -b) + ' Q' + p(mid, t-b) + ' ' + p(R, -b) +
          ' L' + p(R, b) + ' Q' + p(mid, t+b) + ' ' + p(r, b) + 'Z"/>';
        break;
      case 'Orbit':
        base = '<ellipse cy="-' + n(mid) + '" rx="' + n(Math.min((R-r)/2, mid*b*1.35)) +
          '" ry="' + n((R-r)/2) + '" transform="rotate(' + n(twist) + ' 0 -' + n(mid) + ')"/>';
        break;
      case 'Flare':
        base = '<path d="M' + p(r, 0) + ' L' + p(mid, t/2-b) + ' ' + p(R, t) + ' ' + p(mid, t/2+b) + 'Z"/>';
        break;
      case 'Fold':
        base = '<path d="M' + p(r, 0) + ' L' + p(mid, t-b) + ' ' + p(R, -b) +
          ' ' + p(R, b) + ' ' + p(mid, t+b) + ' ' + p(r, 2*b) + 'Z"/>';
        break;
      default:
        base = '<path d="M' + p(r, -b) + ' C' + p(mid, -b*1.2) + ' ' + p(R, t-b*2) +
          ' ' + p(R, t) + ' C' + p(R, t+b*2) + ' ' + p(mid, b*1.2) + ' ' + p(r, b) + 'Z"/>';
    }
    const parts = Array.from({length: count}, (_, i) =>
      '    <g transform="rotate(' + n(a + i*360/count) + ')">' + base + '</g>').join('\n');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">\n' +
      (options.transparent ? '' : '  <rect width="512" height="512" fill="' + paper + '"/>\n') +
      '  <g transform="translate(256 256)" fill="' + ink + '">\n' + parts + '\n  </g>\n</svg>';
  }
  function project(x, radius, yaw) {
    return 0.5 + (Math.asin(Math.max(-1, Math.min(1, x / radius))) - yaw) / 2;
  }
  const api = {mark, presets, project};
  if (typeof module !== 'undefined') module.exports = api;
  else root.Formpress = api;
})(globalThis);
