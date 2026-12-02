import { fontProviders } from 'astro/config';

export const fonts = [
	{
		provider: fontProviders.google(),
		name: 'JetBrains Mono',
		cssVariable: '--font-mono',
		weights: [400, 700, 800],
		styles: ['normal'],
		fallbacks: ['monospace'],
	},
	{
		provider: fontProviders.google(),
		name: 'Noto Sans SC',
		cssVariable: '--font-sans',
		weights: [400, 700],
		styles: ['normal'],
		fallbacks: ['PingFang SC', 'sans-serif'],
	},
];
