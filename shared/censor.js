// Censored passages in log posts (<span class="censor">, from [brackets] in the
// markdown). The text is in the page all along, hidden under a bar. Hover or
// focus lifts the bar while you're on it; a tap or click keeps it lifted.
//
// The decode here keeps the passage's shape: every letter becomes exactly one
// noise letter and everything else (spaces, punctuation) stays put. letter next
// to letter is never a wrap point, so in the monospace post font the paragraph
// never reflows. (shared/decode.js blanks characters to spaces and uses - and /,
// which reflow a paragraph and move the passage out from under the pointer.)
const NOISE = 'xXzZkKqQwWvVjJ';
const rnd = () => NOISE[Math.floor(Math.random() * NOISE.length)];

function decodeInPlace(span, text, state) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const chars = [...text];
  const total = Math.min(2400, 600 + chars.length * 12);
  const lockAt = chars.map((_, i) => (i / chars.length) * total * 0.8 + Math.random() * total * 0.2);
  const token = state.token = {};
  const t0 = performance.now();
  const tick = now => {
    if (state.token !== token) return;
    const t = now - t0;
    let out = '', done = true;
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      if (!/[A-Za-z0-9]/.test(c) || t >= lockAt[i]) out += c;
      else { out += rnd(); done = false; }
    }
    span.textContent = done ? text : out;
    if (!done) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function mountCensored(root = document) {
  root.querySelectorAll('.censor').forEach(span => {
    // passages with markup inside (code, links) just appear
    const plain = span.children.length === 0 ? span.textContent : null;
    const state = {};
    // a wrapped passage has gaps between its lines, so leaving waits a moment
    // before the bar comes back; re-entering cancels it
    let timer = null;
    const reveal = () => {
      clearTimeout(timer);
      if (span.classList.contains('open')) return;
      span.classList.add('open');
      if (plain) decodeInPlace(span, plain, state);
    };
    const hide = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (span.classList.contains('kept') || span.matches(':hover, :focus')) return;
        span.classList.remove('open');
        state.token = null;
        if (plain) span.textContent = plain;
      }, 700);
    };
    span.addEventListener('mouseenter', reveal);
    span.addEventListener('focus', reveal);
    span.addEventListener('mouseleave', hide);
    span.addEventListener('blur', hide);
    span.addEventListener('click', () => { span.classList.add('kept'); reveal(); });
  });
}
