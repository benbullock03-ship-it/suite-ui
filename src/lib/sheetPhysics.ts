// Lifted from datamap.uk frontend/src/lib/mapRail/sheetPhysics.ts; keep the two in step until S-335 moves datamap onto this.

/** Drag past a bound gives way less the further it goes (iOS-style rubber band). */
export function rubberBand(height: number, min: number, max: number, dimension: number): number {
	const band = (over: number) => (1 - 1 / ((over * 0.55) / dimension + 1)) * dimension;
	if (height < min) return min - band(min - height);
	if (height > max) return max + band(height - max);
	return height;
}

/** A flick carries the sheet on; px per ms, positive is upward (taller). */
export function settle(height: number, velocity: number, snaps: readonly number[]): number {
	const projected = height + velocity * 180;
	let best = snaps[0];
	for (const s of snaps) if (Math.abs(s - projected) < Math.abs(best - projected)) best = s;
	return best;
}

/** Settle time scales with the share of the sheet's travel covered: 200ms to 320ms. */
export function settleDuration(distance: number, travel: number): number {
	if (travel <= 0) return 200;
	return Math.round(200 + 120 * Math.min(1, Math.abs(distance) / travel));
}
