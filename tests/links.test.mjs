// 用 tests/fixtures/blog 里带特殊字符的标签和系列构建一遍站点，然后像静态服务器那样去找每个链接指向的文件。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'tests/.dist');
const TAGS = ['C#', 'C++', '.NET', 'LLM 推理', 'Q&A', '100%', 'a?b', '进程管理'];
const SERIES = ['C#', 'C++', '.NET', '进程管理'];

const read = (...parts) => fs.readFileSync(path.join(dist, ...parts), 'utf8');

const unescape = (html) =>
	html
		.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
		.replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&amp;/g, '&');

/** 页面里每个链接的地址和它里面某个 class 的文字 */
function links(html, hrefPrefix, nameClass) {
	const pattern = new RegExp(`<a href="(${hrefPrefix}[^"]*)"[^>]*>\\s*<span class="${nameClass}"[^>]*>([^<]*)</span>`, 'g');
	return [...html.matchAll(pattern)].map(([, href, name]) => ({ href: unescape(href), name: unescape(name) }));
}

before(() => {
	fs.rmSync(dist, { recursive: true, force: true });
	try {
		execFileSync('npx', ['astro', 'build', '--outDir', dist], {
			cwd: root,
			env: { ...process.env, BLOG_CONTENT_DIR: './tests/fixtures/blog' },
			stdio: 'pipe',
		});
	} catch (error) {
		// 把构建自己的输出带出来，否则只能看到一串 Buffer
		throw new Error(`astro build 失败：\n${error.stdout}\n${error.stderr}`);
	}
});

test('每个标签链接都能打开，页面标题是原来的标签名', () => {
	const found = links(read('tags', 'index.html'), '/tags/', 'tags__name');
	assert.deepEqual(found.map((link) => link.name).sort(), [...TAGS].sort());

	for (const { href, name } of found) {
		// 静态服务器把路径解码一次，再在目录里找 index.html
		const file = path.join(decodeURIComponent(new URL(href, 'http://localhost').pathname), 'index.html');
		assert.ok(fs.existsSync(path.join(dist, file)), `标签「${name}」的链接 ${href} 指向的 ${file} 不存在`);
		const title = unescape(/<h1[^>]*>([^<]*)<\/h1>/.exec(read(file))[1]);
		assert.equal(title, name);
	}
});

test('首页的系列链接能跳到目录页里对应的一段', () => {
	const found = links(read('index.html'), '/archive/#', 'series__name');
	assert.deepEqual(found.map((link) => link.name).sort(), [...SERIES].sort());

	const archive = read('archive', 'index.html');
	const ids = [...archive.matchAll(/<section class="group" id="([^"]*)"/g)].map(([, id]) => unescape(id));
	assert.equal(new Set(ids).size, SERIES.length, '目录页里每个系列要有自己的 id');
	for (const { href, name } of found) {
		// 浏览器把 # 后面的部分解码之后去找同名的 id
		const id = decodeURIComponent(new URL(href, 'http://localhost').hash.slice(1));
		assert.ok(ids.includes(id), `系列「${name}」的链接 ${href} 在目录页里找不到 id="${id}"`);
	}
});

function columnLinks(html) {
	const pattern = /<a href="(\/columns\/[^"]*)"[^>]*><img src="([^"]*)"[^>]*><span class="columns__name">([^<]*)<\/span>/g;
	return [...html.matchAll(pattern)].map(([, href, icon, name]) => ({ href: unescape(href), icon, name: unescape(name) }));
}

test('栏目按 columns.yaml 的顺序排，每个栏目链接都能打开，带图标和它自己的文章', () => {
	const COLUMNS = { 系统: ['丁'], 'C#': ['甲'], 'Q&A 100%': [] };

	const found = columnLinks(read('columns', 'index.html'));
	assert.deepEqual(
		found.map((link) => link.name),
		Object.keys(COLUMNS),
	);
	assert.deepEqual(columnLinks(read('index.html')), found);

	for (const { href, icon, name } of found) {
		assert.ok(fs.existsSync(path.join(dist, icon)), `栏目「${name}」的图标 ${icon} 不存在`);
		const file = path.join(decodeURIComponent(new URL(href, 'http://localhost').pathname), 'index.html');
		assert.ok(fs.existsSync(path.join(dist, file)), `栏目「${name}」的链接 ${href} 指向的 ${file} 不存在`);
		const html = read(file);
		assert.equal(unescape(/<h1[^>]*>([^<]*)<\/h1>/.exec(html)[1]), name);
		const titles = [...html.matchAll(/<span class="rows__title">([^<]*)<\/span>/g)].map(([, title]) => title);
		assert.deepEqual(titles, COLUMNS[name]);
	}
});

test('站点名、标语、页脚链接和关于页都取自 site.md，site.md 不算文章', () => {
	const home = read('index.html');
	assert.match(home, /<a class="mast__name" href="\/">测试站（Test）<\/a>/);
	assert.match(home, /<title>测试站（Test）<\/title>/);
	assert.match(home, /<span>测试标语<\/span>\s*<span>共 4 篇 · 连续写作 \d+ 天<\/span>/);
	assert.match(home, /<a class="draw" href="https:\/\/example.com\/">\s*主页\s*<\/a>/);
	assert.ok(!fs.existsSync(path.join(dist, 'blog', 'site')), 'site.md 不应该生成文章页');

	const about = read('about', 'index.html');
	assert.match(about, /<title>关于 · 测试站（Test）<\/title>/);
	assert.match(about, /<p>关于页正文。<\/p>/);
	assert.match(read('rss.xml'), /<title>测试站（Test）<\/title>/);
});
