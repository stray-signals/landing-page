// Decode effect: text arrives as noise and locks in left to right.
const GLYPHS = '!<>-_\\/[]{}=+*^?#%@$&01ϟ░▒';
const runs = new WeakMap();

const rnd = s => s[Math.floor(Math.random() * s.length)];

export function decodeText(el, text, { ms } = {}) {
  const token = {};
  runs.set(el, token);
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !text) {
    el.removeAttribute('aria-label');
    el.textContent = text;
    return Promise.resolve();
  }

  const total = ms ?? Math.min(900, 250 + text.length * 18);
  const chars = [...text];
  const lockAt = chars.map((c, i) =>
    /\s/.test(c) ? 0 : (i / chars.length) * total * 0.8 + Math.random() * total * 0.2);

  el.setAttribute('aria-label', text);
  return new Promise(resolve => {
    const t0 = performance.now();
    const tick = now => {
      if (runs.get(el) !== token) return resolve();
      const t = now - t0;
      let out = '', done = true;
      for (let i = 0; i < chars.length; i++) {
        if (t >= lockAt[i]) out += chars[i];
        else {
          done = false;
          out += t < lockAt[i] - total * 0.25 ? ' ' : rnd(GLYPHS);
        }
      }
      if (done) {
        el.removeAttribute('aria-label');
        el.textContent = text;
        return resolve();
      }
      el.textContent = out;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
