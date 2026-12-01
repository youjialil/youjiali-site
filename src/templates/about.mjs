import { escapeHtml } from '../lib.mjs';
import { site } from '../site.config.mjs';

export function renderAbout({ page, body }) {
  return `<header class="page-header">
    <p class="eyebrow"><a href="/">~/</a> / about</p>
    <h1>${escapeHtml(page.title)}</h1>
    <p class="lede">${escapeHtml(page.summary)}</p>
    <p class="stack"><span class="dim">stack:</span> ${site.stack
      .map(escapeHtml)
      .join(' <span class="sep" aria-hidden="true">·</span> ')}</p>
  </header>

  <div class="prose">${body}</div>

  <span class="cmd"><span class="ps1">youjiali@dev</span><span class="sym"> ~ % </span>cat links.txt</span>
  <dl class="contact-list">
    <div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
    <div><dt>GitHub</dt><dd><a href="${site.github}">github.com/${escapeHtml(site.githubHandle)}</a></dd></div>
    <div><dt>Résumé</dt><dd><a href="/resume/">/resume/</a></dd></div>
    <div><dt>Status</dt><dd>${escapeHtml(site.status)}</dd></div>
  </dl>`;
}
