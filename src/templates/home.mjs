import { site } from '../site.config.mjs';
import { escapeHtml as esc } from '../lib.mjs';

const picks = ['redis-lite', 'loadr', 'site'];
const label = (p) =>
  esc(p.slug === 'site' ? new URL(site.url).hostname : p.title);
const link = (p) => '/projects/' + esc(p.slug) + '/';

const mobileLines = Array.from(
  { length: 10 },
  (_, i) =>
    `<path d="M105 20 C${40 + i * 4} 24 ${14 - 3 * i} 33 23 42 S${110 + 5 * i} ${48 + 1.3 * i} 105 52
    M-5 ${36 + 2 * i} Q${9 + 2 * i} 52 9 62 C${-4 + 3 * i} 80 ${10 - 2 * i} 78 27 83 C${43 + i * 2} ${100 - 2 * i} ${55 + 3 * i} 99 ${53 + i * 3} 115"/>`,
).join('');

// A family of ellipses printed on a common axis, independent of the cover.
const engraving = Array.from({ length: 92 }, (_, i) => {
  const t = i / 91;
  return `<ellipse cx="${(257 + 108 * t).toFixed(2)}" cy="204" rx="243" ry="${(56 + 96 * t).toFixed(2)}" transform="rotate(${(-42 + 62 * t).toFixed(2)} 310 204)"/>`;
}).join('');

export function renderHome({ projects }) {
  const tech = ['全部'];
  const featured = picks
    .map((slug, i) => {
      const project = projects.find((p) => p.slug === slug);
      if (!project) return '';
      const position = ['one', 'two', 'three'][i];
      return `<a class="featured ${position}" href="${link(project)}"><i>0${i + 1}</i>${label(project)}</a>`;
    })
    .join('');
  const records = projects
    .map((p, i) => {
      const ids = (p.language || '')
        .split(/\s*[,/、]\s*/)
        .filter(Boolean)
        .map((s) => {
          if (!tech.includes(s)) tech.push(s);
          return tech.indexOf(s);
        });
      return `<a class="record" href="${link(p)}" data-tech="${ids}">
        <i>${String(i + 1).padStart(2, '0')}</i><b>${label(p)}</b>
        <span class="desc">${esc(p.summary)}</span>
        <small>${esc(p.language)}　/　${esc(p.status)}</small><span aria-hidden="true">↗</span>
      </a>`;
    })
    .join('\n');
  const filters = tech.map((t) => '<button>' + esc(t) + '</button>').join('');
  return `<main id="main"><div id="cover">
<h1><img src="/assets/press/plate.webp" fetchpriority="high" alt="youjiali" width="1585" height="992"><canvas hidden aria-hidden="true"></canvas></h1>
<header><strong><svg viewBox="0 0 54 35"><path d="M0 11 16 1H54L38 11ZM0 23 16 13H54L38 23ZM0 35 16 25H54L38 35Z"/></svg>Technical Press</strong><span>PAPER KERNEL　 /　 VOL. 05</span><nav><a href="/writing/">手记</a><a href="/about/">关于我 ↗</a></nav></header>
<svg class="thread" preserveAspectRatio="none" viewBox="0 0 100 115" fill="none" stroke="#d62911" stroke-width=".13" aria-hidden="true">${mobileLines}</svg><div class="intro"><b>写 Go 的开发者。</b>研究数据库，也做一些小工具。<br><small>BACKEND ENGINEER</small></div>
<svg class="leaders" viewBox="0 0 1586 992" preserveAspectRatio="none" aria-hidden="true">
<path stroke="currentColor" stroke-width="2.5" fill="none" d="M622 810l56-58h32M1167 626l38-43h31M1087 940l37-49h25"/>
<g fill="currentColor"><circle cx="622" cy="810" r="6"/><circle cx="1167" cy="626" r="6"/><circle cx="1087" cy="940" r="6"/></g>
<path stroke="black" stroke-width="2" d="M8 22h30M23 7v30M1548 22h30M1563 7v30M7 429h32M23 413v32M1547 429h32M1563 413v32"/></svg>
${featured}
<button hidden id="light" aria-label="动态侧光" data-mode="哑光" title="切换动态侧光"><svg viewBox="0 0 32 32" stroke="currentColor" stroke-width="1.5" fill="none"><circle cx="16" cy="16" r="8"/><path fill="currentColor" d="M16 8a8 8 0 0 0 0 16Z"/><path d="M16 0v5m0 22v5M0 16h5m22 0h5M5 5l4 4m14 14 4 4M5 27l4-4M23 9l4-4"/></svg></button>
<a class="archive-link" href="#archive">项目档案 <span> INDEX ↓</span></a>
</div><section id="archive" aria-labelledby="catalog">
<div class="running"><span><b>02</b>　Technical Press　/　Vol. 05</span><span>PROJECT ARCHIVE　<b>03</b></span></div>
<div class="mast">
<h2 id="catalog"><span class="plate-title"><svg aria-hidden="true" viewBox="0 0 620 408" stroke="currentColor" stroke-width="1.22" fill="none">${engraving}</svg><em>Index</em></span>项目档案　<output aria-live="polite"></output></h2>
<div class="tools" hidden>
<div class="filters" role="group" aria-label="按技术筛选">${filters}</div>
<label><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg><input type="search" placeholder="搜索项目、技术或关键词" aria-label="搜索项目"></label>
</div>
</div>
<div class="records">${records}
<div class="empty" hidden>没有匹配的项目。<button>清除筛选</button></div></div>
<div class="tail"><nav aria-label="更多链接"><a href="/projects/">全部项目</a><a href="/resume/">简历</a><a href="${esc(site.github)}">GitHub ↗</a><a href="mailto:${esc(site.email)}">Email</a><a href="/rss.xml">RSS</a></nav><a href="#main">返回封面 ↑</a><a href="#end">末页 ↓</a></div>
</section>
<section id="end" aria-label="末页">
<div class="running"><span><b>04</b>　Technical Press　/　Vol. 05</span><span>COLOPHON　<b>YJL</b></span></div>
<div class="endbody">
<div><h2>保持联系<span>.</span></h2><p>写 Go，研究数据库，也做一些小工具。</p></div>
<nav><a href="mailto:${esc(site.email)}">${esc(site.email)} ↗</a><a href="${esc(site.github)}">GitHub ↗</a><a href="/about/">关于我 ↗</a></nav>
</div>
<div class="rim"><a href="#archive">↑ 项目档案</a><span>继续下滚　↓</span><a href="#main">返回封面 ↑</a></div>
<svg id="signature" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
<g stroke="#cb220e" fill="none" id="threads"></g>
<g id="letters" font-family="Times New Roman,serif" font-size="418" font-weight="bold" font-style="italic" fill="#15100c"></g>
</svg>
</section>
</main><canvas id="curl" hidden aria-hidden="true"></canvas>
<dialog aria-label="阅读"><button aria-label="关闭">×</button><div class="reader"></div></dialog>
<script defer src="/assets/press/twgl.min.js"></script>
<script defer src="/assets/press/press.js?v=5"></script>
<script defer src="/assets/press/calendar.js?v=5"></script>`;
}
