import { marked } from 'marked';
import DOMPurify from 'dompurify';
window.showReadme = (target, text, repo) => {
  target.innerHTML = DOMPurify.sanitize(marked.parse(text), { FORBID_TAGS: ['style', 'form'], FORBID_ATTR: ['style', 'id'] });
  const base = 'https://github.com/emmadleo9/' + repo;
  target.querySelectorAll('img[src]').forEach((img) => {
    img.src = new URL(img.getAttribute('src'), 'https://raw.githubusercontent.com/emmadleo9/' + repo + '/HEAD/').href;
  });
  target.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (href.startsWith('#')) { a.removeAttribute('href'); return; }
    a.href = new URL(href, base + '/blob/HEAD/').href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
};
