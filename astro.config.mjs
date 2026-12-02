// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://fang-tech.github.io',
	integrations: [mdx(), sitemap()],
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Noto Serif SC',
			cssVariable: '--font-serif',
			weights: [400, 700, 900],
			styles: ['normal'],
			fallbacks: ['Songti SC', 'serif'],
		},
		{
			provider: fontProviders.google(),
			name: 'Instrument Serif',
			cssVariable: '--font-display',
			weights: [400],
			styles: ['normal', 'italic'],
			fallbacks: ['serif'],
		},
		{
			provider: fontProviders.google(),
			name: 'IBM Plex Mono',
			cssVariable: '--font-mono',
			weights: [400, 600],
			styles: ['normal'],
			fallbacks: ['monospace'],
		},
	],
	markdown: {
		// 代码配色由 global.css 里的 --astro-code-* 变量决定，白天和黑夜各一套
		shikiConfig: { theme: 'css-variables' },
	},
});
