<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** A MapRail; it sits left at desktop widths and becomes a bottom sheet at 700px and under. */
		rail: Snippet;
		/** The map itself. */
		children: Snippet;
		/** CSS height of the shell: `100%` fills a full-page parent; a site embedding the map in a page passes e.g. `min(80svh, 720px)`. */
		height?: string;
		/** The rail's bound `sheetHeight`, so map controls can sit above the phone sheet via `--sheet-h`. */
		sheetHeight?: number;
	}

	let { rail, children, height = '100%', sheetHeight = 0 }: Props = $props();
</script>

<div class="map-layout" style:height style:--sheet-h="{sheetHeight}px">
	{@render rail()}
	<div class="map">{@render children()}</div>
</div>

<style>
	.map-layout {
		position: relative;
		display: flex;
		min-height: 20rem;
		overflow: hidden;
		background: var(--ink-0);
	}
	.map {
		position: relative;
		flex: 1;
		min-width: 0;
		min-height: 0;
		overflow: hidden;
		background: var(--color-slate-light);
	}
	@media (max-width: 700px) {
		.map-layout {
			min-height: 28rem;
		}
	}
</style>
