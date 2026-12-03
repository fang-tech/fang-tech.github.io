export type Writing = Record<string, number>;

export interface Cell {
	day: string;
	count: number;
	level: number;
}

const DAY_MS = 86_400_000;

function addDays(day: string, n: number) {
	return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

function mondayIndex(day: string) {
	return (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export function todayIn(timeZone: string, now = new Date()) {
	return new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
}

export function currentStreak(writing: Writing, today: string) {
	let day = writing[today] ? today : addDays(today, -1);
	let streak = 0;
	while (writing[day]) {
		streak += 1;
		day = addDays(day, -1);
	}
	return streak;
}

export function longestStreak(writing: Writing) {
	let longest = 0;
	for (const start of Object.keys(writing)) {
		if (!writing[start] || writing[addDays(start, -1)]) continue;
		let length = 0;
		while (writing[addDays(start, length)]) length += 1;
		longest = Math.max(longest, length);
	}
	return longest;
}

export function calendar(writing: Writing, today: string, weeks = 53): (Cell | null)[][] {
	const start = addDays(today, -mondayIndex(today) - (weeks - 1) * 7);
	const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
	const counts = days
		.filter((day) => day <= today)
		.map((day) => writing[day] ?? 0)
		.filter((count) => count > 0)
		.sort((a, b) => a - b);
	const quartiles = [0.25, 0.5, 0.75].map((p) => counts[Math.floor(p * (counts.length - 1))]);
	const levelOf = (count: number) => (count > 0 ? 1 + quartiles.filter((q) => count > q).length : 0);

	return Array.from({ length: weeks }, (_, week) =>
		days.slice(week * 7, week * 7 + 7).map((day) => {
			if (day > today) return null;
			const count = writing[day] ?? 0;
			return { day, count, level: levelOf(count) };
		}),
	);
}
