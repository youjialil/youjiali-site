import { escapeHtml } from '../lib.mjs';
import { pager, projectMeta, projectRow, statusBadge } from './partials.mjs';

export function renderProjectIndex({ projects }) {
  return `<header class="page-header">
    <p class="eyebrow"><a href="/">~/</a> / projects</p>
    <h1>项目</h1>
    <p class="lede">两个旗舰项目，加上这个站点。这里只写可验证的范围、取舍和结果；没有数据的地方会明确标成“待测量”。</p>
  </header>

  <span class="cmd"><span class="ps1">youjiali@dev</span><span class="sym"> ~ % </span>ls -1 projects/</span>
  <ul class="list">${projects.map(projectRow).join('')}</ul>

  <span class="cmd"><span class="ps1">youjiali@dev</span><span class="sym"> ~ % </span>cat status.txt</span>
  <dl class="contact-list">
    <div><dt>已上线</dt><dd>可以访问、可以使用，文档完整。</dd></div>
    <div><dt>开发中</dt><dd>核心功能在实现，接口可能变化。</dd></div>
    <div><dt>规格完成</dt><dd>范围和验收已定，等待实现。</dd></div>
    <div><dt>待部署</dt><dd>构建通过，等待域名和托管接入。</dd></div>
    <div><dt>计划中</dt><dd>排在当前项目之后，不承诺日期。</dd></div>
  </dl>`;
}

export function renderProject({ project, body, previous, next }) {
  const repoAction = project.repo
    ? `<a class="button button-primary" href="${escapeHtml(project.repo)}" rel="noopener">查看仓库 ↗</a>`
    : '';

  return `<article class="project">
    <header class="page-header">
      <p class="eyebrow"><a href="/projects/">projects</a> / ${escapeHtml(project.slug)}</p>
      <div class="title-row">
        <h1>${escapeHtml(project.title)}</h1>
        ${statusBadge(project)}
      </div>
      <p class="lede">${escapeHtml(project.summary)}</p>
      ${repoAction ? `<div class="project-actions">${repoAction}</div>` : ''}
      ${projectMeta(project)}
    </header>

    <div class="prose">${body}</div>

    ${
      project.repo
        ? ''
        : '<p class="note">仓库尚未公开；在这之前，项目页是唯一的进度来源。</p>'
    }

    ${pager({ previous, next, base: '/projects/' })}
  </article>`;
}
