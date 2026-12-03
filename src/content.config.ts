import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

// 测试会用 BLOG_CONTENT_DIR 换成 tests/fixtures 里的文章，平时不用设
const base = process.env.BLOG_CONTENT_DIR ?? './src/content/blog';

function parseColumns(text: string) {
	const list: Record<string, unknown>[] = parse(text) ?? [];
	return list.map((column, order) => ({ ...column, id: String(column.name).trim(), order }));
}

const SITE_FILE = 'site.md';

const site = defineCollection({
	loader: glob({ base, pattern: SITE_FILE }),
	schema: z.object({
		title: z.string().trim().min(1),
		tabTitle: z.string().trim().min(1),
		tagline: z.string().trim().min(1),
		description: z.string().trim().min(1),
		links: z.array(z.object({ label: z.string().trim().min(1), url: z.string().url() })).default([]),
	}),
});

const columns = defineCollection({
	loader: file(`${base}/columns.yaml`, { parser: parseColumns }),
	schema: ({ image }) =>
		z.object({
			name: z.string().trim().min(1),
			icon: image(),
			description: z.string().default(''),
			order: z.number(),
		}),
});

const blog = defineCollection({
	loader: glob({ base, pattern: ['**/*.{md,mdx}', `!${SITE_FILE}`] }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string().default(''),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			// 标签和系列名会变成网址的一段，所以不能是空的
			tags: z.array(z.string().trim().min(1)).default([]),
			// 所属系列；不写时用第一个标签
			series: z.string().trim().min(1).optional(),
			column: reference('columns').optional(),
			draft: z.boolean().default(false),
		}),
});

export const collections = { blog, columns, site };
