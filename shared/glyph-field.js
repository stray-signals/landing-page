// Glyph field: a quiet grid of characters behind the windows.
import { hexToRgb, rgbToHex, normalizeHex } from './color.js';

const QUIET = '..··::+';
const LOUD = '#%@&$*=+ϟ01';
const CELL = 14;
const STEPS = 8;
const CURSOR_RADIUS = 5;
const PULSE_SECS = 2.2;
const FRAME_MS = 1000 / 30;

const rnd = s => s[Math.floor(Math.random() * s.length)];

function mix(a, b, k) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(...A.map((x, i) => x + (B[i] - x) * k));
}

export function initGlyphField(desktopEl) {
  if (!desktopEl) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.className = 'glyph-field';
  canvas.setAttribute('aria-hidden', 'true');
  desktopEl.prepend(canvas);
  const ctx = canvas.getContext('2d');

  const root = document.documentElement;
  let ramp = [];
  const readColors = () => {
    const cs = getComputedStyle(root);
    const bg = normalizeHex(cs.getPropertyValue('--color-bg')) || '#0c100c';
    const fg = normalizeHex(cs.getPropertyValue('--color-primary')) || '#b8ffa0';
    ramp = Array.from({ length: STEPS }, (_, i) => mix(bg, fg, i / (STEPS - 1)));
  };
  readColors();

  let cols = 0, rows = 0, cw = 8, ch = 16, cells = [];
  let ptr = null;
  let pulses = [];
  let t = 0, last = 0, frames = 0, raf = 0;

  const fit = () => {
    const dpr = window.devicePixelRatio || 1;
    const w = desktopEl.clientWidth, h = desktopEl.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${CELL}px 'Courier New', 'Fira Code', monospace`;
    ctx.textBaseline = 'top';
    cw = ctx.measureText('M').width || 8;
    ch = Math.round(CELL * 1.15);
    cols = Math.ceil(w / cw);
    rows = Math.ceil(h / ch);
    cells = Array.from({ length: cols * rows }, () => ({ c: rnd(QUIET), n: Math.random() * 6 }));
    draw();
  };

  function draw() {
    if (!cells.length) return;
    ctx.clearRect(0, 0, cols * cw, rows * ch);
    pulses = pulses.filter(p => t - p.t0 < PULSE_SECS);
    const buckets = ramp.map(() => []);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const cell = cells[y * cols + x];
      let k = 0.08 + 0.1 * Math.sin(x * 0.18 + y * 0.27 + t * 0.6 + cell.n) + 0.06 * Math.sin(y * 0.08 - t * 0.5);
      let stir = 0;
      if (ptr) {
        const d = Math.hypot((x * cw - ptr.x) / cw, (y * ch - ptr.y) / ch * 1.8);
        stir = Math.max(0, 1 - d / CURSOR_RADIUS);
      }
      for (const p of pulses) {
        const age = t - p.t0, r = age * 38;
        const d = Math.hypot((x * cw - p.x) / cw, (y * ch - p.y) / ch * 1.8);
        stir = Math.max(stir, Math.max(0, 1 - Math.abs(d - r) / 3) * (1 - age / PULSE_SECS));
      }
      k += stir * 0.85;
      if (stir > 0.15 && Math.random() < stir * 0.5) cell.c = rnd(LOUD);
      else if (stir < 0.05 && Math.random() < 0.01) cell.c = rnd(QUIET);
      const i = Math.max(0, Math.min(STEPS - 1, Math.floor(k * STEPS)));
      buckets[i].push(cell.c, x * cw, y * ch);
    }
    buckets.forEach((b, i) => {
      ctx.fillStyle = ramp[i];
      for (let j = 0; j < b.length; j += 3) ctx.fillText(b[j], b[j + 1], b[j + 2]);
    });
  }

  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (now - last < FRAME_MS) return;
    t += Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (++frames % 60 === 0) readColors();
    draw();
  };
  const start = () => { if (!raf && !reduce && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  new ResizeObserver(fit).observe(desktopEl);
  fit();

  if (reduce) return;

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') { ptr = null; return; }
    const r = desktopEl.getBoundingClientRect();
    ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  document.addEventListener('pointerleave', () => { ptr = null; });
  document.documentElement.addEventListener('pointerleave', () => { ptr = null; });

  // a click or tap on the bare desktop (not a window or the taskbar) ripples from that spot
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('.crt-window, #taskbar, button, a, input')) return;
    const d = desktopEl.getBoundingClientRect();
    if (e.clientY > d.bottom) return;
    pulses.push({ x: e.clientX - d.left, y: e.clientY - d.top, t0: t });
  });

  document.addEventListener('window:open', ({ detail }) => {
    const win = document.getElementById(detail.id);
    if (!win) return;
    const w = win.getBoundingClientRect(), d = desktopEl.getBoundingClientRect();
    pulses.push({ x: w.left + w.width / 2 - d.left, y: w.top + w.height / 2 - d.top, t0: t });
  });

  start();
}
