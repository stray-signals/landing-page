import { CRTWindow, WindowManager } from './window.js';
import { APPS } from './apps.js';
import { isPhone } from '/shared/screen.js';
import { openApp } from './app-window.js';
import { decodeText } from '/shared/decode.js';
import { initGlyphField } from '/shared/glyph-field.js';

const avatarWin = new CRTWindow('win-avatar');
const terminalWin = new CRTWindow('win-terminal');

// Terminal starts on top
WindowManager.focus(terminalWin);

// avatar window: auto-reopen after 3s with annoyed face
document.addEventListener('window:close', ({ detail }) => {
  if (detail.id !== 'win-avatar') return;
  setTimeout(() => {
    avatarWin.open();
    document.dispatchEvent(new CustomEvent('avatar:reopened'));
  }, 3000);
});

// triple-tap stray: reopen terminal if it was closed
document.addEventListener('avatar:overtapped', () => {
  if (terminalWin.state === 'closed') terminalWin.open();
});

// round trip from an app page: restore theme, reopen the app window
try {
  const theme = JSON.parse(sessionStorage.getItem('stray_theme') || 'null');
  if (theme && typeof theme === 'object') {
    Object.entries(theme).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  }
} catch { /* ignore */ }

try {
  const reopen = sessionStorage.getItem('stray_reopen');
  if (reopen && APPS[reopen]) {
    sessionStorage.removeItem('stray_reopen');
    // Phones open apps as pages, so reopening here would bounce straight back.
    if (!isPhone()) openApp(reopen);
  }
} catch { /* ignore */ }

// decode window titles on open and once on load
function decodeTitle(winEl) {
  const title = winEl?.querySelector('.window-title');
  if (!title) return;
  decodeText(title, title.getAttribute('aria-label') ?? title.textContent);
}
document.addEventListener('window:open', ({ detail }) => decodeTitle(document.getElementById(detail.id)));
document.querySelectorAll('.crt-window:not(.is-closed)').forEach(decodeTitle);

// glyph field behind the windows
initGlyphField(document.getElementById('desktop'));
