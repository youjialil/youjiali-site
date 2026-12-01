import { escapeHtml } from '../lib.mjs';
import { pager, postMeta, postRow } from './partials.mjs';

export function renderWritingIndex({ posts }) {
  return `<header class="page-header">
    <p class="eyebrow"><a href="/">~/</a> / writing</p>
    <h1>文章</h1>
    <p class="lede">只写和项目直接相关的内容：设计取舍、基准方法、真实 bug。没有教程搬运，也没有每日日记。</p>
    <p class="feed-link"><a href="/rss.xml">RSS</a> · 共 ${posts.length} 篇</p>
  </header>

  ${
    posts.length
      ? `<span class="cmd"><span class="ps1">youjiali@dev</span><span class="sym"> ~ % </span>ls -1 writing/</span><ul class="list">${posts.map(postRow).join('')}</ul>`
      : '<p class="empty">还没有文章。第一篇文章正在写。</p>'
  }`;
}

export function renderPost({ post, body, previous, next }) {
  return `<article class="post">
    <header class="page-header">
      <p class="eyebrow"><a href="/writing/">writing</a> / ${escapeHtml(post.slug)}</p>
      <h1>${escapeHtml(post.title)}</h1>
      <p class="lede">${escapeHtml(post.summary)}</p>
      ${postMeta(post)}
    </header>

    <div class="prose">${body}</div>

    ${pager({ previous, next, base: '/writing/' })}
  </article>`;
}
