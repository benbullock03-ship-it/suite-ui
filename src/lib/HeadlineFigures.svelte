<script lang="ts" module>
	export interface Figure {
		label: string;
		/** Already formatted, e.g. "28" or "1.2m". */
		value: string;
		/** Set smaller beside the value, e.g. "%". */
		unit?: string;
		/** A CSS colour, e.g. `var(--party-lab)`. */
		color: string;
		/** One line of context, e.g. "26 to 30 in the last 10 polls". */
		range?: string;
	}
</script>

<script lang="ts">
	interface Props {
		figures: Figure[];
		/** Names the row for screen readers, e.g. "Westminster voting intention". */
		label: string;
	}

	let { figures, label }: Props = $props();
</script>

<dl class="headline-figures" aria-label={label}>
	{#each figures as f (f.label)}
		<div class="figure" style:--key={f.color}>
			<dt>{f.label}</dt>
			<dd class="value">{f.value}{#if f.unit}<span class="unit">{f.unit}</span>{/if}</dd>
			{#if f.range}<dd class="range">{f.range}</dd>{/if}
		</div>
	{/each}
</dl>

<style>
	.headline-figures {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(6.25rem, 1fr));
		gap: var(--space-3) var(--space-2);
		margin: 0;
		font-family: var(--font-display);
		/* Proportional, never monospace: these are read as numbers, not compared down a column. */
		font-variant-numeric: lining-nums proportional-nums;
	}
	.figure {
		min-width: 0;
		padding-top: 0.625rem;
		border-top: 4px solid var(--key);
	}
	dt {
		overflow: hidden;
		color: var(--color-muted-fg);
		font-size: var(--text-sm);
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	dd {
		margin: 0;
	}
	.value {
		margin-top: 0.25rem;
		color: var(--color-slate);
		font-size: clamp(2rem, 3.6vw, 3rem);
		font-weight: 600;
		line-height: 1;
		letter-spacing: -0.03em;
	}
	.unit {
		margin-left: 0.06em;
		color: var(--color-muted-fg);
		font-size: 0.5em;
		font-weight: 500;
		letter-spacing: 0;
	}
	.range {
		margin-top: 0.375rem;
		color: var(--color-muted-fg);
		font-size: var(--text-xs);
		line-height: 1.4;
	}
</style>
