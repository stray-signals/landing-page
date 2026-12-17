// 64x64 pixel grid for the ember avatar. Cell values: 0 off, 1 on, 2 half, 3 accent.
export const W = 64, H = 64;
export const grid = () => new Uint8Array(W * H);

export function px(g, x, y, v = 1) {
  x = Math.round(x); y = Math.round(y);
  if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = v;
}
export function rect(g, x, y, w, h, v = 1) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(g, x + i, y + j, v);
}
export function box(g, x, y, w, h, v = 1) {
  for (let i = 0; i < w; i++) { px(g, x + i, y, v); px(g, x + i, y + h - 1, v); }
  for (let j = 0; j < h; j++) { px(g, x, y + j, v); px(g, x + w - 1, y + j, v); }
}
export function line(g, x0, y0, x1, y1, v = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    px(g, x0, y0, v);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

export const glyph = {
  note: ['.@@', '.@.', '.@.', '@@.', '@@.'],
  z:    ['@@@', '..@', '.@.', '@..', '@@@'],
  bang: ['@', '@', '@', '.', '@'],
  hash: ['.@.@', '@@@@', '.@.@', '@@@@', '.@.@'],
};
export function stamp(g, name, x, y, v = 1) {
  glyph[name].forEach((r, j) => [...r].forEach((c, i) => c === '@' && px(g, x + i, y + j, v)));
}
