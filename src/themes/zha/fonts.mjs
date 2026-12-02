import { fontProviders } from 'astro/config';

export const fonts = [
	{
		provider: fontProviders.google(),
		name: 'Noto Serif SC',
		cssVariable: '--font-serif',
		weights: [300, 400, 700],
		styles: ['normal'],
		fallbacks: ['Songti SC', 'serif'],
	},
	{
		provider: fontProviders.google(),
		name: 'IBM Plex Mono',
		cssVariable: '--font-mono',
		weights: [400],
		styles: ['normal'],
		fallbacks: ['monospace'],
	},
];
