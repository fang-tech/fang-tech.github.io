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

## 候选设计

`design/candidates` 分支里有五套候选设计，每套在 `src/themes/<id>/` 下有自己的首页、文章页、样式和字体。构建时用环境变量 `BLOG_THEME` 选一套，不设时用 `kan`：

| id | 名字 | 首页是什么 |
| --- | --- | --- |
| `kan` | 刊 | 大报版式：最大的字是头条标题，下面是头条正文开头、近期、分栏和总目 |
| `term` | 终端 | 等宽字：左边是可以用 `j` / `k` 选行的文件列表，右边预览选中那篇的开头 |
| `ti` | 题 | 标题墙：文章标题用特大的黑体一行行排下去 |
| `ge` | 格 | 色块格子：每篇一块，颜色跟着第一个标签走，格子里是正文开头 |
| `zha` | 札 | 笔记：一篇接一篇的正文开头，日期和标签在页边 |

每套都有白天和黑夜两套颜色：默认跟随系统，顶栏的按钮可以切换并记住选择（`src/styles/scheme.css`、`src/components/ThemeToggle.astro`）。站名在每套里都只是顶栏上的一行小字。

```sh
BLOG_THEME=zha npm run dev
```

## 本地预览

```sh
npm install
npm run dev
```

## 旧站点

迁移前由 Hexo 生成的站点完整保留在 `archive/hexo-site` 分支。
