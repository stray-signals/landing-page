// Self-check for the ember renderer. Run: node avatar/ember/ember.check.mjs
import { grid, W } from './raster.js';
import { drawStray, coreR } from './body.js';

const CTX = ['idle', 'talking', 'freq', 'reading', 'palette', 'poked', 'unknown', 'deep'];
const STATE = {
  deep: { eyes: 'sleep', mouth: 'none' }, poked: { eyes: 'angry', mouth: 'tense' },
  unknown: { eyes: 'glitch', mouth: 'tense' }, talking: { eyes: 'normal', mouth: 'talk' },
};
const fails = [];
const check = (name, ok) => { if (!ok) fails.push(name); console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); };

for (const ctx of CTX) {
  let ok = true, minLit = Infinity, center = true;
  try {
    for (let f = 0; f < 200; f++) {
      const g = grid(), st = { eyes: 'normal', mouth: 'flat', ...STATE[ctx], ctx };
      drawStray(g, st, f * .09);
      let lit = 0; for (let i = 0; i < g.length; i++) if (g[i]) lit++;
      minLit = Math.min(minLit, lit);
      let near = 0;
      for (let y = 20; y <= 30; y++) for (let x = 24; x <= 38; x++) if (g[y * W + x]) near++;
      if (near === 0) center = false;
    }
  } catch (e) { ok = false; console.log(e); }
  check(`${ctx}: 200 frames run, light > 40 (min ${minLit})`, ok && minLit > 40);
  check(`${ctx}: face pixels near center`, center);
}

const avgMax = ctx => {
  let sum = 0, n = 200;
  for (let f = 0; f < n; f++) {
    let m = 0;
    for (let a = -Math.PI; a < Math.PI; a += .05) m = Math.max(m, coreR(a, f * .09, { ctx }, 1.15));
    sum += m;
  }
  return sum / n;
};
const [pk, id, dp] = ['poked', 'idle', 'deep'].map(avgMax);
check(`core radius poked ${pk.toFixed(2)} > idle ${id.toFixed(2)}`, pk > id);
check(`core radius idle ${id.toFixed(2)} > deep ${dp.toFixed(2)}`, id > dp);

console.log(fails.length ? `\n${fails.length} failed` : '\nall ok');
process.exit(fails.length ? 1 : 0);
