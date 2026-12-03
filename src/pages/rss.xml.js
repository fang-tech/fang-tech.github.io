import rss from '@astrojs/rss';
import { getPublishedPosts } from '../lib/posts';
import { getSite } from '../lib/site';

export async function GET(context) {
	const site = (await getSite()).data;
	const posts = await getPublishedPosts();
	return rss({
		title: site.tabTitle,
		description: site.description,
		site: context.site,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			link: `/blog/${post.id}/`,
		})),
	});
}
