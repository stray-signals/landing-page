import { W, H, px, rect, box, line, stamp } from './raster.js';
import { face } from './face.js';

// ---------- props ----------
export function notes(g, t, cx, cy, spread) {
  for (let k = 0; k < 2; k++) {
    const p = (t * .6 + k * .5) % 1;
    if (p < .9) stamp(g, 'note', cx + (k ? spread : -spread - 3) + Math.sin(p * 6) * 2, cy - p * 14, 3);
  }
}
export function zzz(g, t, x, y) {
  for (let k = 0; k < 2; k++) { const p = (t * .35 + k * .5) % 1; stamp(g, 'z', x + p * 6 + k * 2, y - p * 14, p > .7 ? 2 : 1); }
}
export function paper(g, cx, y, w = 14, h = 10) {
  const x = cx - (w >> 1);
  rect(g, x, y, w, h, 0); box(g, x, y, w, h, 1);
  for (let r = 2; r < h - 2; r += 2) rect(g, x + 2, y + r, w - 4 - (r % 4 ? 3 : 0), 1, 2);
}
export function steam(g, t, x, y) { stamp(g, (t * 4 | 0) % 2 ? 'hash' : 'bang', x, y, 1); }

export const beat = t => Math.pow(Math.max(0, Math.sin(t * 6.283 * 1.8)), 4);

// ---------- core ----------
export const PTS = [
  { a: Math.PI, l: 7, w: .42 }, { a: -2.3, l: 3, w: .3 }, { a: -1.75, l: 4.5, w: .28 }, { a: -1.15, l: 3, w: .3 },
  { a: -.2, l: 5, w: .3 }, { a: .38, l: 3.5, w: .26 }, { a: 1.05, l: 2, w: .35 }, { a: 2.25, l: 1.5, w: .4 },
];
export function angd(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= 6.283;
  while (d < -Math.PI) d += 6.283;
  return Math.abs(d);
}
// calm juts: soft bumps that wander around the whole outline
export const WANDER = [0, 1, 2, 3, 4, 5, 6].map(i => ({ seed: i * 1.93 + .4, drift: (i % 2 ? 1 : -1) * (.1 + i * .025), f: .8 + i * .29 }));

export function coreR(a, t, st, amp = 1) {
  const sleep = st.ctx === 'deep', angry = st.ctx === 'poked';
  let r = 12.3 * (1 + .09 * Math.cos(4 * a));
  PTS.forEach((p, i) => {
    const glitch = st.ctx === 'unknown', hot = angry || glitch;
    let k = .6 + .4 * Math.sin(t * (1.3 + i * .37) + i * 2.1);
    if (Math.sin(t * (2.9 + i * .61) + i * 5) > .9) k *= hot ? 1.8 : 1.2;   // a point juts out now and then
    k *= amp * (sleep ? .25 : angry ? 2.1 : glitch ? (Math.random() < .45 ? .3 : 2.5) : st.ctx === 'talking' ? .65 : .45);
    if (st.ctx === 'freq') k *= .5 + 1.6 * beat(t);
    const d = angd(a, p.a) / p.w;
    if (d < 1) r += p.l * k * Math.pow(1 - d, 1.6);
  });
  if (!(st.ctx === 'poked' || st.ctx === 'unknown')) WANDER.forEach((w, i) => {
    const p = Math.max(0, Math.sin(t * w.f + i * 2.3)), h = (st.ctx === 'deep' ? .9 : st.ctx === 'talking' ? 3.2 : 2.6) * p * p;
    const d = angd(a, w.seed + t * w.drift) / .22;
    if (d < 1) r += h * Math.pow(1 - d, 1.5);
  });
  return r;
}

// thick outline that flickers: some edge pixels drop or dim each frame
export function flickerShape(g, inside, drop, dim) {
  const ins = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ins[y * W + x] = inside(x, y) ? 1 : 0;
  const I = (x, y) => (x < 0 || x >= W || y < 0 || y >= H) ? 0 : ins[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!I(x, y)) continue;
    const edge = !I(x - 1, y) || !I(x + 1, y) || !I(x, y - 1) || !I(x, y + 1);
    const near = !I(x - 2, y) || !I(x + 2, y) || !I(x, y - 2) || !I(x, y + 2);
    if (edge || near) { const r = Math.random(); px(g, x, y, r < drop ? 0 : r < drop + dim ? 2 : 1); }
    else px(g, x, y, 0);
  }
}

export function speed(st) { return st.ctx === 'poked' ? 3.5 : st.ctx === 'deep' ? .12 : st.ctx === 'talking' ? 1.6 : 1; }

// dust flung off in streaks that circle him
export function dustArcs(g, cx, cy, t, st, n = 2) {
  const th = t * .7 * speed(st);
  for (let k = 0; k < n; k++) {
    const base = th + k * 6.283 / n;
    for (let i = 0; i < 30; i++) {
      const s = i / 29; if (Math.random() < s * .7) continue;
      const a = base - s * 1.25, r = 16 + s * 11 + (Math.random() - .5) * 1.4 * s;
      px(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r / 1.05, s < .3 ? 1 : 2);
    }
  }
}
export const MOTES = Array.from({ length: 14 }, (_, i) => ({ a: i * 2.4, r: 17 + (i * 7) % 11, tw: i * 1.7 }));
export function motes(g, cx, cy, t, st) {
  MOTES.forEach(m => {
    if (Math.sin(t * 2 + m.tw) < -.3) return;
    const a = m.a + t * .25 * speed(st);
    px(g, cx + Math.cos(a) * m.r, cy + Math.sin(a) * m.r / 1.05, Math.sin(t * 3 + m.tw) > .6 ? 1 : 2);
  });
}
// horizontal glitch tearing on random rows
export function tear(g, y0, y1) {
  for (let y = y0; y <= y1; y++) if (Math.random() < .1) {
    const sh = Math.random() < .5 ? -2 : 2, row = g.slice(y * W, y * W + W);
    for (let x = 0; x < W; x++) g[y * W + x] = row[(x - sh + W) % W] || 0;
  }
}

const CFG = { arcs: 2, motes: true, drop: .22, amp: 1.15, tear: true };

// st: { eyes, mouth, gx, gy, ctx }; opts.reduced disables shake and tear.
// pixel doodles he draws in the air, one pixel at a time, then rotates to the next
const DOODLES = [
  ['.@.@.', '@@@@@', '@@@@@', '.@@@.', '..@..'],            // heart
  ['..@..', '.@@@.', '@@@@@', '.@@@.', '.@.@.'],            // star
  ['...@@', '..@@.', '.@@@@', '..@@.', '.@@..', '@@...'],  // bolt
  ['..@..', '.@.@.', '@.@.@', '.@.@.', '..@..'],            // stray (diamond with eyes)
  ['.@@@.', '@@@@@', '@.@.@', '@@@@@', '@.@.@'],            // ghost
  ['..@@@', '..@.@', '..@..', '@@@..', '@@@..'],            // note
].map(rows => {
  const pts = []; rows.forEach((r, y) => [...r].forEach((c, x) => c === '@' && pts.push([x, y])));
  return pts.sort((a, b) => (a[1] - b[1]) || (a[0] - b[0]));
});
const DRAW_RATE = 5, HOLD = 1.6, FADE = .5;
function doodleAt(t) {
  const lens = DOODLES.map(d => d.length / DRAW_RATE + HOLD + FADE), total = lens.reduce((a, b) => a + b, 0);
  let u = t % total, i = 0;
  while (u > lens[i]) { u -= lens[i]; i++; }
  return { pts: DOODLES[i], u };
}
// a pencil whose tip sits at (tx, ty); the body runs up and away to side dx (-1 left, 1 right)
export function pencil(g, tx, ty, dx = -1) {
  px(g, tx, ty, 1);                                                                   // lead
  for (let i = 1; i <= 2; i++) { px(g, tx + dx * i, ty - i, 2); if (i === 2) px(g, tx + dx * (i + 1), ty - i, 2); } // sharpened cone
  for (let i = 3; i <= 8; i++) { px(g, tx + dx * i, ty - i, 3); px(g, tx + dx * (i + 1), ty - i, 3); }             // amber body
  px(g, tx + dx * 9, ty - 9, 1); px(g, tx + dx * 10, ty - 9, 1);                         // eraser cap
}
export function drawDoodle(g, t, ox, oy, handFn, dx = -1) {
  const { pts, u } = doodleAt(t), n = Math.floor(u * DRAW_RATE);
  const drawing = n < pts.length, fading = u > pts.length / DRAW_RATE + HOLD;
  pts.slice(0, Math.min(n, pts.length)).forEach(([x, y]) => px(g, ox + x, oy + y, fading ? 2 : 3));
  const [tx, ty] = drawing ? [ox + pts[n][0], oy + pts[n][1]] : [ox + (dx < 0 ? -1 : 5), oy - 1];  // tip on the pixel he's placing
  handFn(tx + dx * 5, ty - 6);
  pencil(g, tx, ty, dx);
}

// floating hands: no arms, they hover beside him and flicker like the rest of him
const HAND = ['.@@.', '@@@@', '.@@.'];
function hand(g, x, y, v = 1) {
  if (v === 1 && Math.random() < .1) v = 2;
  HAND.forEach((r, j) => [...r].forEach((c, i) => c === '@' && px(g, x - 2 + i, y - 1 + j, v)));
}
export function hands(g, st, t, cx, cy) {
  const S = 22, c = st.ctx, b = Math.round(Math.sin(t * 2.4 + 1));
  const j = () => (c === 'unknown' && Math.random() < .3 ? (Math.random() < .5 ? -2 : 2) : 0);
  if (c === 'reading') { hand(g, cx - 8, cy + 12); hand(g, cx + 8, cy + 12); }
  else if (c === 'palette') { hand(g, cx + S, cy + 6 + b); }   // his right hand holds the pencil (drawDoodle)
  else if (c === 'poked') { hand(g, cx - S - 1, cy - 7); hand(g, cx + S + 1, cy - 7); }
  else if (c === 'deep') { hand(g, cx - S + 3, cy + 10, 2); hand(g, cx + S - 3, cy + 10, 2); }
  else if (c === 'freq') { const k = Math.round(beat(t) * 2); hand(g, cx - S, cy + 4 - k); hand(g, cx + S, cy + 4 - k); }
  else { const w = c === 'talking' ? Math.round(Math.sin(t * 9) * 2) : 0; hand(g, cx - S + j(), cy + 5 + b); hand(g, cx + S + j(), cy + 5 - b - w); }
}
export function drawStray(g, st, t, opts = {}) {
  g.fill(0);
  const sleep = st.ctx === 'deep', fq = st.ctx === 'freq';
  const shake = !opts.reduced && st.ctx === 'poked' ? (Math.random() * 3 | 0) - 1 : 0;
  const cx = 31 + shake;
  let cy = 27 + Math.round(Math.sin(t * 1.5) * 1.5) + (sleep ? 2 : 0);
  if (fq) cy -= Math.round(beat(t) * 2);
  dustArcs(g, cx, cy, fq ? t * 1.6 : t, st, CFG.arcs);
  motes(g, cx, cy, t, st);
  flickerShape(g, (x, y) => {
    const dx = x - cx, dy = (y - cy) * 1.05;
    return Math.hypot(dx, dy) < coreR(Math.atan2(dy, dx), t, st, CFG.amp);
  }, CFG.drop * (sleep ? 2.5 : 1), .15);
  if (CFG.tear && !opts.reduced) tear(g, cy - 18, cy + 18);
  switch (st.ctx) {
    case 'freq': notes(g, t, cx, cy - 12, 18); break;
    case 'reading': paper(g, cx, cy + 7, 14, 10); break;
    case 'palette': drawDoodle(g, t, cx - 9, cy + 19, (x, y) => hand(g, x, y)); break;
    case 'poked': steam(g, t, cx + 20, cy - 22); break;
    case 'deep': zzz(g, t, cx + 13, cy - 17); break;
  }
  hands(g, st, t, cx, cy);
  const mouth = st.mouth === 'talk' ? (Math.sin(t * 14) > 0 ? 'open' : 'flat') : st.mouth;
  const look = st.ctx === 'palette' ? { gx: -1, gy: 1 } : {};   // watching what he draws
  face(g, cx, cy + 1, 1, { ...st, ...look, mouth });
  return g;
}
