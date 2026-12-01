import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import { createHighlighter } from 'shiki';
import { author, site } from './site.config.mjs';
import {
  absoluteUrl,
  escapeHtml,
  escapeXml,
  excerpt,
  formatDate,
  readingTime,
  slugify,
} from './lib.mjs';
import { layout } from './templates/layout.mjs';
import { renderHome } from './templates/home.mjs';
import { renderProject, renderProjectIndex } from './templates/project.mjs';
import { renderPost, renderWritingIndex } from './templates/post.mjs';
import { renderAbout } from './templates/about.mjs';
import { renderResume } from './templates/resume.mjs';
import { renderNotFound } from './templates/not-found.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = path.join(rootDir, 'content');
const publicDir = path.join(rootDir, 'public');
const assetsSrc = path.join(rootDir, 'src', 'assets');

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const today = localDate();

async function readMarkdownDir(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name);

  return Promise.all(
    files.map(async (file) => {
      const raw = await fs.readFile(path.join(dir, file), 'utf8');
      const { data, content } = matter(raw);
      const base = file.replace(/\.md$/, '');
      const slug = data.slug || base.replace(/^\d{4}-\d{2}-\d{2}-/, '');
      return { ...data, slug, content, sourceFile: base };
    }),
  );
}

async function loadContent() {
  const posts = (await readMarkdownDir(path.join(contentDir, 'posts')))
    .filter((post) => post.draft !== true)
    .map((post) => ({
      ...post,
      date: formatDate(post.date),
      updated: post.updated ? formatDate(post.updated) : '',
      summary: post.summary || excerpt(post.content),
      readingTime: readingTime(post.content),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  const projects = (await readMarkdownDir(path.join(contentDir, 'projects')))
    .filter((project) => project.draft !== true)
    .map((project) => ({
      ...project,
      updated: project.updated ? formatDate(project.updated) : today,
      summary: project.summary || excerpt(project.content),
      order: Number(project.order ?? 99),
      year: project.year ? String(project.year) : '',
    }))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

  const pages = await readMarkdownDir(path.join(contentDir, 'pages'));
  const about = pages.find((page) => page.slug === 'about');
  if (!about) throw new Error('Missing content/pages/about.md');

  return { posts, projects, about };
}

async function copyDir(source, destination) {
  await fs.mkdir(destination, { recursive: true });
  const entries = await fs.readdir(source, { withFileTypes: true });
  for (const entry of entries) {
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      await copyDir(from, to);
    } else if (entry.isFile()) {
      await fs.copyFile(from, to);
    }
  }
}

async function writePage(relativePath, html) {
  const target = path.join(publicDir, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, html, 'utf8');
}

function createMarkdown(highlighter) {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
    highlight(code, lang) {
      if (!lang) {
        return `<pre class="code-block"><code>${escapeHtml(code)}</code></pre>`;
      }
      try {
        return highlighter.codeToHtml(code, { lang, theme: 'github-light-high-contrast' });
      } catch {
        return `<pre class="code-block"><code>${escapeHtml(code)}</code></pre>`;
      }
    },
  });

  const defaultHeadingOpen =
    md.renderer.rules.heading_open ||
    ((tokens, index, options, env, self) => self.renderToken(tokens, index, options));

  md.renderer.rules.heading_open = (tokens, index, options, env, self) => {
    const inline = tokens[index + 1];
    if (inline?.type === 'inline') {
      const id = slugify(inline.content);
      if (id) tokens[index].attrSet('id', id);
    }
    return defaultHeadingOpen(tokens, index, options, env, self);
  };

  const defaultLinkOpen =
    md.renderer.rules.link_open ||
    ((tokens, index, options, env, self) => self.renderToken(tokens, index, options));

  md.renderer.rules.link_open = (tokens, index, options, env, self) => {
    const href = tokens[index].attrGet('href') || '';
    if (/^https?:\/\//.test(href) && !href.startsWith(site.url)) {
      tokens[index].attrSet('target', '_blank');
      tokens[index].attrSet('rel', 'noopener noreferrer');
    }
    return defaultLinkOpen(tokens, index, options, env, self);
  };

  return md;
}

function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    jobTitle: author.jobTitle,
    description: author.description,
    sameAs: author.sameAs,
    email: `mailto:${site.email}`,
  };
}

function postSchema(post) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: {
      '@type': 'Person',
      name: site.name,
      url: site.url,
    },
    mainEntityOfPage: absoluteUrl(`/writing/${post.slug}/`),
    url: absoluteUrl(`/writing/${post.slug}/`),
  };
}

function projectSchema(project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.title,
    description: project.summary,
    programmingLanguage: project.language,
    codeRepository: project.repo || undefined,
    author: {
      '@type': 'Person',
      name: site.name,
      url: site.url,
    },
    url: absoluteUrl(`/projects/${project.slug}/`),
  };
}

function buildRss(posts) {
  const lastBuildDate = posts[0]?.date
    ? new Date(`${posts[0].date}T00:00:00Z`).toUTCString()
    : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url = `${site.url}/writing/${post.slug}/`;
      const pubDate = new Date(`${post.date}T00:00:00Z`).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.summary)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)} — ${escapeXml(site.role)}</title>
    <link>${escapeXml(site.url)}/</link>
    <description>${escapeXml(site.description)}</description>
    <language>zh-cn</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(site.url)}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
}

function buildSitemap({ posts, projects }) {
  const latestPost = posts[0]?.date || today;
  const latestProject = projects
    .map((project) => project.updated)
    .sort()
    .at(-1) || today;

  const entries = [
    { loc: '/', lastmod: latestPost > latestProject ? latestPost : latestProject },
    { loc: '/projects/', lastmod: latestProject },
    ...projects.map((project) => ({
      loc: `/projects/${project.slug}/`,
      lastmod: project.updated,
    })),
    { loc: '/writing/', lastmod: latestPost },
    ...posts.map((post) => ({ loc: `/writing/${post.slug}/`, lastmod: post.date })),
    { loc: '/about/', lastmod: today },
    { loc: '/resume/', lastmod: today },
  ];

  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(`${site.url}${entry.loc}`)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

export async function build() {
  const started = performance.now();
  const { posts, projects, about } = await loadContent();

  await fs.rm(publicDir, { recursive: true, force: true });
  await fs.mkdir(publicDir, { recursive: true });

  const highlighter = await createHighlighter({
    themes: ['github-light-high-contrast'],
    langs: ['go', 'rust', 'javascript', 'typescript', 'bash', 'json', 'yaml', 'html', 'css', 'markdown', 'diff'],
  });
  const md = createMarkdown(highlighter);

  // Home
  await writePage(
    'index.html',
    layout({
      title: `${site.name} — ${site.role}`,
      description: site.description,
      path: '/',
      body: renderHome({ projects, posts }),
      current: 'home',
      structuredData: personSchema(),
    }),
  );

  // Projects
  await writePage(
    'projects/index.html',
    layout({
      title: '项目',
      description: 'youjiali 的项目：redis-lite、loadr，以及这个站点。',
      path: '/projects/',
      body: renderProjectIndex({ projects }),
      current: 'projects',
    }),
  );

  for (const [index, project] of projects.entries()) {
    const body = md.render(project.content);
    await writePage(
      `projects/${project.slug}/index.html`,
      layout({
        title: project.title,
        description: project.summary,
        path: `/projects/${project.slug}/`,
        body: renderProject({
          project,
          body,
          previous: projects[index - 1],
          next: projects[index + 1],
        }),
        current: 'projects',
        type: 'article',
        updated: project.updated,
        tags: [project.language],
        structuredData: projectSchema(project),
      }),
    );
  }

  // Writing
  await writePage(
    'writing/index.html',
    layout({
      title: '文章',
      description: '和项目直接相关的设计取舍、基准方法与真实 bug。',
      path: '/writing/',
      body: renderWritingIndex({ posts }),
      current: 'writing',
    }),
  );

  for (const [index, post] of posts.entries()) {
    const body = md.render(post.content);
    await writePage(
      `writing/${post.slug}/index.html`,
      layout({
        title: post.title,
        description: post.summary,
        path: `/writing/${post.slug}/`,
        body: renderPost({
          post,
          body,
          previous: posts[index - 1],
          next: posts[index + 1],
        }),
        current: 'writing',
        type: 'article',
        published: post.date,
        updated: post.updated || post.date,
        tags: post.tags || [],
        structuredData: postSchema(post),
      }),
    );
  }

  // About
  const aboutBody = md.render(about.content);
  await writePage(
    'about/index.html',
    layout({
      title: about.title,
      description: about.summary || excerpt(about.content),
      path: '/about/',
      body: renderAbout({ page: about, body: aboutBody }),
      current: 'about',
      structuredData: personSchema(),
    }),
  );

  // Resume
  await writePage(
    'resume/index.html',
    layout({
      title: '简历',
      description: `${site.name} 的一页简历：Go 后端、基础设施与开发者工具。`,
      path: '/resume/',
      body: renderResume({ projects }),
      current: 'resume',
      bodyClass: 'resume-page',
      structuredData: personSchema(),
    }),
  );

  // 404
  await writePage(
    '404.html',
    layout({
      title: '404',
      description: '页面不存在。',
      path: '/404.html',
      body: renderNotFound(),
      noindex: true,
    }),
  );

  // Assets
  await copyDir(assetsSrc, path.join(publicDir, 'assets'));
  await fs.copyFile(
    path.join(rootDir, 'src', 'styles', 'main.css'),
    path.join(publicDir, 'assets', 'main.css'),
  );
  await fs.copyFile(
    path.join(rootDir, 'src', 'scripts', 'main.js'),
    path.join(publicDir, 'assets', 'main.js'),
  );

  // Metadata and server rules
  await writePage('rss.xml', buildRss(posts));
  await writePage('sitemap.xml', buildSitemap({ posts, projects }));
  await writePage(
    'robots.txt',
    `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`,
  );
  await writePage(
    '_headers',
    `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/*
  Cache-Control: public, max-age=3600
`,
  );
  await writePage(
    'site.webmanifest',
    JSON.stringify(
      {
        name: site.name,
        short_name: site.name,
        description: site.description,
        start_url: '/',
        display: 'standalone',
        background_color: '#eef0ec',
        theme_color: '#eef0ec',
        icons: [
          {
            src: '/assets/favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      null,
      2,
    ),
  );

  highlighter.dispose?.();

  const elapsed = Math.round(performance.now() - started);
  console.log(`[build] ${posts.length} posts, ${projects.length} projects, ${projects.length + posts.length + 6} routes`);
  console.log(`[build] public/ written in ${elapsed}ms`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
