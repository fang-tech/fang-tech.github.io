import { fontProviders } from 'astro/config';

export const fonts = [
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
];
