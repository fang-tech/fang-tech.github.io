# fang-tech.github.io

用 [Astro](https://astro.build) 构建、通过 GitHub Pages 发布的博客：https://yuan.is-a.dev

## 文章从哪来

文章源文件在 [fang-tech/Knowledge](https://github.com/fang-tech/Knowledge) 的 `blog/` 目录。Knowledge 的 `Publish Blog` workflow 会把 `blog/` 整个同步到本仓库的 `src/content/blog/`，推送后触发本仓库的 `Deploy Astro Blog` workflow 构建并部署。

`src/content/blog/` 是同步出来的镜像，不要在这里直接改文章，下次同步会覆盖。

## 站点信息

站点名、标语、简介、页脚链接和关于页写在 Knowledge 的 `blog/site.md`，和文章一起同步过来（本仓库 `src/content/blog/site.md` 是它的镜像）：

```md
---
title: 方天宇（愿）          # 顶栏站名、页脚版权
tabTitle: fang’s blog        # 浏览器标签页、RSS 的标题
tagline: 技术博客            # 顶栏下面左边那行小字
description: 方天宇（愿）的技术博客  # 搜索引擎和 RSS 的简介
links:                        # 页脚「关于」「RSS」后面的外链，可以写多个
  - label: GitHub
    url: https://github.com/fang-tech
---

关于页的正文（Markdown）
```

`site.md` 不会被当成文章；缺了它或者字段不对，构建会失败。

`src/data/writing.json` 也是同步时生成的：`Publish Blog` 统计 Knowledge 里 `blog/` 下 Markdown 文件每天新增的行数（按北京时间分天），写成 `{"2026-12-01": 9}` 这样的格式，供写作记录使用。不要手改。

`Deploy Astro Blog` 每天北京时间 0:05 定时重新构建一次，这样哪天没写，连续天数也会按时归零。

## 文章格式

```md
---
title: 文章标题
pubDate: 2026-12-01
description: 可选，首页、列表页和 RSS 里的一句话摘要；不写时取正文第一句
tags: [可选]
series: 可选，所属系列；不写时用第一个标签
column: 可选，所属栏目，必须是 columns.yaml 里有的栏目名
draft: false
---

正文
```

`title`、`pubDate` 必填，缺了构建会失败；`draft: true` 的文章不会发布。

## 栏目

栏目是比系列大的分类，配置在 Knowledge 的 `blog/columns.yaml`，和文章一起同步过来：

```yaml
- name: 建站          # 栏目名，文章的 column 写这个
  icon: icons/site.svg # 图标，相对 columns.yaml 的图片路径，svg、png、jpg 都行
  description: 可选，一句话介绍
```

首页按文件里的顺序显示前三个，`/columns/` 列出全部。文章的 `column` 写了不存在的栏目，或者图标文件找不到，构建都会失败。

## 首页和其他页面

- 首页：在常见的电脑屏幕上一屏放完，不用往下滑。左边是最新三篇（标题加一句话摘要），右边是系列、标签、栏目。每一栏都有上限，放不下的去目录页和标签页看；标题最多两行、摘要一行，再长就用省略号截掉，所以页面高度不会被内容撑开。窄屏和手机上改成上下排，可以往下滑。
- 搜索：顶栏右上角的小框，结果在框下面弹出；手机上平时只是一个图标，点一下展开。构建时生成 `/search.json`，搜索框第一次用到时才下载，在标题、摘要、标签、系列和正文里按子串匹配（`src/scripts/search.ts`）。按 `/` 可以直接把光标放进搜索框。
- `/archive/`：完整目录，按系列分组，系列内从旧到新，方便顺着读。最上面是「写作记录」：过去一年每天一格，颜色越深当天写得越多，旁边是当前连续、最长连续和一年里写了几天；首页顶栏也显示当前连续写作天数。
- `/tags/` 和 `/tags/<标签>/`：标签列表和每个标签下的文章。标签名里字母、数字、中文以外的字符在网址里写成 `~` 加十六进制（`C#` 的页面是 `/tags/C~23/`），页面上显示的仍是原来的名字。
- `/columns/` 和 `/columns/<栏目>/`：栏目列表和每个栏目下的文章，网址写法和标签一样。
- `/about/`：关于页，内容是 `site.md` 的正文。

## 样式

版式是大报的样子：灰白新闻纸、墨黑、一种报头红，站名只是顶栏上的一行小字。

- 颜色、字号和版式都在 `src/styles/global.css`。开头的 `--paper`、`--ink`、`--accent` 三个变量各用 `light-dark(白天色, 黑夜色)` 给出两套颜色，其余颜色由它们混出来。
- 比例按黄金比例（φ ≈ 1.618）来，取值都在 `global.css` 开头的变量里，改版式时从里面选，不要另写数字：
  - 分栏 `--wide` / `--narrow`：宽栏比窄栏 1.618 : 1，分栏线在 61.8% 处。首页是文章在左（宽）、系列标签栏目在右（窄）；文章页是目录在左（窄）、正文在右（宽）；目录页是系列名在左（窄）、文章列表在右（宽）。
  - 字号 `--text-s`、`--text`、`--text-1` … `--text-7`：正文 18px，每级乘 √φ ≈ 1.272（14、18、23、29、37、47、60、76、97），隔一级正好差 1.618 倍。
  - 行高 `--lead-body` 1.618（正文）、`--lead-head` 1.272（标题）、`--lead-display` 1.128（特大标题）。
  - 间距 `--s3` … `--s89`：斐波那契数列 3、5、8、13、21、34、55、89，相邻两项的比趋近 φ。
  - 正文一行最多 38 个字，再宽就留白。
- 白天 / 黑夜默认跟随系统，顶栏的按钮可以切换并记住选择（`src/styles/scheme.css`、`src/components/ThemeToggle.astro`）。`light-dark()` 需要 Chrome 123、Safari 17.5、Firefox 120 及以上。
- 字体在 `astro.config.mjs` 里声明，构建时下载并随站点发布。

## 本地预览

```sh
npm install
npm run dev
```

## 测试

```sh
npm test
```

用 `tests/fixtures/blog/` 里带特殊字符的标签和系列（`C#`、`C++`、`.NET`、`LLM 推理` 等）构建一遍站点，检查每个标签链接和系列链接指向的页面确实存在、标题是原来的名字。PR 上会自动跑（`.github/workflows/test.yml`）。构建用环境变量 `BLOG_CONTENT_DIR` 换掉文章目录，平时不用设。

## 旧站点

迁移前由 Hexo 生成的站点完整保留在 `archive/hexo-site` 分支。
