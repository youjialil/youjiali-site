import { escapeHtml } from '../lib.mjs';
import { resume, site } from '../site.config.mjs';
import { statusBadge } from './partials.mjs';

export function renderResume({ projects }) {
  const education = resume.education;
  const educationLine = [education.degree, education.school, education.graduation]
    .filter(Boolean)
    .join(' · ');

  return `<article class="resume">
    <header class="resume-header">
      <p class="eyebrow"><span class="ps1">~$</span> cat resume.txt</p>
      <h1>${escapeHtml(site.name)}</h1>
      <p class="resume-role">${escapeHtml(site.role)}</p>
      <p class="resume-status">${escapeHtml(site.status)}</p>
      <p class="resume-contact">
        <a href="mailto:${site.email}">${site.email}</a>
        <span aria-hidden="true">·</span>
        <a href="${site.github}">github.com/${escapeHtml(site.githubHandle)}</a>
        <span aria-hidden="true">·</span>
        <a href="/">youjiali.dev</a>
      </p>
    </header>

    <div class="resume-actions">
      <button class="button button-primary" type="button" data-print>打印 / 保存为 PDF</button>
      <a class="button" href="mailto:${site.email}">发邮件</a>
    </div>

    <section class="resume-section" aria-labelledby="resume-summary">
      <h2 id="resume-summary">Summary</h2>
      <p>${escapeHtml(resume.summary)}</p>
    </section>

    <section class="resume-section" aria-labelledby="resume-projects">
      <h2 id="resume-projects">Selected Projects</h2>
      <ul class="resume-projects">
        ${projects
          .map(
            (project) => `<li>
              <div class="resume-project-head">
                <strong>${escapeHtml(project.title)}</strong>
                <span class="resume-tech">${escapeHtml(project.language)}</span>
                ${statusBadge(project)}
              </div>
              <p>${escapeHtml(project.summary)}</p>
            </li>`,
          )
          .join('')}
      </ul>
    </section>

    <section class="resume-section" aria-labelledby="resume-skills">
      <h2 id="resume-skills">Skills</h2>
      <dl class="resume-skills">
        ${resume.skills
          .map(
            (group) => `<div>
              <dt>${escapeHtml(group.label)}</dt>
              <dd>${group.items.map((item) => escapeHtml(item)).join(' · ')}</dd>
            </div>`,
          )
          .join('')}
      </dl>
    </section>

    <section class="resume-section" aria-labelledby="resume-education">
      <h2 id="resume-education">Education</h2>
      <p>${escapeHtml(educationLine)}</p>
    </section>

    <section class="resume-section" aria-labelledby="resume-links">
      <h2 id="resume-links">Links</h2>
      <p>
        <a href="${site.github}">GitHub</a>
        <span aria-hidden="true">·</span>
        <a href="/projects/">Projects</a>
        <span aria-hidden="true">·</span>
        <a href="/writing/">Writing</a>
      </p>
    </section>
  </article>`;
}
