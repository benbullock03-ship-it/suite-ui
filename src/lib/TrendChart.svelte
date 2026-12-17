<script lang="ts">
	import { day, linear, linePath, spreadLabels, type Series } from './chart.js';
	import { shortDate } from './card.js';

	interface Props {
		series: Series[];
		/** What the chart shows, read out to screen readers. */
		title: string;
		/** One line under the chart, e.g. "Plain average of 11 polls; not a forecast". */
		caveat?: string;
		height?: number;
	}

	let { series, title, caveat, height = 320 }: Props = $props();
	// Drawn at the container's own width so text stays at its real size on phones.
	let measured = $state(0);
	const width = $derived(Math.max(360, measured || 640));

	const pad = { top: 12, right: 110, bottom: 24, left: 32 };

	const geom = $derived.by(() => {
		const all = series.flatMap((s) => [...s.average, ...s.polls]);
		const dates = all.map((p) => day(p.date));
		if (!dates.length) dates.push(0); // nothing to draw; keeps the scales finite
		const top = Math.max(10, Math.ceil(Math.max(0, ...all.map((p) => p.value)) / 10) * 10);
		const x = linear(Math.min(...dates), Math.max(...dates), pad.left, width - pad.right);
		const y = linear(0, top, height - pad.bottom, pad.top);
		const ticks = Array.from({ length: top / 10 + 1 }, (_, i) => i * 10);
		const ends = series.flatMap((s) => {
			const e = s.average.at(-1);
			return e ? [{ id: s.id, text: `${s.label} ${Math.round(e.value)}`, y: y(e.value) }] : [];
		});
		const ys = spreadLabels(ends.map((e) => e.y), 16);
		return { x, y, ticks, labels: ends.map((e, i) => ({ ...e, y: ys[i] })) };
	});

	const tableDates = $derived(
		[...new Set(series.flatMap((s) => s.average.map((p) => p.date)))].sort()
	);
	const byDate = $derived(series.map((s) => new Map(s.average.map((p) => [p.date, p.value]))));
</script>

<figure class="trend-chart">
	<div class="scroller" bind:clientWidth={measured}>
		<svg viewBox="0 0 {width} {height}" {width} {height} role="img" aria-label={title}>
			{#each geom.ticks as t (t)}
				<line class="grid" x1={pad.left} x2={width - pad.right} y1={geom.y(t)} y2={geom.y(t)} />
				<text class="tick" x={pad.left - 6} y={geom.y(t)} dy="0.32em" text-anchor="end">{t}</text>
			{/each}
			{#each series as s (s.id)}
				<g style="--c: {s.color}">
					{#each s.polls as p, j (j)}
						<circle class="poll" cx={geom.x(day(p.date))} cy={geom.y(p.value)} r="3">
							<title>{p.title ?? shortDate(p.date)}: {Math.round(p.value)}</title>
						</circle>
					{/each}
					<path class="avg" d={linePath(s.average, geom.x, geom.y)} />
				</g>
			{/each}
			{#each geom.labels as l (l.id)}
				<text class="end" x={width - pad.right + 6} y={l.y} dy="0.32em">{l.text}</text>
			{/each}
		</svg>
	</div>
	{#if caveat}<figcaption>{caveat}</figcaption>{/if}
	<details>
		<summary>Table</summary>
		<table>
			<caption>{title}</caption>
			<thead>
				<tr>
					<th scope="col">Date</th>
					{#each series as s (s.id)}<th scope="col">{s.label}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each tableDates as d (d)}
					<tr>
						<th scope="row">{shortDate(d)}</th>
						{#each series as s, i (s.id)}<td>{byDate[i].get(d) ?? ''}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</details>
</figure>

<style>
	.trend-chart {
		margin: 0;
		font-family: var(--font-sans);
		font-variant-numeric: tabular-nums;
		color: var(--color-slate);
	}
	.scroller {
		overflow-x: auto;
		direction: rtl;
	}
	svg {
		direction: ltr;
		display: block;
	}
	.grid {
		stroke: var(--color-border);
		stroke-width: 1;
	}
	.tick {
		fill: var(--color-muted-fg);
		font-size: 11px;
	}
	.poll {
		fill: none;
		stroke: var(--c);
		stroke-width: 1.25;
		opacity: 0.55;
	}
	.avg {
		fill: none;
		stroke: var(--c);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}
	.end {
		fill: var(--color-slate);
		font-size: 12px;
		font-weight: 700;
	}
	figcaption {
		font-size: var(--text-sm);
		color: var(--color-muted-fg);
		margin-top: 0.25rem;
	}
	details {
		margin-top: 0.5rem;
		font-size: var(--text-sm);
	}
	summary:focus-visible {
		outline: 2px solid var(--color-focus-ring);
	}
	table {
		border-collapse: collapse;
	}
	caption {
		text-align: left;
		color: var(--color-muted-fg);
	}
	th,
	td {
		padding: 0.15rem 0.6rem;
		text-align: right;
		border-bottom: 1px solid var(--color-border);
	}
	th[scope='row'] {
		text-align: left;
		font-weight: 400;
	}
</style>
