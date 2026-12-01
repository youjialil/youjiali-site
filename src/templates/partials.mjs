import { escapeHtml, formatDate, tagList } from '../lib.mjs';

export function statusBadge(project) {
  const tone = project.statusTone || 'progress';
  return `<span class="status-badge status-${escapeHtml(tone)}">${escapeHtml(project.status || '进行中')}</span>`;
}

export function projectRow(project) {
  const metric = project.metric || '待测量';
  const repo = project.repo
    ? `<a href="${escapeHtml(project.repo)}" rel="noopener">GitHub ↗</a>`
    : '<span class="proj-pending">待公开</span>';

  return `<li class="proj">
    <div class="proj-head">
      <a href="/projects/${escapeHtml(project.slug)}/">${escapeHtml(project.title)}</a>
      <span class="proj-meta"><span class="sep" aria-hidden="true">·</span><span class="tags">${escapeHtml(project.language)}</span></span>
      ${statusBadge(project)}
    </div>
    <p>${escapeHtml(project.summary)}</p>
    <p class="proj-foot"><span class="dim">metric:</span> ${escapeHtml(metric)}<span class="proj-repo"><span class="dim">repo:</span> ${repo}</span></p>
  </li>`;
}

export function postRow(post) {
  return `<li class="proj">
    <div class="proj-head">
      <a href="/writing/${escapeHtml(post.slug)}/">${escapeHtml(post.title)}</a>
      <span class="proj-meta"><time class="tags" datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time></span>
    </div>
    <p>${escapeHtml(post.summary)}</p>
  </li>`;
}

export function projectMeta(project) {
  const rows = [
    ['Language', project.language],
    ['Year', project.year],
    ['Metric', project.metric],
  ].filter(([, value]) => value);

  const repoItem = project.repo
    ? `<a href="${escapeHtml(project.repo)}" rel="noopener">GitHub ↗</a>`
    : '<span class="dim">待公开</span>';

  return `<dl class="meta-grid">${rows
    .map(
      ([label, value]) =>
        `<div class="meta-item"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`,
    )
    .join('')}<div class="meta-item"><dt>Repository</dt><dd>${repoItem}</dd></div></dl>`;
}

export function postMeta(post) {
  return `<div class="post-meta">
    <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
    <span aria-hidden="true">·</span>
    <span>${post.readingTime} 分钟阅读</span>
    ${post.tags?.length ? `<span aria-hidden="true">·</span>${tagList(post.tags)}` : ''}
  </div>`;
}

export function pager({ previous, next, base }) {
  if (!previous && !next) return '';
  const links = [];
  if (previous) {
    links.push(
      `<a class="pager-link" href="${base}${escapeHtml(previous.slug)}/"><span class="pager-label">← 上一篇</span><span>${escapeHtml(previous.title)}</span></a>`,
    );
  }
  if (next) {
    links.push(
      `<a class="pager-link pager-next" href="${base}${escapeHtml(next.slug)}/"><span class="pager-label">下一篇 →</span><span>${escapeHtml(next.title)}</span></a>`,
    );
  }
  return `<nav class="pager${links.length === 1 ? ' pager-single' : ''}" aria-label="翻页">${links.join('')}</nav>`;
}
