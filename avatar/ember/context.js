import { setContext } from './ember.js';

// Which activity props the avatar shows: freq (music playing) beats the most
// recently opened app window that is still open.
const WINDOW_CTX = { 'win-transmissions': 'reading', 'win-palette': 'palette', 'win-pixel': 'palette' };

let playing = false;
const open = []; // window ids, most recently opened last

function update() {
  if (playing) return setContext('freq');
  for (let i = open.length - 1; i >= 0; i--) {
    const c = WINDOW_CTX[open[i]];
    if (c) return setContext(c);
  }
  setContext(null);
}

document.addEventListener('player:change', e => { playing = !!e.detail?.playing; update(); });
document.addEventListener('window:open', e => {
  const id = e.detail?.id;
  if (!(id in WINDOW_CTX)) return;
  const i = open.indexOf(id);
  if (i >= 0) open.splice(i, 1);
  open.push(id);
  update();
});
document.addEventListener('window:close', e => {
  const i = open.indexOf(e.detail?.id);
  if (i >= 0) { open.splice(i, 1); update(); }
});
