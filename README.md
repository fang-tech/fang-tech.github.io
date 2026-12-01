# fang-tech.github.io

用 [Astro](https://astro.build) 构建、通过 GitHub Pages 发布的博客：https://fang-tech.github.io

## 文章从哪来

文章源文件在 [fang-tech/Knowledge](https://github.com/fang-tech/Knowledge) 的 `blog/` 目录。Knowledge 的 `Publish Blog` workflow 会把 `blog/` 整个同步到本仓库的 `src/content/blog/`，推送后触发本仓库的 `Deploy Astro Blog` workflow 构建并部署。

`src/content/blog/` 是同步出来的镜像，不要在这里直接改文章，下次同步会覆盖。

## 文章格式

```md
---
title: 文章标题
pubDate: 2026-12-01
description: 可选，列表页和 RSS 里的摘要
tags: [可选]
draft: false
---

正文
```

`title`、`pubDate` 必填，缺了构建会失败；`draft: true` 的文章不会发布。

## 本地预览

```sh
npm install
npm run dev
```

## 旧站点

迁移前由 Hexo 生成的站点完整保留在 `archive/hexo-site` 分支。
