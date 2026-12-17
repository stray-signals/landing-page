import { setGaze } from './ember/ember.js';

let current = { gx: 0, gy: 0 };

function computeGaze(mouseX, mouseY) {
  const canvas = document.getElementById('pixelFaceCanvas');
  if (!canvas) return { gx: 0, gy: 0 };

  const rect = canvas.getBoundingClientRect();

  const gx = mouseX < rect.left ? -1 : mouseX > rect.right ? 1 : 0;
  const gy = mouseY < rect.top ? -1 : mouseY > rect.bottom ? 1 : 0;

  return { gx, gy };
}

export function initGaze() {
  document.addEventListener('mousemove', (e) => {
    const next = computeGaze(e.clientX, e.clientY);
    if (next.gx !== current.gx || next.gy !== current.gy) {
      current = next;
      setGaze(current);
    }
  });
}
