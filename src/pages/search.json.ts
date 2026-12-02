import type { APIRoute } from 'astro';
import { getPublishedPosts, numDate, plainText, postUrl, seriesOf, summary } from '../lib/posts';

// 站内搜索的索引：构建时生成一份 JSON，搜索框第一次用到时才下载
export const GET: APIRoute = async () => {
	const posts = await getPublishedPosts();
	const index = posts.map((post) => ({
		title: post.data.title,
		url: postUrl(post),
		date: numDate(post.data.pubDate),
		series: seriesOf(post),
		tags: post.data.tags,
		summary: summary(post),
		text: plainText(post),
	}));
	return new Response(JSON.stringify(index), { headers: { 'content-type': 'application/json' } });
};
