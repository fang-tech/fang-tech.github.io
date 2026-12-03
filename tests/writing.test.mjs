import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calendar, currentStreak, longestStreak, todayIn } from '../src/lib/writing.ts';

const writing = {
	'2026-11-20': 3,
	'2026-11-21': 5,
	'2026-11-22': 1,
	'2026-11-29': 2,
	'2026-11-30': 8,
	'2026-12-01': 4,
};

test('今天还没写时，连续天数从昨天往前数', () => {
	assert.equal(currentStreak(writing, '2026-12-01'), 3);
	assert.equal(currentStreak(writing, '2026-12-02'), 3);
	assert.equal(currentStreak(writing, '2026-12-03'), 0);
	assert.equal(currentStreak({}, '2026-12-03'), 0);
});

test('最长连续天数跨月也能算对', () => {
	assert.equal(longestStreak(writing), 3);
	assert.equal(longestStreak({ ...writing, '2026-11-23': 1, '2026-11-24': 1 }), 5);
	assert.equal(longestStreak({}), 0);
});

test('日历按周一到周日排，最后一列是今天所在的周，今天之后留空', () => {
	const weeks = calendar(writing, '2026-12-03');
	assert.equal(weeks.length, 53);
	assert.ok(weeks.every((week) => week.length === 7));
	const last = weeks.at(-1);
	assert.equal(last[0].day, '2026-11-30');
	assert.equal(last[3].day, '2026-12-03');
	assert.deepEqual(last.slice(4), [null, null, null]);
	assert.equal(weeks[0][0].day, '2025-12-01');
});

test('写得越多颜色越深，没写是 0', () => {
	const cells = calendar(writing, '2026-12-03').flat().filter(Boolean);
	const level = (day) => cells.find((cell) => cell.day === day).level;
	assert.equal(level('2026-12-02'), 0);
	assert.equal(level('2026-11-22'), 1);
	assert.equal(level('2026-11-30'), 4);
	assert.ok(cells.every((cell) => cell.level >= 0 && cell.level <= 4));
});

test('今天按博客所在时区算', () => {
	assert.equal(todayIn('Asia/Shanghai', new Date('2026-12-02T16:30:00Z')), '2026-12-03');
	assert.equal(todayIn('UTC', new Date('2026-12-02T16:30:00Z')), '2026-12-02');
});
