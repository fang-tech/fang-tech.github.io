import { type CollectionEntry, getCollection } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

export async function getPublishedPosts() {
	const posts = await getCollection('blog', ({ data }) => !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function postUrl(post: Post) {
	return `/blog/${post.id}/`;
}

/** 正文字数（汉字按字、英文按词）和按每分钟 400 字估算的阅读分钟数 */
export function readingStats(post: Post) {
	const text = (post.body ?? '').replace(/[#>*`_\-|[\]()]/g, ' ');
	const han = text.match(/\p{Script=Han}/gu)?.length ?? 0;
	const words = text.replace(/\p{Script=Han}/gu, ' ').match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
	const count = han + words;
	return { count, minutes: Math.max(1, Math.round(count / 400)) };
}

/** 正文开头的几段纯文字，给首页当摘要；跳过标题、代码块、表格、图片和分隔线，总长不超过 limit 个字符 */
export function excerpt(post: Post, limit = 240) {
	const blocks = (post.body ?? '').replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/);
	const paragraphs: string[] = [];
	let used = 0;
	for (const block of blocks) {
		const raw = block.trim();
		if (!raw || /^(#{1,6}\s|\||---|\*\*\*|!\[|<)/.test(raw)) continue;
		const text = raw
			.replace(/^\s*(>|[-*+]|\d+\.)\s+/gm, '')
			.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
			.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
			.replace(/[*`]/g, '')
			.replace(/\s*\n\s*/g, ' ')
			.trim();
		if (!text) continue;
		if (used + text.length > limit) {
			if (limit - used > 20) paragraphs.push(`${text.slice(0, limit - used)}…`);
			break;
		}
		paragraphs.push(text);
		used += text.length;
	}
	return paragraphs;
}

// frontmatter 里的 pubDate: 2026-12-01 按 UTC 零点解析，所以日期一律按 UTC 取，不受构建机时区影响
function parts(date: Date) {
	return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** 2026年12月1日 */
export function zhDate(date: Date) {
	const { y, m, d } = parts(date);
	return `${y}年${m}月${d}日`;
}

/** 2026-12-01 或 2026.12.01 */
export function numDate(date: Date, sep = '-') {
	const { y, m, d } = parts(date);
	return [y, pad(m), pad(d)].join(sep);
}

const HAN_DIGITS = '〇一二三四五六七八九';

/** 十一、二十三；100 及以上逐位写成 一〇三 */
export function hanNumber(n: number) {
	if (n < 10) return HAN_DIGITS[n];
	if (n >= 100) return [...String(n)].map((c) => HAN_DIGITS[Number(c)]).join('');
	const tens = Math.floor(n / 10);
	const ones = n % 10;
	return (tens > 1 ? HAN_DIGITS[tens] : '') + '十' + (ones ? HAN_DIGITS[ones] : '');
}

/** 二〇二六年十二月一日，竖排用 */
export function hanDate(date: Date) {
	const { y, m, d } = parts(date);
	return `${hanNumber(y)}年${hanNumber(m)}月${hanNumber(d)}日`;
}
