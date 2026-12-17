import { W, H, grid } from './raster.js';
import { drawStray } from './body.js';
import { mapEyes, mapMouth } from './face.js';

const FRAME_MS = 90, REDUCED_MS = 500;
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = { eyes: 'normal', mouth: 'flat', gx: 0, gy: 0, mood: null, activity: null };
const g = grid();
let canvas = null, off = null, timer = null;

function effectiveCtx() {
  if (state.mood === 'deep') return 'deep';
  if (state.mood === 'poked') return 'poked';
  if (state.mood === 'unknown') return 'unknown';
  if (state.activity) return state.activity;
  if (state.mood === 'talking') return 'talking';
  return 'idle';
}

export function showExpression(eyeID, mouthID) {
  state.eyes = mapEyes(eyeID);
  state.mouth = mapMouth(mouthID);
  state.mood = eyeID === 'angry' ? 'poked'
    : eyeID === 'glitched' ? 'unknown'
    : mouthID === 'talking' || mouthID === 'talkingTwo' ? 'talking'
    : null;
}

export function showFace(faceID) {
  state.mood = null;
  if (/^loading(One|Two|Three|Four)$/.test(faceID)) { state.eyes = 'sleep'; state.mouth = 'none'; state.mood = 'deep'; }
  else if (faceID === 'exclamation') { state.eyes = 'normal'; state.mouth = 'open'; }
  else if (faceID === 'question') { state.eyes = 'skeptical'; state.mouth = 'flat'; }
  else if (faceID === 'tilde') { state.eyes = 'wozzy'; state.mouth = 'none'; }
}

export function setGaze({ gx = 0, gy = 0 } = {}) { state.gx = gx; state.gy = gy; }
export function setContext(name) { state.activity = name || null; }

function colors() {
  const s = getComputedStyle(document.documentElement);
  return {
    on: s.getPropertyValue('--color-primary').trim() || '#b8ffa0',
    bg: s.getPropertyValue('--color-bg').trim() || '#0c100c',
    warm: s.getPropertyValue('--color-warm').trim() || '#ffb347',
  };
}

function render() {
  const c = canvas.getContext('2d'), s = canvas.width / W, col = colors();
  c.globalAlpha = 1;
  c.fillStyle = col.bg; c.fillRect(0, 0, canvas.width, canvas.height);
  c.globalAlpha = .12; c.fillStyle = col.on;
  for (let i = 0; i < 90; i++) c.fillRect((Math.random() * W | 0) * s, (Math.random() * H | 0) * s, s, s);
  const oc = off.getContext('2d');
  oc.clearRect(0, 0, off.width, off.height);
  for (let i = 0; i < W * H; i++) {
    const v = g[i]; if (!v) continue;
    oc.globalAlpha = v === 2 ? .45 : 1;
    oc.fillStyle = v === 3 ? col.warm : col.on;
    oc.fillRect((i % W) * s, (i / W | 0) * s, s, s);
  }
  oc.globalAlpha = 1; c.globalAlpha = 1;
  c.filter = `blur(${s * 1.3}px)`; c.drawImage(off, 0, 0); c.filter = 'none';
  c.drawImage(off, 0, 0);
}

function frame() {
  timer = null;
  if (document.hidden) return;
  const reduced = reducedQuery.matches;
  drawStray(g, { eyes: state.eyes, mouth: state.mouth, gx: state.gx, gy: state.gy, ctx: effectiveCtx() }, performance.now() / 1000, { reduced });
  render();
  timer = setTimeout(frame, reduced ? REDUCED_MS : FRAME_MS);
}

function start() {
  if (timer === null && !document.hidden) timer = setTimeout(frame, 0);
}

canvas = document.getElementById('pixelFaceCanvas');
if (canvas) {
  off = document.createElement('canvas');
  off.width = canvas.width; off.height = canvas.height;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timer); timer = null; } else start();
  });
  start();
}
