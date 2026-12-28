import { site } from '../site.config.mjs';
import { absoluteUrl, escapeHtml, jsonLd } from '../lib.mjs';

function navLinks(current) {
  return site.nav
    .map(
      (item) =>
        `<a href="${item.href}"${item.match === current ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`,
    )
    .join('');
}

export function layout({
  title,
  description,
  path,
  body,
  current = '',
  bodyClass = '',
  type = 'website',
  published = '',
  updated = '',
  tags = [],
  noindex = false,
  structuredData = null,
}) {
  const isPress = current === 'home';
  const canonical = absoluteUrl(path);
  const ogImage = absoluteUrl('/assets/og.png');
  const ogImageAlt = `${site.name} — ${site.role}`;
  const year = new Date().getFullYear();
  const pageTitle = title.includes(site.name) ? title : `${title} — ${site.name}`;

  const articleMeta = [
    published ? `<meta property="article:published_time" content="${escapeHtml(published)}">` : '',
    updated ? `<meta property="article:modified_time" content="${escapeHtml(updated)}">` : '',
    ...tags.map((tag) => `<meta property="article:tag" content="${escapeHtml(tag)}">`),
  ]
    .filter(Boolean)
    .join('\n  ');

  const jsonLdScript = structuredData
    ? `<script type="application/ld+json">${jsonLd(structuredData)}</script>`
    : '';

  return `<!doctype html>
<html lang="${site.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="${escapeHtml(type)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}">
  <meta name="theme-color" content="${isPress ? '#f9f1e6' : '#eef0ec'}">
  ${noindex ? '<meta name="robots" content="noindex">' : ''}
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(site.name)} RSS" href="/rss.xml">
  ${isPress
    ? '<link rel="stylesheet" href="/assets/press/fonts.css?v=5">\n  <link rel="stylesheet" href="/assets/press/press.css?v=5">'
    : '<link rel="stylesheet" href="/assets/main.css">'}
  ${articleMeta}
  ${jsonLdScript}
</head>
<body class="${escapeHtml(bodyClass)}" data-page="${escapeHtml(current)}">
  <a class="skip-link" href="#main">跳到正文</a>
  ${isPress ? body : `<div class="ambient" aria-hidden="true"><span class="ambient-grid"></span></div>
  <div class="page-shell">
    <header class="site-header">
      <nav class="site-nav" aria-label="主导航">${navLinks(current)}</nav>
    </header>
    <main id="main" class="site-main">
      ${body}
    </main>
    <footer class="site-footer">
      <div class="footer-row">
        <span>© ${year} ${escapeHtml(site.name)}</span>
        <span><a href="/rss.xml">rss.xml</a> · node + cloudflare pages</span>
      </div>
    </footer>
  </div>
  <script src="/assets/main.js" defer></script>`}
</body>
</html>`;
}
