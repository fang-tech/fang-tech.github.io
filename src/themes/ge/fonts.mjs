import { fontProviders } from 'astro/config';

export const fonts = [
	{
		provider: fontProviders.google(),
		name: 'Bricolage Grotesque',
		cssVariable: '--font-latin',
		weights: [500, 800],
		styles: ['normal'],
		fallbacks: ['sans-serif'],
	},
	{
		provider: fontProviders.google(),
		name: 'Noto Sans SC',
		cssVariable: '--font-sans',
		weights: [400, 500, 900],
		styles: ['normal'],
		fallbacks: ['PingFang SC', 'sans-serif'],
	},
	{
		provider: fontProviders.google(),
		name: 'JetBrains Mono',
		cssVariable: '--font-mono',
		weights: [400],
		styles: ['normal'],
		fallbacks: ['monospace'],
	},
];
