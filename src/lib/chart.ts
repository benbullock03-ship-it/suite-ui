export interface Point {
	date: string;
	value: number;
}

export interface Poll extends Point {
	href?: string;
	/** e.g. "YouGov, 3-4 Dec 2026". */
	title?: string;
}

export interface Series {
	id: string;
	label: string;
	/** A CSS colour, normally var(--party-*). */
	color: string;
	average: Point[];
	polls: Poll[];
}

export const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

export function linear(d0: number, d1: number, r0: number, r1: number) {
	const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
	return (v: number) => r0 + (v - d0) * k;
}

export function linePath(points: Point[], x: (t: number) => number, y: (v: number) => number): string {
	return points.map((p, i) => `${i ? 'L' : 'M'}${x(day(p.date)).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
}

/** Spread label y positions so no two are closer than `gap`, keeping their order. */
export function spreadLabels(ys: number[], gap: number): number[] {
	const order = ys.map((y, i) => [y, i]).sort((a, b) => a[0] - b[0]);
	const out = new Array<number>(ys.length);
	let last = -Infinity;
	for (const [y, i] of order) {
		const placed = Math.max(y, last + gap);
		out[i] = placed;
		last = placed;
	}
	return out;
}
