<script lang="ts">
	import '$lib/fonts.css';
	import '$lib/tokens.css';
	import {
		HeadlineFigures,
		IssueCard,
		MapLayout,
		MapRail,
		SiteHeader,
		SuiteBar,
		TrendChart,
		type Figure,
		type IssueCardData,
		type SearchHit,
		type Series
	} from '$lib/index.js';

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

	const vote: Figure[] = parties.slice(0, 4).map(([, label, color, base]) => ({
		label,
		value: String(base),
		unit: '%',
		color,
		range: `${base - 2} to ${base + 2} in the last 10 polls`
	}));

	const seats: SearchHit[] = ['Cardiff Central', 'Cardiff North', 'Cardiff South and Penarth', 'Caerphilly', 'Swansea West'].map(
		(label, i) => ({ id: `s${i}`, label, meta: 'Westminster seat' })
	);
	let query = $state('');
	let picked = $state<SearchHit | null>(null);
	let areaType = $state('wm');
	let sheetHeight = $state(0);
	const hits = $derived(seats.filter((s) => s.label.toLowerCase().includes(query.trim().toLowerCase())));
	const cells = Array.from({ length: 14 * 9 }, (_, i) => ({
		x: (i % 14) * 52 + (Math.floor(i / 14) % 2) * 26,
		y: Math.floor(i / 14) * 45,
		color: parties[(i * 7 + Math.floor(i / 5)) % 4][2]
	}));

	let theme = $state<'light' | 'dark'>('light');
	$effect(() => {
		document.documentElement.dataset.site = 'polls';
		document.documentElement.dataset.theme = theme;
	});
</script>

<svelte:head><title>suite-ui</title></svelte:head>

<SuiteBar current="polls" area="W06000015" issue="nhs" />
<SiteHeader
	name="pollmap.uk"
	links={[
		{ href: '/', label: 'Map' },
		{ href: '/issues', label: 'Issues' },
		{ href: '/polls', label: 'Polls' },
		{ href: '/about', label: 'About' }
	]}
	current="/"
/>
<MapLayout height="min(80svh, 760px)" {sheetHeight}>
	{#snippet rail()}
		<MapRail
			title={picked?.label ?? 'Choose a seat'}
			quiet={!picked}
			meta={picked ? ['Dec 2026', 'MRP estimate', 'Westminster seat'] : ['Dec 2026', 'MRP estimate']}
			areaOpen={!!picked}
			bind:query
			bind:sheetHeight
			{hits}
			onPick={(h) => (picked = h)}
			areaTypes={[
				{ value: 'wm', label: 'Westminster seats' },
				{ value: 'senedd', label: 'Senedd seats' }
			]}
			{areaType}
			onAreaType={(v) => (areaType = v)}
		>
			{#snippet figures()}
				<HeadlineFigures figures={vote.slice(0, 2)} label="Estimated vote share in this seat" />
			{/snippet}
			{#snippet legend()}
				<ul class="key">
					{#each parties.slice(0, 4) as [id, label, color] (id)}
						<li><span style:background={color}></span>{label}</li>
					{/each}
				</ul>
			{/snippet}
			<p>Seat estimates from a multilevel model of 35 polls. Not a forecast.</p>
			{#snippet source()}Source: pollmap.uk MRP, 1 Dec 2026{/snippet}
		</MapRail>
	{/snippet}
	<svg class="hexes" viewBox="-30 -30 760 440" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Stand-in map">
		{#each cells as c, i (i)}
			<polygon
				points="0,-26 22,-13 22,13 0,26 -22,13 -22,-13"
				transform="translate({c.x} {c.y})"
				fill={c.color}
				fill-opacity="0.8"
				stroke="var(--color-panel-bg)"
				stroke-width="2"
			/>
		{/each}
	</svg>
</MapLayout>
<main>
	<h1>suite-ui</h1>
	<button onclick={() => (theme = theme === 'light' ? 'dark' : 'light')}>Theme: {theme}</button>
	<h2>Headline figures</h2>
	<HeadlineFigures figures={vote} label="Westminster voting intention, GB" />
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
		font-family: var(--font-display);
		font-weight: 700;
	}
	.hexes {
		width: 100%;
		height: 100%;
		padding-bottom: var(--sheet-h);
		box-sizing: border-box;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-sm);
	}
	.key li {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}
	.key span {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 2px;
	}
	.cards {
		display: grid;
		gap: var(--space-2);
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
	}
</style>
