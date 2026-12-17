import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../test/axe.js';
import IssueCard from './IssueCard.svelte';
import SuiteBar from './SuiteBar.svelte';
import TrendChart from './TrendChart.svelte';
import { spreadLabels, type Series } from './chart.js';
import { freshness, type IssueCardData } from './card.js';
import { suiteHref } from './links.js';

const card: IssueCardData = {
	version: 1,
	slug: 'nhs',
	name: 'NHS',
	headline: 'Labour leads, in 9 of the last 10 polls',
	wording: 'Which party do you think would be best at handling the NHS?',
	sparkline: [
		{ date: '2026-10-01', value: 31 },
		{ date: '2026-11-01', value: 29 },
		{ date: '2026-12-01', value: 30 }
	],
	strength: 'from 4 pollsters',
	last_poll: '2026-12-07',
	updated: '2026-12-08',
	scope: 'national opinion, not local'
};

const series: Series[] = [
	{
		id: 'lab',
		label: 'Labour',
		color: 'var(--party-lab)',
		average: [
			{ date: '2026-11-01', value: 28.6 },
			{ date: '2026-12-01', value: 27.4 }
		],
		polls: [
			{ date: '2026-11-01', value: 30, title: 'YouGov, 1 Nov 2026' },
			{ date: '2026-11-15', value: 27 },
			{ date: '2026-12-01', value: 26 }
		]
	},
	{
		id: 'ref',
		label: 'Reform UK',
		color: 'var(--party-reform)',
		average: [
			{ date: '2026-11-01', value: 27.9 },
			{ date: '2026-12-01', value: 27.2 }
		],
		polls: [{ date: '2026-12-01', value: 28 }]
	}
];

describe('suiteHref', () => {
	it('carries area and issue in the query', () => {
		expect(suiteHref('https://datamap.uk/', { area: 'W06000015', issue: 'nhs' })).toBe(
			'https://datamap.uk/?area=W06000015&issue=nhs'
		);
		expect(suiteHref('https://pollmap.uk/', {})).toBe('https://pollmap.uk/');
	});
});

describe('SuiteBar', () => {
	it('shows Data, Polls, Chamber with the current site marked', async () => {
		const { container, getAllByRole } = render(SuiteBar, { current: 'polls', area: 'W06000015', issue: 'nhs' });
		const links = getAllByRole('link');
		expect(links.map((a) => a.textContent)).toEqual(['Data', 'Polls', 'Chamber']);
		expect(links.map((a) => a.getAttribute('aria-current'))).toEqual([null, 'page', null]);
		for (const a of links) expect(a.getAttribute('href')).toContain('area=W06000015&issue=nhs');
		expect(container.querySelector('nav')?.getAttribute('aria-label')).toBe('Suite');
		expect(await axeViolations(container)).toEqual([]);
	});

	it('takes base URLs for previews', () => {
		const { getAllByRole } = render(SuiteBar, { current: 'data', bases: { polls: 'http://localhost:4173/' } });
		expect(getAllByRole('link')[1].getAttribute('href')).toBe('http://localhost:4173/');
	});
});

describe('IssueCard', () => {
	it('shows headline, wording, strength, freshness, scope and badge', async () => {
		const { container, getByText } = render(IssueCard, { card, href: '/issues/nhs' });
		getByText(card.headline);
		getByText(`“${card.wording}”`);
		getByText('from 4 pollsters');
		getByText('last poll 7 Dec 2026, updated 8 Dec 2026');
		getByText('national opinion, not local');
		getByText('pollmap.uk');
		expect(container.querySelector('svg[role="img"]')).not.toBeNull();
		expect(await axeViolations(container)).toEqual([]);
	});

	it('says so when there is no polling yet', async () => {
		const { container, getByText } = render(IssueCard, { card: null, name: 'Defence' });
		getByText('Defence');
		getByText('No polling on this yet.');
		expect(await axeViolations(container)).toEqual([]);
	});
});

describe('TrendChart', () => {
	it('draws every poll as a ring, labels lines directly in whole numbers, and ships a table', async () => {
		const { container } = render(TrendChart, { series, title: 'Westminster voting intention', caveat: 'Plain average of 4 polls; not a forecast' });
		expect(container.querySelectorAll('circle.poll')).toHaveLength(4);
		expect([...container.querySelectorAll('text.end')].map((t) => t.textContent)).toEqual(['Labour 27', 'Reform UK 27']);
		expect(container.querySelector('.legend')).toBeNull();
		expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
		expect(container.querySelector('figcaption')?.textContent).toBe('Plain average of 4 polls; not a forecast');
		expect(await axeViolations(container)).toEqual([]);
	});

	it('draws no NaN coordinates with no data', () => {
		const { container } = render(TrendChart, { series: [], title: 'Empty' });
		expect(container.innerHTML).not.toContain('NaN');
	});

	it('spreads end labels that would overlap', () => {
		expect(spreadLabels([100, 104, 50], 14)).toEqual([100, 114, 50]);
	});
});

describe('freshness', () => {
	it('reads ISO dates as calendar dates', () => {
		expect(freshness('2026-01-31', '2026-02-01')).toBe('last poll 31 Jan 2026, updated 1 Feb 2026');
	});
});
