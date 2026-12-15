import { home, site } from '../site.config.mjs';
import { escapeHtml } from '../lib.mjs';
import { postRow, projectRow } from './partials.mjs';

function prompt(command) {
  return `<p class="cmd" aria-hidden="true"><span class="ps1">youjiali@dev</span><span class="sym"> ~ % </span>${command}</p>`;
}

export function renderHome({ projects, posts }) {
  const latestPosts = posts.slice(0, 2);

  return `${prompt('whoami')}
  <header class="hero">
    <div class="banner">
      <img class="avatar" src="/assets/avatar.webp" alt="youjiali 的头像" width="64" height="64" decoding="async" fetchpriority="high">
      <div>
        <h1 class="name">you<span>jiali</span><span class="cursor" aria-hidden="true"></span></h1>
        <p class="out dim">${escapeHtml(site.role)}</p>
      </div>
    </div>
    <div class="hero-status"><ul class="tag-list" aria-label="技术栈">${site.stack
      .map((item) => `<li class="status-badge status-live">${escapeHtml(item)}</li>`)
      .join('')}</ul></div>
    <p class="out hero-tagline">${escapeHtml(home.tagline)}</p>
    <p class="out dim">${escapeHtml(home.description)}</p>
    <nav class="hero-actions" aria-label="联系方式">
      <a class="button button-primary" href="${escapeHtml(site.github)}">GitHub ↗</a>
      <a class="button" href="mailto:${escapeHtml(site.email)}">Email</a>
      <a class="button" href="/resume/">Résumé</a>
    </nav>
  </header>

  <div class="rule" aria-hidden="true"></div>

  <section class="home-section" aria-labelledby="home-projects">
    <h2 class="cmd" id="home-projects">~/projects</h2>
    <ul class="list">${projects.map(projectRow).join('')}</ul>
    <p class="more"><a href="/projects/">全部项目 <span aria-hidden="true">→</span></a></p>
  </section>

  ${
    latestPosts.length
      ? `<section class="home-section" aria-labelledby="home-writing">
    <h2 class="cmd" id="home-writing">~/writing</h2>
    <ul class="list">${latestPosts.map(postRow).join('')}</ul>
    <p class="more"><a href="/writing/">全部文章 <span aria-hidden="true">→</span></a></p>
  </section>`
      : ''
  }`;
}
