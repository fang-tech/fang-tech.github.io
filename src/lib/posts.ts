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

/** 一句话摘要：优先用 frontmatter 的 description，没有就取正文第一句 */
export function summary(post: Post) {
	if (post.data.description) return post.data.description;
	const first = excerpt(post, 120)[0] ?? '';
	return first.match(/^.*?[。！？!?]/)?.[0] ?? first;
}

const UNGROUPED = '其他';

/** 文章属于哪个系列：frontmatter 的 series，没写就用第一个标签，都没有归到「其他」 */
export function seriesOf(post: Post) {
	return post.data.series ?? post.data.tags[0] ?? UNGROUPED;
}

/** 按系列分组。系列内从旧到新（顺着读），系列之间按最近更新排，「其他」放最后。posts 新的在前。id 用作目录页里的锚点。 */
export function groupBySeries(posts: Post[]) {
	const groups = new Map<string, Post[]>();
	for (const post of posts) {
		const name = seriesOf(post);
		groups.set(name, [post, ...(groups.get(name) ?? [])]);
	}
	return [...groups]
		.map(([name, list]) => ({ name, id: urlSlug(name), posts: list }))
		.sort((a, b) => Number(a.name === UNGROUPED) - Number(b.name === UNGROUPED));
}

export type Column = CollectionEntry<'columns'>['data'] & { posts: Post[] };

export async function getColumns(posts: Post[]): Promise<Column[]> {
	const columns = await getCollection('columns');
	const names = new Set(columns.map((column) => column.id));
	for (const post of posts) {
		const name = post.data.column?.id;
		if (name && !names.has(name)) throw new Error(`文章 ${post.id} 的栏目「${name}」在 columns.yaml 里找不到（columns.yaml 写错时，构建日志开头有 file-loader 的报错）`);
	}
	return columns
		.sort((a, b) => a.data.order - b.data.order)
		.map((column) => ({ ...column.data, posts: posts.filter((post) => post.data.column?.id === column.id) }));
}

/** 每个标签有几篇，多的在前 */
export function tagCounts(posts: Post[]) {
	const counts = new Map<string, number>();
	for (const post of posts) {
		for (const tag of post.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}
	return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'));
}

/**
 * 把标签名、系列名变成能放进网址和锚点的写法：字母、数字（含中文）和 _ - . 原样保留，
 * 其余字符按 UTF-8 写成 ~ 加两位十六进制，例如 C# → C~23、LLM 推理 → LLM~20推理。
 * 不同的名字一定得到不同的结果。
 *
 * 不直接用 encodeURIComponent：Astro 生成目录时会把 # ? 这类字符再编码一次，
 * 链接和实际路径就对不上了。开头的点也转掉，免得生成隐藏目录。
 */
export function urlSlug(name: string) {
	return name.replace(/^\.|[^\p{L}\p{N}_.-]/gu, (char) =>
		[...new TextEncoder().encode(char)]
			.map((byte) => `~${byte.toString(16).toUpperCase().padStart(2, '0')}`)
			.join(''),
	);
}

export function tagUrl(tag: string) {
	return `/tags/${encodeURIComponent(urlSlug(tag))}/`;
}

export function columnUrl(name: string) {
	return `/columns/${encodeURIComponent(urlSlug(name))}/`;
}

export function seriesUrl(id: string) {
	return `/archive/#${encodeURIComponent(id)}`;
}

/** 去掉 Markdown 记号的正文，给站内搜索用 */
export function plainText(post: Post) {
	return (post.body ?? '')
		.replace(/^(```.*|\s*-{3,}\s*|\s*\*{3,}\s*)$/gm, '')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
		.replace(/[*`|]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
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
