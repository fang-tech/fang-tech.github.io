// 站内搜索：在标题、摘要、标签、系列和正文里找同时包含所有关键词的文章。
// 中文不分词，直接按子串匹配；标题命中的排在前面。

interface Entry {
	title: string;
	url: string;
	date: string;
	series: string;
	tags: string[];
	summary: string;
	text: string;
}

const MAX_RESULTS = 8;
const SNIPPET_RADIUS = 36;

let index: Promise<Entry[]> | undefined;
const loadIndex = () => (index ??= fetch('/search.json').then((response) => response.json()));

function score(entry: Entry, words: string[]) {
	const title = entry.title.toLowerCase();
	const head = `${entry.summary} ${entry.series} ${entry.tags.join(' ')}`.toLowerCase();
	const text = entry.text.toLowerCase();
	let total = 0;
	for (const word of words) {
		if (title.includes(word)) total += 100;
		else if (head.includes(word)) total += 10;
		else if (text.includes(word)) total += 1;
		else return 0;
	}
	return total;
}

/** 正文里第一个关键词前后的一小段，关键词用 <mark> 标出 */
function snippet(entry: Entry, words: string[]) {
	const text = entry.text;
	const lower = text.toLowerCase();
	const hit = words.map((word) => ({ word, at: lower.indexOf(word) })).find((found) => found.at !== -1);
	const line = document.createElement('span');
	line.className = 'search__snippet';
	if (!hit) {
		line.textContent = entry.summary;
		return line;
	}
	const start = Math.max(0, hit.at - SNIPPET_RADIUS);
	const end = Math.min(text.length, hit.at + hit.word.length + SNIPPET_RADIUS);
	const mark = document.createElement('mark');
	mark.textContent = text.slice(hit.at, hit.at + hit.word.length);
	line.append(start > 0 ? '…' : '', text.slice(start, hit.at), mark, text.slice(hit.at + hit.word.length, end), end < text.length ? '…' : '');
	return line;
}

function render(list: HTMLElement, entries: Entry[], words: string[]) {
	list.replaceChildren(
		...entries.map((entry) => {
			const link = document.createElement('a');
			link.href = entry.url;
			link.className = 'search__hit';
			const title = document.createElement('span');
			title.className = 'search__title';
			title.textContent = entry.title;
			const meta = document.createElement('span');
			meta.className = 'search__meta';
			meta.textContent = `${entry.date} · ${entry.series}`;
			link.append(title, meta, snippet(entry, words));
			const item = document.createElement('li');
			item.append(link);
			return item;
		}),
	);
}

for (const box of document.querySelectorAll<HTMLElement>('[data-search]')) {
	const input = box.querySelector<HTMLInputElement>('input')!;
	const panel = box.querySelector<HTMLElement>('[data-search-panel]')!;
	const list = box.querySelector<HTMLElement>('[data-search-results]')!;
	const status = box.querySelector<HTMLElement>('[data-search-status]')!;

	input.addEventListener('focus', loadIndex, { once: true });
	// 结果面板只在框里有字、并且焦点还在搜索里时显示
	input.addEventListener('focus', () => (panel.hidden = input.value.trim() === ''));
	box.addEventListener('focusout', (event) => {
		if (!box.contains(event.relatedTarget as Node | null)) panel.hidden = true;
	});
	// 点结果时不让输入框失焦，否则面板会在点击生效前收起（Safari 点链接不会把焦点移过去）
	panel.addEventListener('mousedown', (event) => event.preventDefault());
	input.addEventListener('input', async () => {
		const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
		panel.hidden = words.length === 0;
		if (words.length === 0) {
			list.replaceChildren();
			status.textContent = '';
			return;
		}
		const entries = await loadIndex();
		const hits = entries
			.map((entry) => ({ entry, points: score(entry, words) }))
			.filter((hit) => hit.points > 0)
			.sort((a, b) => b.points - a.points);
		render(list, hits.slice(0, MAX_RESULTS).map((hit) => hit.entry), words);
		status.textContent = hits.length === 0 ? '没有找到' : `${hits.length} 篇`;
	});
	input.addEventListener('keydown', (event) => {
		if (event.key !== 'Escape') return;
		input.value = '';
		input.dispatchEvent(new Event('input'));
		input.blur();
	});

	// 按 / 把光标放进搜索框
	document.addEventListener('keydown', (event) => {
		const typing = document.activeElement instanceof HTMLInputElement;
		if (event.key !== '/' || typing || event.metaKey || event.ctrlKey || event.altKey) return;
		event.preventDefault();
		input.focus();
	});
}
