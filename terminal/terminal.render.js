import { decodeText } from '/shared/decode.js';

// dom references
export const historyDiv    = document.getElementById('commandHistory');
export const editableSpan  = document.getElementById('editableSpan');
export const terminalPanel = document.getElementById('terminalPanel');
export const promptEl      = document.getElementById('inputPrompt');

// message output
// Command output decodes fast; pass { slow: true } for the default (greeting) speed.
function decodeInto(parent, text, slow) {
  const span = document.createElement('span');
  parent.appendChild(span);
  const ms = slow ? undefined : text.length > 600 ? 350 : Math.min(600, 200 + text.length * 6);
  decodeText(span, text, { ms }).then(() => { historyDiv.scrollTop = historyDiv.scrollHeight; });
}

export function addMessage(sender, text, { slow = false } = {}) {
  const entry = document.createElement('div');
  entry.className = `history-entry ${sender === 'visitor' ? 'visitor-msg' : 'stray-msg'}`;
  if (sender === 'visitor') entry.textContent = text;
  else {
    entry.append('@stray: ');
    decodeInto(entry, text, slow);
  }
  historyDiv.appendChild(entry);
  historyDiv.scrollTop = historyDiv.scrollHeight;
}

// A stray message with a clickable command line under it (e.g. "→ run transmissions").
export function addCommandLink(text, command, onRun) {
  const entry = document.createElement('div');
  entry.className = 'history-entry stray-msg';
  entry.append('@stray: ');
  decodeInto(entry, text, false);
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'cmd-link';
  link.textContent = `→ ${command}`;
  link.addEventListener('click', () => onRun(command));
  entry.append(document.createElement('br'), link);
  historyDiv.appendChild(entry);
  historyDiv.scrollTop = historyDiv.scrollHeight;
}

export function renderSwatches(colors, label) {
  const entry = document.createElement('div');
  entry.className = 'history-entry stray-msg swatches';
  if (label) {
    const tag = document.createElement('span');
    tag.className = 'swatch-label';
    tag.textContent = label;
    entry.appendChild(tag);
  }
  for (const c of colors) {
    const cell = document.createElement('span');
    cell.className = 'swatch';
    const block = document.createElement('span');
    block.className = 'swatch-block';
    block.style.background = c;
    const label = document.createElement('span');
    label.className = 'swatch-hex';
    label.textContent = c;
    cell.append(block, label);
    entry.appendChild(cell);
  }
  historyDiv.appendChild(entry);
  historyDiv.scrollTop = historyDiv.scrollHeight;
}

// cursor
export function placeCaretAtEnd(el) {
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

// layout
export function syncHeights() {
  const facePanel = document.querySelector('.face-panel');
  if (window.innerWidth > 700 && facePanel) {
    const h = facePanel.offsetHeight;
    if (h > 0) terminalPanel.style.height = h + 'px';
  } else {
    terminalPanel.style.height = 'auto';
  }
}

window.addEventListener('load', syncHeights);
window.addEventListener('resize', syncHeights);
if (window.ResizeObserver) {
  const facePanel = document.querySelector('.face-panel');
  if (facePanel) new ResizeObserver(syncHeights).observe(facePanel);
}
