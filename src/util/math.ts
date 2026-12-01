export function clamp(n: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, n))
}

/** Fisher–Yates shuffle; returns a new array. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
	const pool = [...items]
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1))
		const tmp = pool[i]!
		pool[i] = pool[j]!
		pool[j] = tmp
	}
	return pool
}

/** Shuffle then take up to `count` items. */
export function sampleN<T>(
	items: readonly T[],
	count: number,
	random: () => number = Math.random,
): T[] {
	return shuffle(items, random).slice(0, Math.min(count, items.length))
}
