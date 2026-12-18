// Cabin: a cabin in snowy woods, the Blue Ridge behind it, drawn as pixel art.
// Things to do in it: stir the chimney smoke, brush snow off the pines (or throw a snowball),
// walk footprints into the snow, switch the windows on and off, feed the fire, call up an
// aurora from the sky, and startle whatever wanders through the clearing.
// mountCabin(container, { mode }) -> { destroy }
import { ensureCss } from '/shared/dom.js';
import { isOnScreen } from '/shared/screen.js';

const CSS_HREF = '/art/cabin/cabin.art.css';

// Time of day. Each one repaints the sky, the ridges, the woods and the snow.
const TIMES = [
  {
    name: 'night',
    sky: ['#0d1331', '#11183b', '#151e46', '#1a2552', '#202d5f', '#27366c', '#2f4079'],
    cloud: '#2a3672', cloudHi: 'rgba(120,135,200,0.25)',
    mist: ['#8790c4', '#6f79b4', '#5a64a2'],
    ridges: [
      { color: '#5b66a5', snow: '#959ed0', trees: null },
      { color: '#434d8c', snow: '#7680b9', trees: null },
      { color: '#2f3874', snow: '#5a64a2', trees: '#283069' },
      { color: '#20285a', snow: '#434d8a', trees: '#1b2250' },
    ],
    treeFar: { needles: '#1a2150', snow: '#7d87bf', trunk: '#1a2150' },
    treeNear: { needles: '#0f1433', snow: '#d9e0f5', trunk: '#2a1d22' },
    ground: ['#9aa4d4', '#aeb7e0', '#c1c9ea', '#d2d8f1', '#e1e6f8'],
    shade: '#8f99cb', print: [92, 102, 162],
    light: 'moon', stars: 1, aurora: 1, shooting: 1,
    smoke: [190, 198, 232], flake: '#f4f6ff', flakeFar: 'rgba(220,226,250,0.6)',
  },
  {
    name: 'dusk',
    sky: ['#1d1d4a', '#2c2558', '#45306a', '#6a3c74', '#9a4d74', '#c8656f', '#e8896c'],
    cloud: '#5a3d6e', cloudHi: 'rgba(255,170,150,0.35)',
    mist: ['#c08aa0', '#9a7096', '#7a5a88'],
    ridges: [
      { color: '#8a6c9a', snow: '#c4a2bf', trees: null },
      { color: '#6a5288', snow: '#9c80ab', trees: null },
      { color: '#4c3c72', snow: '#7a649a', trees: '#42346a' },
      { color: '#33295a', snow: '#594a84', trees: '#2c2452' },
    ],
    treeFar: { needles: '#2e2554', snow: '#9c86b4', trunk: '#2e2554' },
    treeNear: { needles: '#1a1636', snow: '#e6cfe0', trunk: '#2a1d22' },
    ground: ['#a88fb8', '#bba0c4', '#ceb3cc', '#dfc6d4', '#eed8dc'],
    shade: '#9580ad', print: [120, 96, 150],
    light: 'sun', stars: 0.35, aurora: 0.5, shooting: 0.3,
    smoke: [220, 190, 210], flake: '#fff0f4', flakeFar: 'rgba(255,225,235,0.6)',
  },
  {
    name: 'dawn',
    sky: ['#3d5a96', '#4f6ca6', '#6582b4', '#7f98c2', '#9fb0cc', '#c4c2cc', '#e8cfc0'],
    cloud: '#8ea2cc', cloudHi: 'rgba(255,230,210,0.5)',
    mist: ['#c6d0e6', '#a9b7da', '#8e9ecc'],
    ridges: [
      { color: '#8a9ccb', snow: '#c3cdea', trees: null },
      { color: '#6f83bb', snow: '#a6b5de', trees: null },
      { color: '#56699f', snow: '#8797c6', trees: '#4d5f95' },
      { color: '#3f4f84', snow: '#6b7cb0', trees: '#384879' },
    ],
    treeFar: { needles: '#34457a', snow: '#a9b6dc', trunk: '#34457a' },
    treeNear: { needles: '#1c2a4a', snow: '#f2f5fc', trunk: '#3a2a24' },
    ground: ['#bcc8e6', '#cdd7ee', '#dde4f4', '#e9eef9', '#f5f7fd'],
    shade: '#a3b1d8', print: [130, 146, 200],
    light: 'pale moon', stars: 0, aurora: 0, shooting: 0,
    smoke: [230, 232, 245], flake: '#ffffff', flakeFar: 'rgba(255,255,255,0.7)',
  },
];

// Blue Ridge layers, far to near. Their colors come from the time of day.
const RIDGE_SHAPES = [
  { base: 0.40, amp: 0.15, seed: 0.7 },
  { base: 0.48, amp: 0.15, seed: 2.9 },
  { base: 0.56, amp: 0.13, seed: 5.3 },
  { base: 0.64, amp: 0.09, seed: 8.1 },
];
const LOG = '#5a3a2c', LOG_LINE = '#3f281f', LOG_END = '#8a5e46';
const ROOF = '#e8ecfa', ROOF_SHADE = '#b7bfe2', EAVE = '#2b1c18', ICICLE = '#cfe0ff';
const STONE = '#5b5f7a', STONE_DARK = '#44475e';
const DOOR = '#3a241b', FRAME = '#2b1c18';
const WOOD_END = '#a77b55', WOOD_RING = '#6b4632';
const LIT = ['#ffd27a', '#ffc65e', '#ffbb4a'];
const LIT_HOT = '#fff0b0';
const DARK_GLASS = '#1c2348';
const GLOW = '#e9cf9f';
const SPARKS = ['#ffd27a', '#ff9a3c', '#ff6a2a'];
const CLUMP = '#eef2fd';

// What each art pixel belongs to, for deciding what a click means. Trees use their index (>= 0).
const SKY_PX = -1, GROUND_PX = -2, RIDGE_PX = -3, CABIN_PX = -4, WOODPILE_PX = -5, CHIMNEY_PX = -6;

// Critters that wander across the clearing. Rows are drawn facing right; '.' is empty.
const CRITTERS = {
  deer: {
    colors: { b: '#7a5a44', d: '#4a3426', w: '#e8e0d0' },
    speed: 0.12, trackEvery: 2,
    frames: [
      ['...........d', '..........d.', '.........bbb', 'w.......bbbd', 'wbbbbbbbbb..',
       '.bbbbbbbbb..', '.bwwwwwwbb..', '.b.b...b.b..', '.d.d...d.d..'],
      ['...........d', '..........d.', '.........bbb', 'w.......bbbd', 'wbbbbbbbbb..',
       '.bbbbbbbbb..', '.bwwwwwwbb..', '..bb...bb...', '..dd...dd...'],
    ],
  },
  fox: {
    colors: { o: '#c8642e', w: '#efe6dc', d: '#2e1c14' },
    speed: 0.18, trackEvery: 2,
    frames: [
      ['........o.o', '.......oooo', 'ooooooooowd', 'w.ooooooo..', '..d.d..d.d.'],
      ['........o.o', '.......oooo', 'ooooooooowd', 'w.ooooooo..', '...dd...dd.'],
    ],
  },
};

const TARGET_ROWS = 120;   // about how many art pixels tall the scene is
const SNOW_LEVELS = [
  { label: 'snow: light', density: 1 / 90, refill: 1 },
  { label: 'snow: heavy', density: 1 / 30, refill: 0.45 },
  { label: 'snow: none', density: 0, refill: 3 },
];
const MAX_PRINTS = 700;

// Small seeded random, so the woods don't rearrange themselves on resize.
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rounded, worn-down crests: only slow waves, so the slopes stay soft.
function ridgeY(u, { base, amp, seed }, h) {
  const wave = Math.sin(u * 5.2 + seed) * 0.55
             + Math.sin(u * 9.7 + seed * 1.7) * 0.32
             + Math.sin(u * 19 + seed * 2.3) * 0.1;
  return Math.round(h * (base - amp * (wave * 0.5 + 0.5)));
}

const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a.toFixed(2)})`;

export function mountCabin(container, { mode = 'window' } = {}) {
  ensureCss(CSS_HREF);
  container.innerHTML = `
    <div class="cabin-art app-surface cabin-${mode}">
      <canvas class="cb-scene" aria-label="a cabin in snowy woods with the Blue Ridge mountains behind it" role="img"></canvas>
      <div class="cb-controls">
        <button type="button" class="cb-btn" data-act="time">time: ${TIMES[0].name}</button>
        <button type="button" class="cb-btn" data-act="snow">${SNOW_LEVELS[0].label}</button>
        <button type="button" class="cb-btn" data-act="pause" aria-pressed="false">pause</button>
      </div>
    </div>`;
  const root = container.querySelector('.cabin-art');
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const pauseBtn = root.querySelector('[data-act="pause"]');
  const snowBtn = root.querySelector('[data-act="snow"]');
  const timeBtn = root.querySelector('[data-act="time"]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The scene is drawn at art resolution (w x h) into buf, then blown up by P device pixels.
  const buf = document.createElement('canvas');
  const bx = buf.getContext('2d');
  let skyLayer = null, landLayer = null;
  let w = 0, h = 0, P = 1;
  let own = null, snowy = null;   // per art pixel: what's there, and whether it's snow on a branch
  let trees = [];                 // { base, needles }
  let stars = [], clouds = [], flakes = [], smoke = [], sparks = [], clumps = [], prints = [], birds = [];
  let knocked = new Map();        // pixel index -> { until, color }: branch snow that's been knocked off
  let cabin = null;
  let timeIdx = 0;
  let snowLevel = 0;
  let running = !reduceMotion.matches;
  let t = 0, wind = 0, fire = 0;
  let hand = null;                // pointer in art pixels and how fast it's moving: { x, y, vx, vy, brush }
  let walk = null;                // a footprint trail being dragged: { x, y, acc, side }
  let snowball = null;            // { sx, sy, tx, ty, p }
  let critter = null, critterClock = 420;
  let shoot = null;
  const aurora = { a: 0, until: -1 };
  let fade = null;                // the old picture, fading out after a time-of-day change
  let raf = 0, idleTimer = 0, last = 0, smokeClock = 0;

  const theme = () => TIMES[timeIdx];

  function layer() {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const ch = Math.max(1, Math.round(canvas.clientHeight * dpr));
    canvas.width = cw; canvas.height = ch;
    P = Math.max(2, Math.round(Math.min(ch, cw * 1.2) / TARGET_ROWS));
    const nw = Math.ceil(cw / P), nh = Math.ceil(ch / P);
    if (nw !== w || nh !== h) {
      w = nw; h = nh;
      buf.width = w; buf.height = h;
      build();
      flakes = []; smoke = []; sparks = []; clumps = []; prints = []; birds = [];
      critter = null; snowball = null; walk = null;
      fillFlakes();
    }
    if (!running) draw();
  }

  // Everything that doesn't move, drawn once per size and time of day.
  function build() {
    const th = theme();
    const r = rng(1729);
    const lights = cabin?.windows.map(wn => wn.on);
    const skyEnd = Math.round(h * 0.7);
    knocked.clear();
    trees = [];
    own = new Int16Array(w * h).fill(SKY_PX);
    snowy = new Uint8Array(w * h);

    // sky: stepped bands with a checkered seam, the old dither way
    skyLayer = layer();
    const s = skyLayer.getContext('2d');
    const bandH = skyEnd / th.sky.length;
    for (let y = 0; y < skyEnd; y++) {
      const f = y / bandH, i = Math.min(th.sky.length - 1, Math.floor(f));
      const seam = f - i > 0.82 && i < th.sky.length - 1;
      for (let x = 0; x < w; x++) {
        s.fillStyle = seam && (x + y) % 2 ? th.sky[i + 1] : th.sky[i];
        s.fillRect(x, y, 1, 1);
      }
    }
    s.fillStyle = th.sky[th.sky.length - 1];
    s.fillRect(0, skyEnd, w, h - skyEnd);

    // moon, a setting sun, or a moon fading into the morning
    let mx = Math.round(w * 0.78), my = Math.round(h * 0.13), mr = 4;
    if (th.light === 'sun') { my = Math.round(h * 0.36); mr = 7; }
    if (th.light === 'pale moon') { mx = Math.round(w * 0.16); my = Math.round(h * 0.1); mr = 3; }
    const disc = th.light === 'sun' ? '#ffd59a' : th.light === 'pale moon' ? 'rgba(240,244,255,0.55)' : '#e9ecff';
    const halo = th.light === 'sun' ? 'rgba(255,200,150,0.3)' : 'rgba(200,210,255,0.18)';
    const ring = th.light === 'sun' ? 4 : 2;
    for (let y = -mr - ring; y <= mr + ring; y++) {
      for (let x = -mr - ring; x <= mr + ring; x++) {
        const d = Math.hypot(x, y);
        if (d <= mr) s.fillStyle = (th.light === 'moon' && x > 1 && y < -1) ? '#ffffff' : disc;
        else if (d <= mr + ring && (x + y) % 2 === 0) s.fillStyle = halo;
        else continue;
        s.fillRect(mx + x, my + y, 1, 1);
      }
    }
    if (th.light === 'moon') {
      s.fillStyle = '#c9cfee';
      s.fillRect(mx - 2, my + 1, 1, 1);
      s.fillRect(mx - 1, my - 2, 2, 1);
    }

    stars = Array.from({ length: Math.round(w * h / 140) }, () => ({
      x: Math.floor(r() * w), y: Math.floor(r() * h * 0.52),
      phase: r() * Math.PI * 2, speed: 0.6 + r() * 2, big: r() < 0.08,
    })).filter(st => Math.hypot(st.x - mx, st.y - my) > mr + 4);

    clouds = Array.from({ length: Math.max(2, Math.round(w / 70)) }, () => {
      const parts = [];
      const len = 14 + Math.floor(r() * 18);
      for (let x = 0; x < len; x += 2 + Math.floor(r() * 3)) {
        const top = Math.floor(r() * 3);
        parts.push([x, top, 3 + Math.floor(r() * 5), 4 - top]);
      }
      return { x: r() * w, y: Math.round(h * (0.06 + r() * 0.22)), speed: 0.02 + r() * 0.03, parts, len };
    });

    // land: ridges, woods, ground, cabin, on a clear background so stars and clouds show through
    landLayer = layer();
    const g = landLayer.getContext('2d');
    const put = (x, y, c, owner, isSnow = false) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      g.fillStyle = c;
      g.fillRect(x, y, 1, 1);
      const i = y * w + x;
      own[i] = owner;
      snowy[i] = isSnow ? 1 : 0;
    };

    RIDGE_SHAPES.forEach((shape, k) => {
      const look = th.ridges[k];
      // haze pooled in the valley before this ridge, so the layers read apart
      if (k > 0) {
        for (let x = 0; x < w; x++) {
          const top = ridgeY(x / w, shape, h);
          for (let d = 1; d <= 5; d++) {
            if (d <= 2 || (d === 3 && (x + top) % 2) || (d === 4 && x % 4 === 0)) put(x, top - d, th.mist[k - 1], RIDGE_PX);
          }
        }
      }
      for (let x = 0; x < w; x++) {
        const top = ridgeY(x / w, shape, h);
        g.fillStyle = look.color;
        g.fillRect(x, top, 1, h - top);
        for (let y = Math.max(0, top); y < h; y++) own[y * w + x] = RIDGE_PX;
        put(x, top, look.snow, RIDGE_PX);
        if (r() < 0.3) put(x, top + 1, look.snow, RIDGE_PX);
        // the forest covering the slopes, seen from far off
        if (look.trees) {
          for (let y = top + 3; y < Math.min(h, top + 26); y++) {
            if (r() < 0.06) { put(x, y, look.trees, RIDGE_PX); put(x, y + 1, look.trees, RIDGE_PX); }
          }
        }
      }
    });

    const groundTop = Math.round(h * 0.74);
    const cabinW = Math.max(20, Math.min(26, Math.round(w * 0.13)));
    const cabinX = Math.round(Math.max(w * 0.27, 18) - cabinW / 2);
    const cabinBase = Math.round(h * 0.8);
    // the woods are thick on the left and open out to the right, toward the view
    const thick = x => 1.35 - 0.6 * Math.max(0, Math.min(1, x / w));
    const pine = (cx, base, height, look) => addPine(put, r, cx, base, height, look);

    // back row of woods, smaller and hazier
    for (let x = -4; x < w + 4; x += 2 + Math.floor(r() * 2)) {
      pine(x, groundTop + 1, 9 + Math.floor(r() * 9), th.treeFar);
    }

    // the ground, darker toward the woods
    const rows = h - groundTop;
    const ground = th.ground;
    for (let y = groundTop; y < h; y++) {
      const f = (y - groundTop) / rows * (ground.length - 1);
      const i = Math.floor(f);
      for (let x = 0; x < w; x++) {
        const next = ground[Math.min(ground.length - 1, i + 1)];
        put(x, y, f - i > 0.8 && (x + y) % 2 ? next : ground[i], GROUND_PX);
      }
    }
    // soft drifts: shaded humps across the snow
    for (let n = 0; n < w / 18; n++) {
      const dx = Math.floor(r() * w), dy = groundTop + 4 + Math.floor(r() * (rows - 6)), len = 6 + Math.floor(r() * 12);
      for (let k = 0; k < len; k++) put(dx + k, dy + (k === 0 || k === len - 1 ? 0 : -1), k % 2 ? th.shade : ground[1], GROUND_PX);
    }

    // front row of woods, big and dark; the cabin sits back among them on the left
    for (let x = -6; x < w + 6; x += 3 + Math.floor(r() * 4)) {
      if (x > w * 0.55 && r() < 0.35) continue;
      pine(x, groundTop + 2 + Math.floor(r() * 3), Math.round((16 + r() * 12) * thick(x)), th.treeNear);
    }
    // tall pines standing right behind and beside the cabin
    for (const [dx, ht] of [[-12, 0.46], [-3, 0.4], [5, 0.52], [cabinW + 1, 0.38], [cabinW + 9, 0.44]]) {
      pine(cabinX + dx, cabinBase - 3, Math.round(h * ht), th.treeNear);
    }
    for (let x = -6; x < w + 6; x += 5 + Math.floor(r() * 6)) {
      if (x > cabinX - 4 && x < cabinX + cabinW + 12) continue; // keep the cabin and woodpile clear
      if (x > w * 0.5 && r() < 0.5) continue;
      pine(x, groundTop + 6 + Math.floor(r() * 3), Math.round((18 + r() * 10) * thick(x)), th.treeNear);
    }
    // a few close ones at the edges, cut off by the frame
    pine(2, h - 6, 38, th.treeNear);
    pine(w - 4, h - 4, 34, th.treeNear);

    cabin = drawCabin(put, r, cabinX, cabinBase, cabinW);
    cabin.groundTop = groundTop;
    // and one in front of its corner, so it sits back in the trees
    pine(cabinX - 2, cabinBase + 5, Math.round(h * 0.26), th.treeNear);

    // trodden path from the door down out of frame
    for (let y = cabinBase + 2; y < h; y++) {
      const spread = 1 + Math.floor((y - cabinBase) / 4);
      const c = cabin.doorX + 1 + Math.round((y - cabinBase) * 0.6 + Math.sin(y * 0.35) * 1.5);
      for (let x = c - spread; x <= c + spread; x++) {
        if ((x + y) % 3 && own[y * w + x] === GROUND_PX) put(x, y, th.shade, GROUND_PX);
      }
    }
    if (lights) cabin.windows.forEach((wn, i) => { wn.on = lights[i]; });
  }

  // A pixel pine: stacked tiers, snow on the top and left of each tier.
  function addPine(put, r, cx, base, height, { needles, snow, trunk }) {
    const id = trees.length;
    trees.push({ base, needles });
    const trunkH = Math.max(1, Math.round(height * 0.07));
    for (let y = 0; y < trunkH; y++) put(cx, base - y, trunk, id);
    const crown = height - trunkH;
    const tiers = Math.max(2, Math.min(8, Math.round(crown / 6)));
    const tierH = crown / tiers;
    const top = base - trunkH - crown;
    for (let y = 0; y < crown; y++) {
      const tier = Math.floor(y / tierH);
      const into = (y - tier * tierH) / tierH;
      const half = Math.round(into * (1.2 + tier * 1.1) + tier * 0.9);
      const yy = top + y;
      for (let x = -half; x <= half; x++) {
        const isSnow = (into < 0.22 || (x === -half && r() < 0.6)) && r() < 0.85;
        put(cx + x, yy, isSnow ? snow : needles, id, isSnow);
      }
    }
    put(cx, top - 1, snow, id, true);
  }

  // Front of a log cabin: logs, a snowy roof, stone chimney, two windows, a door and a woodpile.
  function drawCabin(put, r, x0, base, cw) {
    const wallH = 9;
    const wallTop = base - wallH;
    for (let y = wallTop; y <= base; y++) {
      const line = (y - wallTop) % 3 === 2;
      for (let x = x0; x < x0 + cw; x++) put(x, y, line ? LOG_LINE : LOG, CABIN_PX);
      // log ends stick out at the corners, every other course
      if ((y - wallTop) % 3 === 1) { put(x0 - 1, y, LOG_END, CABIN_PX); put(x0 + cw, y, LOG_END, CABIN_PX); }
    }

    // roof: a wide trapezoid of snow, eave underneath with icicles
    const roofH = 7, over = 2;
    const roofTop = wallTop - roofH;
    for (let i = 0; i < roofH; i++) {
      const inset = Math.round((roofH - 1 - i) * 1.2);
      for (let x = x0 - over + inset; x < x0 + cw + over - inset; x++) {
        const shade = i > roofH - 3 && (x + i) % 2 === 0;
        put(x, roofTop + i, shade ? ROOF_SHADE : ROOF, CABIN_PX);
      }
    }
    for (let x = x0 - over; x < x0 + cw + over; x++) {
      put(x, wallTop, EAVE, CABIN_PX);
      if (r() < 0.35) { put(x, wallTop + 1, ICICLE, CABIN_PX); if (r() < 0.4) put(x, wallTop + 2, ICICLE, CABIN_PX); }
    }
    // snow piled over the roof's edge
    for (let x = x0 - over - 1; x < x0 + cw + over + 1; x++) if (r() < 0.5) put(x, wallTop - 1, ROOF, CABIN_PX);

    // chimney on the right, with a snow cap
    const chX = x0 + cw - 7, chTop = roofTop - 4;
    for (let y = chTop; y < roofTop + 3; y++) {
      for (let x = chX; x < chX + 3; x++) put(x, y, (x + y) % 3 === 0 ? STONE_DARK : STONE, CHIMNEY_PX);
    }
    for (let x = chX - 1; x < chX + 4; x++) put(x, chTop - 1, ROOF, CHIMNEY_PX);

    // door in the middle, windows either side
    const doorX = x0 + Math.round(cw / 2) - 1;
    for (let y = base - 5; y <= base; y++) for (let x = doorX - 1; x < doorX + 4; x++) put(x, y, FRAME, CABIN_PX);
    for (let y = base - 4; y <= base; y++) for (let x = doorX; x < doorX + 3; x++) put(x, y, DOOR, CABIN_PX);
    put(doorX + 2, base - 2, '#c9a04a', CABIN_PX);
    for (let x = doorX - 1; x < doorX + 4; x++) put(x, base + 1, '#6d6f88', CABIN_PX);

    const windows = [x0 + 3, x0 + cw - 7].map(wx => {
      for (let y = base - 7; y < base - 2; y++) for (let x = wx - 1; x < wx + 5; x++) put(x, y, FRAME, CABIN_PX);
      return { x: wx, y: base - 6, w: 4, h: 3, on: true };
    });

    // woodpile against the right wall: log ends, snow on top
    const wpX = x0 + cw + 2, wpW = 7, wpH = 4;
    for (let y = 0; y < wpH; y++) {
      const inset = y === 0 ? 1 : 0;
      for (let x = inset; x < wpW - inset; x++) {
        const c = y === 0 ? ROOF : (x + y) % 2 ? WOOD_END : WOOD_RING;
        put(wpX + x, base - wpH + 1 + y, c, WOODPILE_PX);
      }
    }

    return { x0, base, cw, wallTop, roofTop, chimney: { x: chX + 1.5, y: chTop - 2 }, doorX, windows };
  }

  function fillFlakes() {
    const want = Math.round(w * h * SNOW_LEVELS[snowLevel].density);
    while (flakes.length < want) flakes.push(newFlake(Math.random() * h));
    if (flakes.length > want) flakes.length = want;
  }

  function newFlake(y) {
    const near = Math.random() < 0.3;
    return { x: Math.random() * w, y, vy: near ? 0.22 + Math.random() * 0.12 : 0.08 + Math.random() * 0.08,
             near, phase: Math.random() * 6.28 };
  }

  const ownerAt = (x, y) => {
    x = Math.floor(x); y = Math.floor(y);
    return x < 0 || y < 0 || x >= w || y >= h ? SKY_PX : own[y * w + x];
  };

  // ---- the things you can do ----

  // Knock branch snow off any pine pixels within reach of (x, y); it falls and the branch shows through.
  function knock(x, y, reach, chance, push = 0) {
    const refill = SNOW_LEVELS[snowLevel].refill;
    for (let yy = Math.floor(y - reach); yy <= y + reach; yy++) {
      for (let xx = Math.floor(x - reach); xx <= x + reach; xx++) {
        if (xx < 0 || yy < 0 || xx >= w || yy >= h || Math.hypot(xx - x, yy - y) > reach) continue;
        const i = yy * w + xx;
        if (!snowy[i] || knocked.has(i) || Math.random() > chance) continue;
        const tree = trees[own[i]];
        knocked.set(i, { until: t + (12 + Math.random() * 18) * refill, color: tree.needles });
        if (Math.random() < 0.6) {
          clumps.push({ x: xx, y: yy, vx: push * 0.3 + (Math.random() - 0.5) * 0.08, vy: 0, floor: tree.base + Math.random() * 2 });
        }
      }
    }
  }

  function addPrint(x, y) {
    if (ownerAt(x, y) !== GROUND_PX) return;
    prints.push({ x: Math.round(x), y: Math.round(y), born: t, life: 35 * SNOW_LEVELS[snowLevel].refill });
    if (prints.length > MAX_PRINTS) prints.shift();
  }

  function feedFire() {
    fire = 1;
    const { x, y } = cabin.chimney;
    for (let k = 0; k < 8; k++) {
      smoke.push({ x: x + (Math.random() - 0.5) * 2, y, vx: (Math.random() - 0.5) * 0.15, vy: -0.15 - Math.random() * 0.2, a: 1, size: 2, age: 0 });
    }
    for (let k = 0; k < 16; k++) {
      sparks.push({ x, y, vx: (Math.random() - 0.5) * 0.35, vy: -0.35 - Math.random() * 0.45, age: 0, life: 40 + Math.random() * 60 });
    }
  }

  function throwSnowball(tx, ty) {
    snowball = { sx: w * 0.5 + (tx - w * 0.5) * 0.4, sy: h + 2, tx, ty, p: 0 };
  }

  function skyClick(x, y) {
    if (theme().aurora > 0) {
      aurora.until = t + 18;
    } else {
      // dawn: a few birds lift off and cross the sky
      const dir = x < w / 2 ? 1 : -1;
      for (let k = 0; k < 5; k++) {
        birds.push({ x: dir > 0 ? -3 - k * 4 : w + 3 + k * 4, y: y + (k % 2 ? 2 : -1) * Math.ceil(k / 2), dir,
                     speed: 0.35 + Math.random() * 0.1, phase: Math.random() * 6 });
      }
    }
  }

  function spawnCritter() {
    const kind = Math.random() < 0.5 ? 'deer' : 'fox';
    const spec = CRITTERS[kind];
    const dir = Math.random() < 0.5 ? 1 : -1;
    const width = spec.frames[0][0].length;
    const y = Math.round(cabin.base + 7 + Math.random() * Math.max(1, h - cabin.base - 12));
    critter = { kind, spec, dir, width, height: spec.frames[0].length, y,
                x: dir > 0 ? -width - 2 : w + 2, bolting: false, acc: 0, walked: 0 };
  }

  function critterHit(x, y) {
    const c = critter;
    return c && x >= c.x - 1 && x <= c.x + c.width + 1 && y >= c.y - c.height - 1 && y <= c.y + 1;
  }

  // ---- drawing ----

  function drawWindows() {
    for (const win of cabin.windows) {
      for (let y = 0; y < win.h; y++) {
        for (let x = 0; x < win.w; x++) {
          let c = DARK_GLASS;
          if (win.on) {
            const flick = Math.sin(t * 7 + x * 0.6 + win.x) + Math.sin(t * 13 + y);
            c = flick > 1.5 - fire * 2.5 && fire > 0.05 ? LIT_HOT : LIT[flick > 1.2 ? 2 : flick > 0.2 ? 1 : 0];
          }
          bx.fillStyle = c;
          bx.fillRect(win.x + x, win.y + y, 1, 1);
        }
      }
      // the cross in the window
      bx.fillStyle = FRAME;
      bx.fillRect(win.x + win.w / 2 - 0.5 | 0, win.y, 1, win.h);
      bx.fillRect(win.x, win.y + (win.h >> 1), win.w, 1);
      if (!win.on) continue;
      // lamplight spilling onto the snow in front, further while the fire's roaring
      bx.fillStyle = GLOW;
      const reach = 5 + Math.round(fire * 2);
      for (let y = cabin.base + 2; y < cabin.base + reach; y++) {
        const spread = 2 + (y - cabin.base), mid = win.x + win.w / 2;
        for (let x = Math.floor(mid - spread); x < mid + spread; x++) {
          if ((x + y) % 2 === 0 && Math.abs(x - mid) < spread - (y - cabin.base) * 0.4) bx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  function drawAurora() {
    const a = aurora.a * theme().aurora;
    if (a <= 0.01) return;
    bx.globalCompositeOperation = 'lighter';
    const bands = [[80, 255, 170], [60, 180, 255]];
    bands.forEach((rgb, band) => {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const y0 = h * (0.1 + band * 0.05) + Math.sin(u * 6 + t * 0.5 + band) * 5 + Math.sin(u * 13 - t * 0.8) * 2;
        const len = 12 + Math.sin(u * 5 + t * 0.7 + band * 2) * 6;
        const glow = a * (0.5 + 0.5 * Math.sin(u * 9 + t * 1.2 + band));
        for (let k = 0; k < 4; k++) {
          bx.fillStyle = rgba(rgb, glow * 0.09);
          const hh = len * (1 - k * 0.22);
          bx.fillRect(x, Math.round(y0 + len - hh), 1, Math.round(hh));
        }
      }
    });
    bx.globalCompositeOperation = 'source-over';
  }

  function drawCritter() {
    const c = critter;
    if (!c) return;
    const rows = c.spec.frames[Math.floor(c.walked / 3) % 2];
    const hop = c.bolting ? -Math.round(Math.abs(Math.sin(c.walked * 0.35)) * 2) : 0;
    const left = Math.round(c.x), bottom = c.y + hop;
    rows.forEach((row, ry) => {
      for (let col = 0; col < row.length; col++) {
        const ch = row[c.dir > 0 ? col : row.length - 1 - col];
        if (ch === '.') continue;
        const x = left + col, y = bottom - (rows.length - 1 - ry);
        // stay behind any pine that stands further forward
        const o = ownerAt(x, y);
        if (o >= 0 && trees[o].base > c.y) continue;
        bx.fillStyle = c.spec.colors[ch];
        bx.fillRect(x, y, 1, 1);
      }
    });
  }

  function draw() {
    if (!w || !h || !skyLayer) return;
    const th = theme();
    bx.drawImage(skyLayer, 0, 0);

    if (th.stars > 0) {
      for (const st of stars) {
        const a = (0.25 + 0.75 * Math.abs(Math.sin(t * st.speed + st.phase))) * th.stars;
        bx.fillStyle = `rgba(235,240,255,${a.toFixed(2)})`;
        bx.fillRect(st.x, st.y, 1, 1);
        if (st.big && a > 0.8) {
          bx.fillStyle = `rgba(235,240,255,${(a * 0.4).toFixed(2)})`;
          bx.fillRect(st.x - 1, st.y, 3, 1);
          bx.fillRect(st.x, st.y - 1, 1, 3);
        }
      }
    }

    if (shoot) {
      for (let k = 0; k < 6; k++) {
        bx.fillStyle = `rgba(255,255,255,${(shoot.a * (1 - k / 6)).toFixed(2)})`;
        bx.fillRect(Math.round(shoot.x - shoot.dx * k * 1.5), Math.round(shoot.y - shoot.dy * k * 1.5), 1, 1);
      }
    }

    drawAurora();

    for (const c of clouds) {
      const cx = Math.round(c.x);
      bx.fillStyle = th.cloud;
      for (const [x, y, len, hh] of c.parts) bx.fillRect(cx + x, c.y + y, len, hh);
      bx.fillStyle = th.cloudHi;
      for (const [x, y, len] of c.parts) bx.fillRect(cx + x, c.y + y, len, 1);
    }

    for (const b of birds) {
      const up = Math.floor(t * 8 + b.phase) % 2;
      const x = Math.round(b.x), y = Math.round(b.y);
      bx.fillStyle = '#2a3352';
      bx.fillRect(x, y, 1, 1);
      bx.fillRect(x - 1, y - up, 1, 1);
      bx.fillRect(x + 1, y - up, 1, 1);
    }

    bx.drawImage(landLayer, 0, 0);

    // branches showing through where snow was knocked off
    for (const [i, k] of knocked) {
      bx.fillStyle = k.color;
      bx.fillRect(i % w, Math.floor(i / w), 1, 1);
    }

    for (const p of prints) {
      const a = 1 - (t - p.born) / p.life;
      if (a <= 0) continue;
      bx.fillStyle = rgba(th.print, Math.min(1, a * 1.3));
      bx.fillRect(p.x, p.y, 1, 1);
    }

    drawWindows();
    drawCritter();

    for (const p of smoke) {
      bx.fillStyle = rgba(th.smoke, p.a * 0.55);
      const s = p.size;
      bx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
    }
    for (const s of sparks) {
      bx.fillStyle = SPARKS[Math.floor(s.age / 6 + s.x) % SPARKS.length];
      if ((s.age | 0) % 7 !== 0) bx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
    }

    bx.fillStyle = CLUMP;
    for (const c of clumps) bx.fillRect(Math.round(c.x), Math.round(c.y), 1, 1);

    if (snowball) {
      const { x, y, size } = snowballAt(snowball);
      bx.fillStyle = '#ffffff';
      bx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
    }

    for (const f of flakes) {
      bx.fillStyle = f.near ? th.flake : th.flakeFar;
      bx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
    }

    if (fade) {
      bx.globalAlpha = fade.a;
      bx.drawImage(fade.canvas, 0, 0);
      bx.globalAlpha = 1;
    }

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, w * P, h * P);
  }

  // Thrown from down by the viewer, arcing up and shrinking as it goes.
  function snowballAt(b) {
    const x = b.sx + (b.tx - b.sx) * b.p;
    const y = b.sy + (b.ty - b.sy) * b.p - Math.sin(Math.PI * b.p) * 14;
    return { x, y, size: b.p < 0.35 ? 3 : b.p < 0.7 ? 2 : 1 };
  }

  // ---- motion ----

  // f = elapsed time in 60fps frames
  function step(f) {
    const th = theme();
    t += 0.016 * f;
    wind = Math.sin(t * 0.35) * 0.12 + Math.sin(t * 0.13 + 1) * 0.08;
    fire = Math.max(0, fire - 0.004 * f);
    if (hand) { hand.vx *= Math.pow(0.85, f); hand.vy *= Math.pow(0.85, f); }
    if (fade) { fade.a -= 0.025 * f; if (fade.a <= 0) fade = null; }

    for (const c of clouds) {
      c.x += c.speed * f;
      if (c.x > w + 4) c.x = -c.len - 4;
    }

    for (const fl of flakes) {
      fl.y += fl.vy * f;
      fl.x += (wind * (fl.near ? 1.6 : 0.8) + Math.sin(t * 2 + fl.phase) * 0.05) * f;
      if (fl.y >= h) Object.assign(fl, newFlake(-1));
      if (fl.x < -2) fl.x += w + 4; else if (fl.x > w + 2) fl.x -= w + 4;
    }

    smokeClock -= f;
    if (smokeClock <= 0) {
      smokeClock = (14 + Math.random() * 10) * (1 - 0.6 * fire);
      smoke.push({ x: cabin.chimney.x, y: cabin.chimney.y, vx: 0, vy: 0, a: 1, size: 1, age: 0 });
    }
    for (const p of smoke) {
      p.age += f;
      // a passing hand drags nearby puffs along with it, then they settle back to rising
      if (hand) {
        const d = Math.hypot(p.x - hand.x, p.y - hand.y);
        if (d < 10) { const k = (1 - d / 10) * 0.25 * f; p.vx += hand.vx * k; p.vy += hand.vy * k; }
      }
      p.vx *= Math.pow(0.95, f); p.vy *= Math.pow(0.95, f);
      p.y += (p.vy - 0.12) * f;
      p.x += (p.vx + wind * 0.6 + 0.04 + Math.sin(p.age * 0.05) * 0.04) * f;
      p.size = Math.max(p.size, 1 + Math.min(3, Math.floor(p.age / 45)));
      p.a = Math.max(0, 1 - p.age / 260);
    }
    smoke = smoke.filter(p => p.a > 0);

    for (const s of sparks) {
      s.age += f;
      s.vy += 0.006 * f;
      s.x += (s.vx + wind * 0.4) * f;
      s.y += s.vy * f;
    }
    sparks = sparks.filter(s => s.age < s.life);

    for (const c of clumps) {
      c.vy += 0.03 * f;
      c.x += c.vx * f;
      c.y += c.vy * f;
    }
    clumps = clumps.filter(c => c.y < c.floor);

    if (knocked.size) for (const [i, k] of knocked) if (t >= k.until) knocked.delete(i);
    if (prints.length && t - prints[0].born > prints[0].life) prints = prints.filter(p => t - p.born < p.life);

    if (snowball) {
      snowball.p += 0.04 * f;
      if (snowball.p >= 1) {
        const { tx, ty } = snowball;
        snowball = null;
        knock(tx, ty, 8, 1);
        for (let k = 0; k < 12; k++) {
          const ang = Math.random() * Math.PI * 2;
          clumps.push({ x: tx, y: ty, vx: Math.cos(ang) * 0.3, vy: Math.sin(ang) * 0.3 - 0.2, floor: ty + 8 + Math.random() * 8 });
        }
      }
    }

    // a shooting star now and then, on clear dark evenings
    if (!shoot && th.shooting > 0 && Math.random() < 0.0012 * th.shooting * f) {
      shoot = { x: w * (0.2 + Math.random() * 0.7), y: h * Math.random() * 0.2, dx: -1, dy: 0.4, a: 1 };
    }
    if (shoot) {
      shoot.x += shoot.dx * 1.4 * f; shoot.y += shoot.dy * 1.4 * f; shoot.a -= 0.03 * f;
      if (shoot.a <= 0) shoot = null;
    }

    const auroraTarget = t < aurora.until ? 1 : 0;
    aurora.a += Math.sign(auroraTarget - aurora.a) * Math.min(Math.abs(auroraTarget - aurora.a), 0.006 * f);

    for (const b of birds) { b.x += b.dir * b.speed * f; b.y += Math.sin(t * 3 + b.phase) * 0.03 * f; }
    birds = birds.filter(b => b.x > -20 && b.x < w + 20);

    critterClock -= f;
    if (!critter && critterClock <= 0) {
      spawnCritter();
      critterClock = 1200 + Math.random() * 1800;
    }
    if (critter) {
      const c = critter;
      const move = c.spec.speed * (c.bolting ? 7 : 1) * f;
      c.x += c.dir * move;
      c.walked += move;
      c.acc += move;
      while (c.acc >= c.spec.trackEvery) {
        c.acc -= c.spec.trackEvery;
        const feet = c.dir > 0 ? c.x + 2 : c.x + c.width - 3;
        addPrint(feet, c.y + 1);
        if (c.kind === 'deer') addPrint(feet + 5 * c.dir, c.y + 1);
      }
      if (c.x < -c.width - 4 || c.x > w + 4) critter = null;
    }
  }

  function loop() {
    raf = 0; idleTimer = 0;
    if (!running) return;
    const now = performance.now();
    if (!isOnScreen(canvas)) { last = 0; idleTimer = setTimeout(loop, 500); return; }
    const f = last ? Math.min(3, (now - last) / (1000 / 60)) : 1;
    last = now;
    step(f);
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (raf || idleTimer) { cancelAnimationFrame(raf); clearTimeout(idleTimer); raf = 0; idleTimer = 0; }
    last = 0;
    if (running) raf = requestAnimationFrame(loop);
  }

  function setRunning(on) {
    running = on;
    pauseBtn.textContent = on ? 'pause' : 'play';
    pauseBtn.setAttribute('aria-pressed', String(!on));
    start();
  }

  // ---- input ----

  function artPoint(e) {
    const box = canvas.getBoundingClientRect();
    const dpr = canvas.width / Math.max(1, box.width);
    return [(e.clientX - box.left) * dpr / P, (e.clientY - box.top) * dpr / P];
  }

  function onPointer(e) {
    const [x, y] = artPoint(e);
    if (hand) {
      const dx = x - hand.x, dy = y - hand.y;
      hand.vx = hand.vx * 0.5 + dx * 0.5;
      hand.vy = hand.vy * 0.5 + dy * 0.5;
      hand.x = x; hand.y = y;
      // brushing through a pine shakes a little snow loose
      hand.brush += Math.hypot(dx, dy);
      if (!walk && hand.brush >= 1.5 && ownerAt(x, y) >= 0) {
        hand.brush = 0;
        knock(x, y, 3, 0.6, Math.sign(dx));
      }
    } else {
      hand = { x, y, vx: 0, vy: 0, brush: 0 };
    }
    if (walk) {
      const dx = x - walk.x, dy = y - walk.y, d = Math.hypot(dx, dy);
      walk.acc += d;
      if (walk.acc >= 2 && d > 0) {
        walk.acc = 0;
        // left, right, left: step to either side of the line you drew
        addPrint(x - dy / d * walk.side, y + dx / d * walk.side);
        walk.side = -walk.side;
      }
      walk.x = x; walk.y = y;
      if (!running) draw();
    }
  }
  function onLeave() { hand = null; }

  function onPointerDown(e) {
    if (!cabin) return;
    const [x, y] = artPoint(e);
    const o = ownerAt(x, y);
    const win = cabin.windows.find(wn => x >= wn.x - 1 && x < wn.x + wn.w + 1 && y >= wn.y - 1 && y < wn.y + wn.h + 1);

    if (critterHit(x, y)) {
      critter.bolting = true;
    } else if (win) {
      win.on = !win.on;
    } else if (o === CHIMNEY_PX || o === WOODPILE_PX) {
      feedFire();
    } else if (o === CABIN_PX) {
      const anyOn = cabin.windows.some(wn => wn.on);
      cabin.windows.forEach(wn => { wn.on = !anyOn; });
    } else if (o >= 0) {
      throwSnowball(x, y);
    } else if (o === GROUND_PX) {
      walk = { x, y, acc: 0, side: 1 };
      addPrint(x, y);
      canvas.setPointerCapture?.(e.pointerId);
    } else {
      skyClick(x, y);
    }
    if (!running) draw();
  }
  function onPointerUp() { walk = null; }

  function onClick(e) {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'snow') {
      snowLevel = (snowLevel + 1) % SNOW_LEVELS.length;
      snowBtn.textContent = SNOW_LEVELS[snowLevel].label;
      fillFlakes();
      if (!running) draw();
    } else if (act === 'time') {
      // keep the old picture and fade it out over the new one
      if (running && w && h) {
        const snap = layer();
        snap.getContext('2d').drawImage(buf, 0, 0);
        fade = { canvas: snap, a: 1 };
      }
      timeIdx = (timeIdx + 1) % TIMES.length;
      timeBtn.textContent = `time: ${theme().name}`;
      build();
      if (!running) draw();
    } else if (act === 'pause') {
      setRunning(!running);
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  root.addEventListener('click', onClick);

  resize();
  setRunning(running);
  if (!running) draw();

  return {
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      clearTimeout(idleTimer);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      root.removeEventListener('click', onClick);
      container.innerHTML = '';
    },
  };
}
