# youjiali.dev

Personal site for **youjiali** — Go backend, infrastructure, and developer tools.

No frontend framework. No CMS. Markdown in, static HTML out.

## Stack

- **Build:** Node.js 22+, `build.mjs`
- **Markdown:** `markdown-it`
- **Frontmatter:** `gray-matter`
- **Code highlighting:** `shiki` (build time only)
- **Client runtime:** one tiny JS file for print only
- **Hosting:** Cloudflare Pages

## Commands

```bash
npm install
npm run build    # generate public/
npm run dev      # build, serve on http://localhost:4173, rebuild on change
npm run preview  # serve an existing public/ build
```

## Structure

```text
content/
  pages/          # about.md
  posts/          # dated Markdown posts
  projects/       # project pages
docs/
  plan.md         # 建站方案与路线图
  domain-setup.md # youjiali.dev 接入 Cloudflare Pages 的步骤与原因
src/
  assets/         # favicon, avatar, OG image and static assets
  scripts/        # client JS
  styles/         # CSS
  templates/      # HTML templates
  build.mjs       # the entire build pipeline
  dev.mjs         # local server with rebuilds
  lib.mjs         # escaping, dates, excerpts
  og-card.html    # 1200×630 social card source
  server.mjs      # static file server
  site.config.mjs # name, URL, email, nav, resume data
public/           # generated, do not edit
```

## Writing a post

Create `content/posts/YYYY-MM-DD-slug.md`:

```markdown
---
title: 标题
date: 2026-12-01
summary: 一句话摘要。
tags: [go, redis]
---

正文。
```

The slug is the filename without the date prefix unless `slug` is set in frontmatter. Drafts are hidden with `draft: true`.

## Writing a project

Create `content/projects/slug.md`:

```markdown
---
title: redis-lite
slug: redis-lite
status: 开发中
statusTone: progress
summary: 一句话说明。
language: Go
year: 2027
metric: 待测量 · Redis 7 同机 QPS / p50 / p99
repo: https://github.com/youjialil/redis-lite
order: 1
updated: 2026-12-01
---

项目详情。
```

`statusTone` controls the badge: `live`, `progress`, or `planning`. `metric` appears in the project row and detail header; omit it or write `待测量` until a number is measured. `repo` is optional; without it the row shows “repo: 待公开”. The project page intentionally has no fake benchmark numbers; add results only after they are measured.

## Editing site identity

Open `src/site.config.mjs`:

- `site.url` — canonical domain.
- `site.email` — public email.
- `site.github` — GitHub profile.
- `site.status` — e.g. internship availability.
- `resume` — summary, skills, education.

## Deploying to Cloudflare Pages

1. Push this repository to GitHub.
2. In Cloudflare Pages, create a project from the repo.
3. Build command: `npm run build`
4. Output directory: `public`
5. Node version: 22 (`.nvmrc` is included).
6. Add the custom domain `youjiali.dev`.

`public/_headers` adds basic security headers. `public/robots.txt`, `rss.xml`, and `sitemap.xml` are generated at build time.

## Design constraints

- No client-side framework, no hydration.
- Cool stone terminal theme; system sans body, monospace for commands, code, and metadata.
- CSS-only ambient light background: two slow blue/violet glows behind the content column; disabled for `prefers-reduced-motion` and hidden in print.
- One blinking cursor on the home hero only; static under `prefers-reduced-motion`.
- No web fonts; system fonts only.
- Minimal top navigation; the footer is a colophon, not the primary nav.
- Content must remain readable with JavaScript disabled.
- OG card: 1200×630 PNG at `src/assets/og.png`, sourced from `src/og-card.html`.
- Target: Lighthouse ≥ 95, LCP < 1.5s, client JS < 5KB.

## Before launch

- [ ] Confirm `github.com/youjialil` is the right account (display name `youjiali`).
- [ ] Set up `hi@youjiali.dev` with Cloudflare Email Routing.
- [ ] Run `npm run build` and check every link.
- [ ] Check `og:image` with a social preview debugger.
- [ ] Test on a phone and on a mainland China network.
- [ ] Add real benchmark numbers to project pages only after measuring.
