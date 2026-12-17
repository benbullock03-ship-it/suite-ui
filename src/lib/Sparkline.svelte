<script lang="ts">
	import { day, linear, linePath, type Point } from './chart.js';

	interface Props {
		points: Point[];
		label: string;
		width?: number;
		height?: number;
		color?: string;
	}

	let { points, label, width = 120, height = 32, color = 'var(--color-site-accent)' }: Props = $props();

	const path = $derived.by(() => {
		if (points.length < 2) return '';
		const values = points.map((p) => p.value);
		const x = linear(day(points[0].date), day(points.at(-1)!.date), 2, width - 2);
		const y = linear(Math.min(...values), Math.max(...values), height - 2, 2);
		return linePath(points, x, y);
	});
</script>

{#if path}
	<svg class="sparkline" viewBox="0 0 {width} {height}" {width} {height} role="img" aria-label={label}>
		<path d={path} fill="none" stroke={color} stroke-width="2" stroke-linejoin="round" />
	</svg>
{/if}

<style>
	.sparkline {
		display: block;
		max-width: 100%;
	}
</style>
