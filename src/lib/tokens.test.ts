import { existsSync, readFileSync } from 'node:fs';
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
/** An `rgba()` laid over an opaque hex, as hex. */
function blend(rgba: string, under: string): string {
	const [r, g, b, a] = rgba.match(/[\d.]+/g)!.map(Number);
	return '#' + [r, g, b].map((c, i) => Math.round(c * a + rgb(under)[i] * 255 * (1 - a)).toString(16).padStart(2, '0')).join('');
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
	it('sets display and mono in self-hosted Geist, with no Lora left', () => {
		const fonts = readFileSync('src/lib/fonts.css', 'utf8');
		for (const [, file] of fonts.matchAll(/url\('\.\/([^']+)'\)/g)) expect(existsSync(`src/lib/${file}`), file).toBe(true);
		expect(fonts).toContain("font-family: 'Geist';");
		expect(fonts).toContain("font-family: 'Geist Mono';");
		expect(light['--font-display']).toMatch(/^'Geist',/);
		expect(light['--font-mono']).toMatch(/^'Geist Mono',/);
		expect(css + doc).not.toMatch(/Lora|JetBrains/);
	});

	it('ink text tints clear 4.5:1 on both rail surfaces', () => {
		for (const fg of ['--ink-fg-2', '--ink-fg-3']) {
			for (const bg of ['--color-panel-dark', '--color-panel-dark-elevated']) {
				expect(contrast(blend(light[fg], resolve(light, bg)), resolve(light, bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
			}
		}
	});

	// Owner ruling 20 Dec 2026: pollmap is ink plus a muted slate-teal; Reform UK's #12B6CF (sat ~0.84) stays the loud one.
	it('pollmap accent is a muted slate-teal that clears 4.5:1 in both themes', () => {
		for (const [theme, t] of Object.entries({ pollsLight, pollsDark })) {
			const accent = resolve(t, '--color-site-accent');
			const [r, g, b] = rgb(accent);
			const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
			const sat = (max - min) / (1 - Math.abs(2 * l - 1));
			const d = max - min;
			const hue = max === r ? (60 * ((g - b) / d) + 360) % 360 : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
			expect(hue, `${theme} hue of ${accent}`).toBeGreaterThanOrEqual(180);
			expect(hue, `${theme} hue of ${accent}`).toBeLessThanOrEqual(200);
			expect(sat, `${theme} saturation of ${accent}`).toBeLessThanOrEqual(0.6);
			for (const token of ['--color-link', '--color-accent-text']) expect(resolve(t, token)).toBe(accent);
			expect(contrast(accent, resolve(t, '--color-panel-bg')), `${theme} accent on panel`).toBeGreaterThanOrEqual(4.5);
			expect(contrast(resolve(t, '--color-site-accent-fg'), accent), `${theme} fg on accent`).toBeGreaterThanOrEqual(4.5);
		}
		expect(resolve(pollsLight, '--color-site-accent-fg')).toBe('#ffffff');
	});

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
