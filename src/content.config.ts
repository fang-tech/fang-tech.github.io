import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// 测试会用 BLOG_CONTENT_DIR 换成 tests/fixtures 里的文章，平时不用设
	loader: glob({ base: process.env.BLOG_CONTENT_DIR ?? './src/content/blog', pattern: '**/*.{md,mdx}' }),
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
			draft: z.boolean().default(false),
		}),
});

export const collections = { blog };
