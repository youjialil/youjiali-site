import { site } from './site.config.mjs';

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

export function escapeXml(value = '') {
  return escapeHtml(value);
}

export function absoluteUrl(pathname = '/') {
  return new URL(pathname, site.url).href;
}

export function formatDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value ?? '');
  return date.toISOString().slice(0, 10);
}

export function readingTime(content = '') {
  const text = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\s+/g, '');
  return Math.max(1, Math.ceil(text.length / 500));
}

export function excerpt(content = '', length = 120) {
  const text = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= length) return text;
  return `${text.slice(0, length).trim()}…`;
}

export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function jsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function tagList(tags = []) {
  if (!tags.length) return '';
  return `<ul class="tag-list" aria-label="标签">${tags
    .map((tag) => `<li><span class="tag">#${escapeHtml(tag)}</span></li>`)
    .join('')}</ul>`;
}
