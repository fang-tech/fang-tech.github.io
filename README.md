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
description: 可选，首页、列表页和 RSS 里的一句话摘要；不写时取正文第一句
tags: [可选]
series: 可选，所属系列；不写时用第一个标签
draft: false
---

正文
```

`title`、`pubDate` 必填，缺了构建会失败；`draft: true` 的文章不会发布。

## 首页和其他页面

- 首页：上面是最新几篇（标题加一句话摘要），下面是按系列分组的完整目录，另有搜索、标签和项目。目录里同一系列的文章从旧到新排，方便顺着读。
- `/tags/` 和 `/tags/<标签>/`：标签列表和每个标签下的文章。
- `/about/`：关于页，内容在 `src/about.md`。
- 项目：首页的一栏，内容在 `src/data/projects.ts`。
- 搜索：构建时生成 `/search.json`，搜索框第一次用到时才下载，在标题、摘要、标签、系列和正文里按子串匹配（`src/scripts/search.ts`）。按 `/` 可以直接把光标放进搜索框。

## 候选设计

`design/candidates` 分支里有三套候选设计，每套在 `src/themes/<id>/` 下有自己的首页、文章页、样式和字体。构建时用环境变量 `BLOG_THEME` 选一套，不设时用 `zha`：

| id | 名字 | 样子 |
| --- | --- | --- |
| `term` | 终端 | 等宽字加一种荧光绿：左边是最新几篇和目录树，可以用 `j` / `k` 选行；右边固定着搜索、标签和项目 |
| `ti` | 题 | 最新几篇的标题用特大的黑体一行行排下去，下面依次是搜索、目录、标签、项目 |
| `zha` | 札 | 细宋体的笔记：页边写日期、系列名和栏目名，右边放内容 |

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
