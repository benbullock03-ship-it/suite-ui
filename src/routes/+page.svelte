<script lang="ts">
	import '$lib/tokens.css';
	import { IssueCard, SuiteBar, TrendChart, type IssueCardData, type Series } from '$lib/index.js';

	const card: IssueCardData = {
		version: 1,
		slug: 'nhs',
		name: 'NHS',
		headline: 'Labour leads, in 9 of the last 10 polls',
		wording: 'Which party do you think would be best at handling the NHS?',
		sparkline: [30, 31, 29, 28, 30, 29, 31, 30].map((value, i) => ({ date: `2026-0${i + 1}-01`, value })),
		strength: 'from 4 pollsters',
		last_poll: '2026-12-07',
		updated: '2026-12-08',
		scope: 'national opinion, not local'
	};

	const parties: [string, string, string, number][] = [
		['lab', 'Labour', 'var(--party-lab)', 28],
		['ref', 'Reform UK', 'var(--party-reform)', 27],
		['con', 'Conservative', 'var(--party-con)', 18],
		['ld', 'Lib Dem', 'var(--party-ld)', 12],
		['grn', 'Green', 'var(--party-green)', 9]
	];
	const dates = ['2026-09-01', '2026-09-15', '2026-10-01', '2026-10-15', '2026-11-01', '2026-11-15', '2026-12-01'];
	const series: Series[] = parties.map(([id, label, color, base], k) => ({
		id,
		label,
		color,
		average: dates.map((date, i) => ({ date, value: base + Math.sin(i + k) })),
		polls: dates.map((date, i) => ({ date, value: base + Math.sin(i + k) + (((i * 7 + k * 3) % 5) - 2) }))
	}));

	let theme = $state<'light' | 'dark'>('light');
	$effect(() => {
		document.documentElement.dataset.site = 'polls';
		document.documentElement.dataset.theme = theme;
	});
</script>

<svelte:head><title>suite-ui</title></svelte:head>

<SuiteBar current="polls" area="W06000015" issue="nhs" />
<main>
	<h1>suite-ui</h1>
	<button onclick={() => (theme = theme === 'light' ? 'dark' : 'light')}>Theme: {theme}</button>
	<h2>Issue card</h2>
	<div class="cards">
		<IssueCard {card} href="#nhs" />
		<IssueCard card={null} name="Defence" />
	</div>
	<h2>Trend chart</h2>
	<TrendChart {series} title="Westminster voting intention, GB" caveat="Plain average of 35 polls; not a forecast" />
</main>

<style>
	:global(body) {
		margin: 0;
		background: var(--color-panel-bg);
		color: var(--color-slate);
		font-family: var(--font-sans);
	}
	main {
		max-width: 960px;
		margin: 0 auto;
		padding: var(--space-2);
	}
	h1,
	h2 {
		font-family: var(--font-serif);
	}
	.cards {
		display: grid;
		gap: var(--space-2);
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
	}
</style>
