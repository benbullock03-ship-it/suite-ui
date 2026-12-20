import { readFileSync } from 'node:fs';
import { createRawSnippet } from 'svelte';
import { fireEvent, render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../test/axe.js';
import HeadlineFigures from './HeadlineFigures.svelte';
import MapLayout from './MapLayout.svelte';
import MapRail from './MapRail.svelte';
import SiteHeader from './SiteHeader.svelte';

const html = (s: string) => createRawSnippet(() => ({ render: () => s }));

describe('SiteHeader', () => {
	it('names the site and marks the current section', async () => {
		const links = [
			{ href: '/', label: 'Map' },
			{ href: '/issues', label: 'Issues' },
			{ href: '/polls', label: 'Polls' }
		];
		const { container, getByRole, getAllByRole } = render(SiteHeader, { name: 'pollmap.uk', links, current: '/issues' });
		expect(getByRole('link', { name: 'pollmap.uk' }).getAttribute('href')).toBe('/');
		const nav = getAllByRole('link').slice(1);
		expect(nav.map((a) => a.getAttribute('aria-current'))).toEqual([null, 'page', null]);
		expect(await axeViolations(container)).toEqual([]);
	});

	it('shows a logo beside the name when given one, and keeps the link named by the name', async () => {
		const { container, getByRole } = render(SiteHeader, { name: 'pollmap.uk', links: [], mark: '/favicon.svg' });
		const link = getByRole('link', { name: 'pollmap.uk' });
		expect(link.querySelector('img')?.getAttribute('src')).toBe('/favicon.svg');
		expect(link.classList.contains('has-mark')).toBe(true);
		expect(await axeViolations(container)).toEqual([]);
	});
});

describe('HeadlineFigures', () => {
	const figures = [
		{ label: 'Labour', value: '28', unit: '%', color: 'var(--party-lab)', range: '26 to 30 in the last 10 polls' },
		{ label: 'Reform UK', value: '27', unit: '%', color: 'var(--party-reform)' }
	];

	it('pairs each value with its label and range', async () => {
		const { container } = render(HeadlineFigures, { figures, label: 'Westminster voting intention' });
		expect([...container.querySelectorAll('dt')].map((d) => d.textContent)).toEqual(['Labour', 'Reform UK']);
		expect([...container.querySelectorAll('.value')].map((d) => d.textContent)).toEqual(['28%', '27%']);
		expect(container.querySelectorAll('.range')).toHaveLength(1);
		expect(await axeViolations(container)).toEqual([]);
	});

	it('sets figures in proportional numerals, never monospace', () => {
		const src = readFileSync('src/lib/HeadlineFigures.svelte', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
		expect(src).toContain('proportional-nums');
		expect(src).not.toMatch(/font-mono|monospace|tabular-nums/);
	});
});

describe('MapRail', () => {
	const hits = [
		{ id: 'W1', label: 'Cardiff Central', meta: 'Senedd seat' },
		{ id: 'W2', label: 'Cardiff North', meta: 'Senedd seat' }
	];

	it('shows the area, its figures, legend and source', async () => {
		const { container, getByRole } = render(MapRail, {
			title: 'Cardiff Central',
			meta: ['Dec 2026', 'MRP'],
			figures: html('<p>Labour 31%</p>'),
			legend: html('<p>Key</p>'),
			source: html('<span>Source: test</span>')
		});
		getByRole('heading', { name: 'Cardiff Central' });
		expect(container.querySelector('.figures')?.textContent).toBe('Labour 31%');
		expect(container.querySelector('.source')?.textContent).toBe('Source: test');
		expect(await axeViolations(container)).toEqual([]);
	});

	it('searches by keyboard and picks a hit', async () => {
		const onPick = vi.fn();
		const { getByRole, getAllByRole } = render(MapRail, { title: 'Choose a seat', quiet: true, onPick, hits, query: 'Card' });
		const box = getByRole('combobox');
		expect(getAllByRole('option')).toHaveLength(2);
		await fireEvent.keyDown(box, { key: 'ArrowDown' });
		await fireEvent.keyDown(box, { key: 'Enter' });
		expect(onPick).toHaveBeenCalledWith(hits[1]);
	});

	it('says when nothing matches', () => {
		const { getByRole } = render(MapRail, { title: 'Choose a seat', onPick: () => {}, hits: [], query: 'zzz' });
		expect(getByRole('status').textContent).toBe('Nothing matches “zzz”.');
	});

	it('offers the area-type switch only with two or more types', async () => {
		const onAreaType = vi.fn();
		const areaTypes = [
			{ value: 'senedd', label: 'Senedd seats' },
			{ value: 'wm', label: 'Westminster seats' }
		];
		const { getByRole } = render(MapRail, { title: 'Wales', areaTypes, areaType: 'senedd', onAreaType });
		await fireEvent.change(getByRole('combobox', { name: 'Areas' }), { target: { value: 'wm' } });
		expect(onAreaType).toHaveBeenCalledWith('wm');
		const one = render(MapRail, { title: 'Wales', areaTypes: areaTypes.slice(0, 1) });
		expect(one.container.querySelector('select')).toBeNull();
	});

	it('collapses to a button carrying the title', async () => {
		const { getByRole } = render(MapRail, { title: 'Cardiff Central' });
		await fireEvent.click(getByRole('button', { name: 'Hide panel' }));
		getByRole('button', { name: 'Cardiff Central' });
	});
});

describe('MapLayout', () => {
	it('places the rail beside the map and passes the sheet height', () => {
		const { container } = render(MapLayout, {
			rail: html('<aside class="r">rail</aside>'),
			children: html('<div class="m">map</div>'),
			sheetHeight: 120
		});
		const shell = container.querySelector('.map-layout') as HTMLElement;
		expect(shell.firstElementChild?.className).toBe('r');
		expect(shell.querySelector('.map .m')).not.toBeNull();
		expect(shell.style.getPropertyValue('--sheet-h')).toBe('120px');
	});
});
