import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/lib/tokens.css', 'utf8');
const doc = readFileSync('docs/design-tokens.md', 'utf8');

// --color-gold: the doc names it only as the hero ring it replaced; datamap.uk no longer defines it.
const RETIRED = new Set(['--color-gold']);

function block(selector: string): Record<string, string> {
	const start = css.indexOf(`${selector} {`);
	const body = css.slice(start, css.indexOf('}', start));
	return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const light = block(':root');
const dark = { ...light, ...block(":root[data-theme='dark']") };
const pollsLight = { ...light, ...block(":root[data-site='polls']") };
const pollsDark = { ...dark, ...block(":root[data-theme='dark'][data-site='polls']") };

function rgb(hex: string): number[] {
	const h = hex.replace('#', '');
	return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}
function luminance(hex: string): number {
	const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}
function resolve(t: Record<string, string>, name: string): string {
	let v = t[name];
	while (v?.startsWith('var(')) v = t[v.slice(4, -1)];
	return v;
}

describe('tokens', () => {
	it('defines every token datamap.uk design-tokens.md names', () => {
		const named = [...new Set(doc.match(/--[a-z0-9-]*[a-z0-9](?![\w*-])/g) ?? [])].filter(
			(t) => !/-X(-|$)/.test(t) && !RETIRED.has(t)
		);
		expect(named.length).toBeGreaterThan(8);
		const missing = named.filter((t) => !new RegExp(`${t}:`).test(css));
		expect(missing).toEqual([]);
	});

	it('mirrors the dark block in the system-dark media query', () => {
		const media = css.slice(css.indexOf('@media (prefers-color-scheme: dark)'));
		for (const name of Object.keys(block(":root[data-theme='dark']"))) {
			expect(media, name).toContain(`${name}:`);
		}
	});

	const textPairs: [string, string][] = [
		['--color-slate', '--color-panel-bg'],
		['--color-slate-mid', '--color-panel-bg'],
		['--color-muted-fg', '--color-panel-bg'],
		['--color-link', '--color-panel-bg'],
		['--color-accent-text', '--color-panel-bg'],
		['--ink-fg', '--color-panel-dark']
	];
	for (const [theme, t] of Object.entries({ light, dark, pollsLight, pollsDark })) {
		it(`text clears 4.5:1 in ${theme}`, () => {
			for (const [fg, bg] of textPairs) {
				expect(contrast(resolve(t, fg), resolve(t, bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
			}
			expect(contrast(resolve(t, '--color-site-accent-fg'), resolve(t, '--color-site-accent'))).toBeGreaterThanOrEqual(4.5);
		});
		it(`focus ring clears 3:1 in ${theme}`, () => {
			expect(contrast(resolve(t, '--color-focus-ring'), resolve(t, '--color-panel-bg'))).toBeGreaterThanOrEqual(3);
			expect(contrast(resolve(t, '--color-focus-ring-on-dark'), resolve(t, '--color-panel-dark'))).toBeGreaterThanOrEqual(3);
		});
	}
});
