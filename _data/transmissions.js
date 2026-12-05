// Merges stray's drifts (log.json) with long log posts (posts/*.md).
// The `transmissions` key becomes available in all templates.
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const MarkdownIt = require('markdown-it');

const md = new MarkdownIt({ html: false, linkify: true, typographer: false });
const ROOT = path.join(__dirname, '..', 'root', 'transmissions');

// date may come back from YAML as a Date or a string
function normDate(d) {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

// first paragraph as plain text, cut at a word boundary
function makeExcerpt(src) {
  const first = src.trim().split(/\n\s*\n/)[0] || '';
  const text = first
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= 200) return text;
  const cut = text.slice(0, 200);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[.,;:\s]+$/, '') + '…';
}

function loadPosts() {
  const dir = path.join(ROOT, 'posts');
  if (!fs.existsSync(dir)) return [];
  const drafts = process.env.DRAFTS === '1';
  const posts = [];
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf-8'));
    if (data.draft && !drafts) continue;
    posts.push({
      id: file.replace(/\.md$/, ''),
      type: 'log',
      date: normDate(data.date),
      title: data.title,
      excerpt: data.excerpt || makeExcerpt(content),
      html: md.render(content),
      stray: data.stray || null,
    });
  }
  return posts;
}

module.exports = function() {
  const drifts = JSON.parse(fs.readFileSync(path.join(ROOT, 'log.json'), 'utf-8'));
  return [...drifts, ...loadPosts()];
};
