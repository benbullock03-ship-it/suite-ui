import { describe, expect, it } from 'vitest';
import { rubberBand, settle, settleDuration } from './sheetPhysics.js';

describe('rubberBand', () => {
	it('passes heights inside the bounds through', () => {
		expect(rubberBand(300, 100, 700, 844)).toBe(300);
	});
	it('gives way less than the finger past a bound', () => {
		const past = rubberBand(800, 100, 700, 844);
		expect(past).toBeGreaterThan(700);
		expect(past).toBeLessThan(800);
		expect(rubberBand(0, 100, 700, 844)).toBeGreaterThan(0);
	});
});

describe('settle', () => {
	const snaps = [120, 422, 776];
	it('goes to the nearest snap when released still', () => {
		expect(settle(380, 0, snaps)).toBe(422);
	});
	it('carries a flick past the nearest snap', () => {
		expect(settle(440, 2.5, snaps)).toBe(776);
		expect(settle(400, -2, snaps)).toBe(120);
	});
});

describe('settleDuration', () => {
	it('runs from 200ms on a short hop to 320ms across the whole travel', () => {
		expect(settleDuration(0, 650)).toBe(200);
		expect(settleDuration(650, 650)).toBe(320);
		expect(settleDuration(325, 650)).toBe(260);
	});
	it('falls back to the short time with no travel measured', () => {
		expect(settleDuration(100, 0)).toBe(200);
	});
});
