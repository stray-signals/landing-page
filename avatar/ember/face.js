import { rect } from './raster.js';

// Site expression ids -> small-face ids used by face().
const EYES = {
  normal: 'normal', excited: 'happy', unamused: 'unamused', glitched: 'glitch',
  wozzy: 'wozzy', angry: 'angry', skeptical: 'skeptical', sad: 'sad',
};
const MOUTHS = {
  flat: 'flat', tense: 'tense', talking: 'talk', talkingTwo: 'talk', open: 'open', openTwo: 'open',
};
export const mapEyes = id => EYES[id] || 'normal';
export const mapMouth = id => (id == null ? 'none' : MOUTHS[id] || 'flat');

// Draw the face centered at (cx, cy); s scales local units. st: { eyes, mouth, gx, gy }.
export function face(g, cx, cy, s, st) {
  const gx = st.gx || 0, gy = st.gy || 0;
  const b = (ux, uy, w = 1, h = 1, v = 1) => rect(g, cx + ux * s, cy + uy * s, w * s, h * s, v);
  const L = -6 + gx, R = 3 + gx, T = gy;
  switch (st.eyes) {
    case 'skeptical': b(L, -2 + T, 3, 2); b(R, -6 + T, 3, 6); b(R - 1, -8 + T, 4, 1); break;
    case 'unamused':  b(L, -3 + T, 3, 3); b(R, -3 + T, 3, 3); b(L - 1, -4 + T, 4, 1, 2); b(R, -4 + T, 4, 1, 2); break;
    case 'angry':
      b(L, -4 + T); b(L, -3 + T, 2, 1); b(L, -2 + T, 3, 2);
      b(R + 2, -4 + T); b(R + 1, -3 + T, 2, 1); b(R, -2 + T, 3, 2);
      b(L - 1, -6 + T); b(L, -5 + T); b(R + 3, -6 + T); b(R + 2, -5 + T); break;
    case 'sad':
      b(L, -3 + T, 3, 3); b(R, -3 + T, 3, 3);
      b(L + 1, -5 + T, 2, 1); b(L, -4 + T); b(R, -5 + T, 2, 1); b(R + 2, -4 + T); break;
    case 'sleep': b(L, -1, 3, 1); b(R, -1, 3, 1); break;
    case 'happy': b(L, -3, 1, 1); b(L + 1, -4, 1, 1); b(L + 2, -3, 1, 1); b(R, -3, 1, 1); b(R + 1, -4, 1, 1); b(R + 2, -3, 1, 1); break;
    case 'glitch': for (let r = -5; r < 0; r++) { const o = Math.random() < .35 ? (Math.random() < .5 ? -2 : 2) : 0; b(L + o, r, 3, 1); b(R + o, r, 3, 1); } break;
    // Lopsided and dizzy: left eye short and low, right eye raised, a stray pixel above each.
    case 'wozzy': b(L, -3 + T, 3, 3); b(L + 2, -4 + T); b(R, -6 + T, 3, 5); b(R, -7 + T); break;
    default: b(L, -5 + T, 3, 5); b(R, -5 + T, 3, 5);
  }
  const m = st.mouth, M = 2 + T;
  if (m === 'tense') { [[-3,1],[-2,0],[-1,1],[0,0],[1,1],[2,0]].forEach(([x, y]) => b(x, M + y)); }
  else if (m === 'open') { b(-2, M, 4, 1); b(-2, M + 2, 4, 1); b(-2, M + 1); b(1, M + 1); }
  else if (m === 'smile') { b(-3, M); b(-2, M + 1, 4, 1); b(2, M); }
  else if (m === 'o') { b(-1, M + 1, 2, 1, 2); }
  else if (m === 'none') {}
  else b(-2, M, 4, 1);
}
