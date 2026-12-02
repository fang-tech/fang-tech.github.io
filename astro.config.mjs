// @ts-check

import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// 候选设计放在 src/themes/<id>/，构建时用 BLOG_THEME 选一套：kan | juan | term | swiss
const theme = process.env.BLOG_THEME ?? 'kan';
const { fonts } = await import(`./src/themes/${theme}/fonts.mjs`);

// https://astro.build/config
export default defineConfig({
	site: 'https://fang-tech.github.io',
	integrations: [mdx(), sitemap()],
	fonts,
	markdown: {
		// 代码配色交给各主题 CSS 里的 --astro-code-* 变量
		shikiConfig: { theme: 'css-variables' },
	},
	vite: {
		resolve: {
			alias: { '@theme': fileURLToPath(new URL(`./src/themes/${theme}`, import.meta.url)) },
		},
	},
});
