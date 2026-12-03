import { getEntry } from 'astro:content';

export async function getSite() {
	const entry = await getEntry('site', 'site');
	if (!entry) throw new Error('找不到 site.md：站点名、简介和页脚链接写在 Knowledge 的 blog/site.md 里');
	return entry;
}
