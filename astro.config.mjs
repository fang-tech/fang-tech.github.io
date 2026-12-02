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
			weights: [400, 700],
			styles: ['normal'],
			fallbacks: ['serif'],
		},
	],
});
