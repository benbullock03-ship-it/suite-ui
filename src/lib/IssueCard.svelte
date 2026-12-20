<script lang="ts">
	import Sparkline from './Sparkline.svelte';
	import { freshness, type IssueCardData } from './card.js';

	interface Props {
		/** null when there is no polling on the issue yet. */
		card: IssueCardData | null;
		/** Issue name, used when card is null. */
		name?: string;
		href?: string;
		/** Source-site badge; the card's data is pollmap's. */
		badge?: string;
		headingLevel?: 2 | 3 | 4;
	}

	let { card, name, href, badge = 'pollmap.uk', headingLevel = 3 }: Props = $props();
	const title = $derived(card?.name ?? name ?? '');
</script>

<article class="issue-card">
	<header>
		<svelte:element this={`h${headingLevel}`} class="name">
			{#if href}<a {href}>{title}</a>{:else}{title}{/if}
		</svelte:element>
		<span class="badge">{badge}</span>
	</header>
	{#if card}
		<p class="headline">{card.headline}</p>
		<p class="wording">“{card.wording}”</p>
		<Sparkline points={card.sparkline} label="Trend for {card.name}" />
		<p class="strength">{card.strength}</p>
		<p class="meta">{freshness(card.last_poll, card.updated)}</p>
		<p class="meta">{card.scope}</p>
	{:else}
		<p class="empty">No polling on this yet.</p>
	{/if}
</article>

<style>
	.issue-card {
		background: var(--color-panel-bg);
		color: var(--color-slate);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: var(--space-2);
		font-family: var(--font-sans);
		font-variant-numeric: tabular-nums;
		display: grid;
		align-content: start;
		gap: 0.4rem;
	}
	header {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--space-1);
	}
	.name {
		font-family: var(--font-display);
		font-size: var(--text-lg);
		font-weight: 600;
		margin: 0;
	}
	.name a {
		color: inherit;
	}
	.name a:focus-visible {
		outline: 2px solid var(--color-focus-ring);
		outline-offset: 2px;
	}
	.badge {
		font-size: var(--text-xs);
		color: var(--color-muted-fg);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-pill);
		padding: 0 0.5rem;
		white-space: nowrap;
	}
	p {
		margin: 0;
	}
	.headline {
		font-size: var(--text-base);
		font-weight: 700;
	}
	.wording {
		font-size: var(--text-sm);
		color: var(--color-slate-mid);
	}
	.strength,
	.meta,
	.empty {
		font-size: var(--text-sm);
		color: var(--color-muted-fg);
	}
</style>
