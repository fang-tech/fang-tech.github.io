import type { Post } from '../../lib/posts';

const FIELDS = 5;

/**
 * 按文章的第一个标签配色：标签按最早出现的先后依次领颜色，所以以后发新文章不会改掉旧标签的颜色。
 * 没有标签的文章用沙色。posts 是全部文章，新的在前。
 */
export function fieldPicker(posts: Post[]) {
	const byTag = new Map<string, string>();
	for (const post of [...posts].reverse()) {
		const tag = post.data.tags[0];
		if (tag && !byTag.has(tag)) byTag.set(tag, `var(--f${byTag.size % FIELDS})`);
	}
	return (post: Post) => byTag.get(post.data.tags[0] ?? '') ?? 'var(--f-sand)';
}
