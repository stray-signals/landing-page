// The censored author name: bars that decode to a moniker on hover/focus/tap.
import { decodeText } from './decode.js';

const BARS = '▓▓▓▓▓▓';

export function redactedName(moniker = 'operator') {
  const span = document.createElement('span');
  span.className = 'redacted';
  span.textContent = BARS;
  span.tabIndex = 0;
  span.setAttribute('aria-label', `author: ${moniker}`);

  let timer = null;
  const show = () => {
    clearTimeout(timer);
    decodeText(span, moniker);
    // decodeText cancels any earlier run on this span
    timer = setTimeout(() => {
      decodeText(span, BARS);
      span.setAttribute('aria-label', `author: ${moniker}`);
    }, 1600);
  };
  for (const ev of ['mouseenter', 'focus', 'click']) span.addEventListener(ev, show);
  return span;
}

// Upgrade server-rendered placeholders (<span data-redacted>) in place.
export function mountRedacted(root = document, moniker = 'operator') {
  root.querySelectorAll('[data-redacted]').forEach(node => node.replaceWith(redactedName(moniker)));
}
