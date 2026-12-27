---
title: site
slug: site
status: 待部署
statusTone: progress
summary: 用 Markdown 构建静态站，用 WebGL 表现纸面和湿墨。
language: Node.js / CSS
year: 2026
order: 3
updated: 2026-12-01
---

## 问题

旧站是 Hexo + Butterfly。它能跑，但每次想写一篇文章，先要处理主题配置、插件和构建报错。写作变成了调试主题。

这个站只保留三件事：

1. Markdown 写内容。
2. 一个构建脚本生成 HTML。
3. 静态文件部署到 CDN。

## 约束

- 不用前端框架。
- 脚本负责首页动效、搜索、阅读窗和简历打印。
- 不引入 Web Font。
- 页面在禁用 JS 后仍可读。
- 站点本身要能作为项目展示。

## 架构

```text
content/*.md
     │
     ▼
build.mjs  ──  Markdown → HTML
     │         模板 / RSS / sitemap
     ▼
  public/
     │
     ▼
Cloudflare Pages
```

构建期使用三个库：`markdown-it`、`gray-matter`、`shiki`。它们不会进入浏览器。

## 取舍

| 选择 | 代价 |
|---|---|
| 自写模板 | 没有现成插件，分页、标签页要自己写 |
| 不用 CMS | 写作必须经过 Git，不能在线编辑 |
| 零客户端框架 | 没有 SPA 路由，页面切换是整页刷新 |
| 技术印刷长卷 | 替换底图时要重新校准朱红曲线与文字位置 |

## 结果

- 静态 HTML 输出，无数据库、无服务端运行时。
- 首页用 TWGL 管理光照纹理，关闭脚本仍可打开全部项目。
- 内容、模板、样式全部在 Git 里，可 diff、可回滚。
- 部署目标是 Cloudflare Pages，推送即发布；域名接入后上线。

## 相关文章

- [为什么我不再用博客框架](/writing/why-no-framework/)
