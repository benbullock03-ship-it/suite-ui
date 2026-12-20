<script lang="ts" module>
	export interface SearchHit {
		id: string;
		label: string;
		/** A short second line, e.g. the area type. */
		meta?: string;
	}
	export interface AreaTypeOption {
		value: string;
		label: string;
	}
	export type Snap = 'peek' | 'half' | 'full';
</script>

<script lang="ts">
	// Lifted from datamap.uk frontend/src/lib/mapRail/MapRail.svelte: orientation, width, ink register and phone sheet.
	import { onMount, tick, type Snippet } from 'svelte';
	import { rubberBand, settle, settleDuration } from './sheetPhysics.js';

	interface Props {
		/** The selected area's name, or a prompt such as "Choose a seat" (set `quiet`). */
		title: string;
		quiet?: boolean;
		/** Short facts under the title: period, source, area type. */
		meta?: string[];
		label?: string;
		collapsed?: boolean;
		/** An area is selected: the phone sheet lifts from peek to show it. */
		areaOpen?: boolean;
		query?: string;
		searchLabel?: string;
		searchPlaceholder?: string;
		hits?: SearchHit[];
		/** A lookup for the query is in flight, so an empty list is not yet "no match". */
		searching?: boolean;
		/** Shows the search field. */
		onPick?: (hit: SearchHit) => void;
		areaTypes?: AreaTypeOption[];
		areaType?: string;
		onAreaType?: (value: string) => void;
		snap?: Snap;
		sheetHeight?: number;
		moving?: boolean;
		figures?: Snippet;
		legend?: Snippet;
		children?: Snippet;
		source?: Snippet;
		footer?: Snippet;
	}

	let {
		title,
		quiet = false,
		meta = [],
		label = 'Map controls',
		collapsed = $bindable(false),
		areaOpen = false,
		query = $bindable(''),
		searchLabel = 'Search',
		searchPlaceholder = 'Name or postcode',
		hits = [],
		searching = false,
		onPick,
		areaTypes = [],
		areaType,
		onAreaType,
		snap = $bindable('peek'),
		sheetHeight = $bindable(0),
		moving = $bindable(false),
		figures,
		legend,
		children,
		source,
		footer
	}: Props = $props();

	const SNAP_NAMES: Record<Snap, string> = { peek: 'small', half: 'half height', full: 'full height' };
	const PHONE = '(max-width: 700px)';
	const uid = $props.id();

	let activeHit = $state(0);
	let searchEl = $state<HTMLInputElement | null>(null);
	let railEl = $state<HTMLElement | null>(null);
	let plateEl = $state<HTMLElement | null>(null);
	const searchOpen = $derived(query.trim().length >= 2);

	$effect(() => {
		void hits;
		activeHit = 0;
	});

	function choose(hit: SearchHit) {
		query = '';
		searchEl?.blur();
		onPick?.(hit);
	}

	function onSearchKey(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (hits.length) activeHit = Math.min(hits.length - 1, activeHit + 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			activeHit = Math.max(0, activeHit - 1);
		} else if (e.key === 'Enter' && hits[activeHit]) {
			e.preventDefault();
			choose(hits[activeHit]);
		} else if (e.key === 'Escape') {
			query = '';
		}
	}

	async function setCollapsed(v: boolean) {
		collapsed = v;
		await tick();
		railEl?.querySelector<HTMLElement>(v ? '.expand' : '.collapse')?.focus();
	}

	// Phone sheet: sized, not translated, so its last rows stay reachable.
	let phone = $state(false);
	let parentH = $state(0);
	let heightPx = $state(0);
	let dragging = $state(false);
	const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function snaps() {
		return {
			peek: Math.round((plateEl?.offsetHeight ?? 150) + 28),
			half: Math.round(parentH * 0.52),
			full: Math.round(parentH - 8)
		};
	}
	const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
	const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
	let settleMs = $state(200);
	let settleEase = $state(EASE_IN_OUT);
	let instant = $state(true);
	let targetH = 0;
	let settleTimer: ReturnType<typeof setTimeout> | undefined;

	function finishSettle() {
		clearTimeout(settleTimer);
		settleTimer = undefined;
		sheetHeight = phone ? targetH : 0;
		moving = false;
	}
	function place(target: number) {
		targetH = target;
		instant = true;
		heightPx = target;
		finishSettle();
	}
	function moveTo(target: number, easing: string) {
		const distance = Math.abs(target - (railEl?.offsetHeight ?? 0));
		if (distance < 1 || reduced()) return place(target);
		const s = snaps();
		targetH = target;
		settleMs = settleDuration(distance, s.full - s.peek);
		settleEase = easing;
		instant = false;
		moving = true;
		heightPx = target;
		clearTimeout(settleTimer);
		// transitionend never fires if the transition is cancelled.
		settleTimer = setTimeout(finishSettle, settleMs + 80);
	}
	function onSettled(e: TransitionEvent) {
		if (e.target === railEl && e.propertyName === 'height' && settleTimer) finishSettle();
	}
	function snapTo(name: Snap) {
		snap = name;
		moveTo(snaps()[name], EASE_IN_OUT);
	}
	function onResize() {
		parentH = railEl?.parentElement?.clientHeight ?? 0;
		if (!phone || dragging) return;
		const target = snaps()[snap];
		if (target === targetH) return;
		if (settleTimer) {
			targetH = target;
			heightPx = target;
		} else {
			place(target);
		}
	}

	$effect(() => {
		if (!areaOpen) return;
		if (phone && snap === 'peek') snapTo('half');
	});

	let drag: { y0: number; h0: number; samples: Array<[number, number]>; moved: boolean; el: HTMLElement; id: number } | null = null;
	let suppressClick = false;
	function onDown(e: PointerEvent) {
		if (!phone) return;
		// Controls inside the plate keep the pointer.
		const inner = (e.target as Element).closest('input, select, button, a');
		if (inner && inner !== e.currentTarget) return;
		// Captured only once a drag starts, so a tap still reaches the handle's click.
		drag = { y0: e.clientY, h0: railEl?.offsetHeight ?? heightPx, samples: [[e.timeStamp, e.clientY]], moved: false, el: e.currentTarget as HTMLElement, id: e.pointerId };
	}
	function onMove(e: PointerEvent) {
		if (!drag) return;
		const dy = drag.y0 - e.clientY;
		if (!drag.moved && Math.abs(dy) < 6) return;
		if (!drag.moved) {
			clearTimeout(settleTimer);
			settleTimer = undefined;
			moving = true;
			drag.el.setPointerCapture(drag.id);
		}
		drag.moved = true;
		dragging = true;
		const s = snaps();
		heightPx = rubberBand(drag.h0 + dy, s.peek, s.full, parentH);
		drag.samples.push([e.timeStamp, e.clientY]);
		if (drag.samples.length > 5) drag.samples.shift();
	}
	function onUp(e: PointerEvent) {
		if (!drag) return;
		const d = drag;
		drag = null;
		dragging = false;
		if (!d.moved) return;
		const [t0, y0] = d.samples[0];
		const v = e.timeStamp > t0 ? (y0 - e.clientY) / (e.timeStamp - t0) : 0;
		const s = snaps();
		const target = settle(heightPx, v, [s.peek, s.half, s.full]);
		snap = target === s.peek ? 'peek' : target === s.half ? 'half' : 'full';
		moveTo(target, EASE_OUT);
		suppressClick = true;
	}
	function onHandleClick() {
		if (suppressClick) {
			suppressClick = false;
			return;
		}
		snapTo(snap === 'peek' ? 'half' : snap === 'half' ? 'full' : 'peek');
	}
	function onHandleKey(e: KeyboardEvent) {
		const order = ['peek', 'half', 'full'] as const;
		const i = order.indexOf(snap);
		if (e.key === 'ArrowUp') snapTo(order[Math.min(2, i + 1)]);
		else if (e.key === 'ArrowDown') snapTo(order[Math.max(0, i - 1)]);
		else return;
		e.preventDefault();
	}

	onMount(() => {
		const mq = window.matchMedia(PHONE);
		phone = mq.matches;
		const onMq = () => {
			phone = mq.matches;
			place(snaps()[snap]);
		};
		mq.addEventListener('change', onMq);
		const parent = railEl?.parentElement;
		const ro = new ResizeObserver(onResize);
		if (parent) ro.observe(parent);
		if (plateEl) ro.observe(plateEl);
		parentH = parent?.clientHeight ?? 0;
		void tick().then(() => place(snaps()[snap]));
		return () => {
			clearTimeout(settleTimer);
			ro.disconnect();
			mq.removeEventListener('change', onMq);
		};
	});
</script>

<aside
	bind:this={railEl}
	class="rail"
	class:collapsed
	class:dragging
	class:instant
	aria-label={label}
	style:height={phone && !collapsed ? `${heightPx}px` : null}
	style:--settle-ms="{settleMs}ms"
	style:--settle-ease={settleEase}
	ontransitionend={onSettled}
>
	{#if collapsed}
		<button type="button" class="expand" onclick={() => setCollapsed(false)}>{title}</button>
	{:else}
		<button
			type="button"
			class="handle"
			aria-label="Resize panel, now {SNAP_NAMES[snap]}"
			aria-keyshortcuts="ArrowUp ArrowDown"
			onpointerdown={onDown}
			onpointermove={onMove}
			onpointerup={onUp}
			onpointercancel={onUp}
			onclick={onHandleClick}
			onkeydown={onHandleKey}><span class="grip" aria-hidden="true"></span></button
		>

		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<section
			class="plate"
			bind:this={plateEl}
			aria-live="polite"
			onpointerdown={onDown}
			onpointermove={onMove}
			onpointerup={onUp}
			onpointercancel={onUp}
		>
			<div class="plate-head">
				<h2 class="title" class:quiet>{title}</h2>
				<button type="button" class="collapse" aria-label="Hide panel" onclick={() => setCollapsed(true)}>
					<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
				</button>
			</div>
			{#if meta.length}
				<p class="meta">{#each meta as m, i (i)}<span>{m}</span>{/each}</p>
			{/if}
			{#if figures}<div class="figures">{@render figures()}</div>{/if}
			{#if legend}<div class="legend">{@render legend()}</div>{/if}
		</section>

		<div class="body">
			{#if onPick || areaTypes.length > 1}
				<div class="controls">
					{#if onPick}
						<label class="field">
							<span class="field-label">{searchLabel}</span>
							<input
								bind:this={searchEl}
								bind:value={query}
								onkeydown={onSearchKey}
								onfocus={() => {
									if (phone) snapTo('full');
								}}
								type="search"
								role="combobox"
								aria-expanded={searchOpen && hits.length > 0}
								aria-controls="{uid}-hits"
								aria-autocomplete="list"
								autocomplete="off"
								enterkeyhint="search"
								placeholder={searchPlaceholder}
								aria-activedescendant={searchOpen && hits[activeHit] ? `${uid}-hit-${activeHit}` : undefined}
							/>
						</label>
					{/if}
					{#if areaTypes.length > 1}
						<label class="field">
							<span class="field-label">Areas</span>
							<select value={areaType} onchange={(e) => onAreaType?.(e.currentTarget.value)}>
								{#each areaTypes as t (t.value)}<option value={t.value}>{t.label}</option>{/each}
							</select>
						</label>
					{/if}
				</div>
			{/if}

			{#if searchOpen}
				<ul class="hits" id="{uid}-hits" role="listbox" aria-label="Search results">
					{#each hits as hit, i (hit.id)}
						<li
							id="{uid}-hit-{i}"
							role="option"
							tabindex="-1"
							aria-selected={i === activeHit}
							class="row"
							class:active={i === activeHit}
							onmousedown={(e) => e.preventDefault()}
							onkeydown={(e) => e.key === 'Enter' && choose(hit)}
							onclick={() => choose(hit)}
						>
							<span>{hit.label}</span>
							{#if hit.meta}<span class="row-meta">{hit.meta}</span>{/if}
						</li>
					{/each}
					{#if !hits.length && !searching}<li class="none" role="status">Nothing matches “{query.trim()}”.</li>{/if}
				</ul>
			{:else if children}
				<div class="content">{@render children()}</div>
			{/if}
			{#if source}<p class="source">{@render source()}</p>{/if}
			{#if footer}<div class="foot">{@render footer()}</div>{/if}
		</div>
	{/if}
</aside>

<style>
	.rail {
		position: relative;
		z-index: 6;
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		width: 23rem;
		min-height: 0;
		background: var(--ink-0);
		border-right: 1px solid var(--ink-rule-strong);
		color: var(--ink-fg);
		font-family: var(--font-sans);
		/* Light-theme tokens re-pointed at ink, so a site's own component reads right in a snippet here. */
		--color-panel-bg: var(--ink-1);
		--color-panel-bg-alt: var(--ink-field);
		--color-slate: var(--ink-fg);
		--color-slate-mid: var(--ink-fg-2);
		--color-muted: var(--ink-fg-3);
		--color-muted-fg: var(--ink-fg-3);
		--color-border: var(--ink-rule-strong);
		--color-focus-ring: var(--color-focus-ring-on-dark);
		--color-link: #a8c4ec;
		--color-link-hover: #cfdff7;
	}
	.rail.collapsed {
		width: 0;
		border-right: 0;
	}
	.expand {
		position: absolute;
		top: 0.75rem;
		left: 0.75rem;
		z-index: 6;
		max-width: 18rem;
		min-height: 40px;
		padding: 0 0.875rem;
		overflow: hidden;
		border: 1px solid var(--ink-rule-strong);
		border-radius: var(--radius-sm);
		background: var(--ink-0);
		box-shadow: var(--ink-shadow-pop);
		color: var(--ink-fg);
		font: inherit;
		font-size: var(--text-sm);
		text-overflow: ellipsis;
		white-space: nowrap;
		cursor: pointer;
	}
	.handle {
		display: none;
	}
	.plate {
		flex: none;
		padding: 1.125rem 1.25rem 1rem;
		border-top: 2px solid var(--color-site-accent);
		border-bottom: 1px solid var(--ink-rule-strong);
		background: var(--ink-1);
	}
	.plate-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.title {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.375rem;
		font-weight: 600;
		line-height: 1.2;
		text-wrap: balance;
		color: var(--ink-fg);
	}
	.title.quiet {
		color: var(--ink-fg-3);
		font-weight: 500;
	}
	.collapse {
		display: inline-grid;
		flex: none;
		place-items: center;
		width: 32px;
		height: 32px;
		border: 1px solid var(--ink-rule-strong);
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--ink-fg-2);
		cursor: pointer;
	}
	.collapse:hover {
		background: var(--ink-field-hover);
		color: var(--ink-fg);
	}
	.collapse path {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0.5rem 0 0;
		color: var(--ink-fg-3);
		font-size: var(--text-sm);
	}
	.meta span:first-child {
		color: var(--ink-fg-2);
	}
	.figures {
		margin-top: 0.875rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--ink-rule);
	}
	.legend {
		margin-top: 0.875rem;
	}

	.body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 0 1.25rem 1.5rem;
		scrollbar-color: var(--ink-fg-4) transparent;
	}
	.controls {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem 0 0.25rem;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		min-width: 0;
	}
	.field-label {
		color: var(--ink-fg-3);
		font-size: var(--text-xs);
	}
	input[type='search'],
	select {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		min-height: var(--tap-min);
		padding: 0 0.625rem;
		border: 1px solid var(--ink-rule-strong);
		border-radius: var(--radius-sm);
		background: var(--ink-field);
		color: var(--ink-fg);
		caret-color: var(--color-focus-ring-on-dark);
		font: inherit;
		font-size: 0.9375rem;
	}
	input[type='search']:hover,
	select:hover {
		background: var(--ink-field-hover);
	}
	input[type='search']::placeholder {
		color: var(--ink-fg-3);
	}
	input[type='search']::-webkit-search-cancel-button {
		-webkit-appearance: none;
		appearance: none;
	}
	select option {
		background: var(--ink-0);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.hits {
		margin-top: 0.5rem;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: var(--tap-min);
		padding: 0.5rem 0.5rem;
		margin: 0 -0.5rem;
		border-bottom: 1px solid var(--ink-rule);
		font-size: 0.9375rem;
		cursor: pointer;
	}
	.row:hover,
	.row.active {
		background: var(--ink-field-hover);
	}
	.row-meta {
		flex: none;
		color: var(--ink-fg-3);
		font-size: var(--text-xs);
	}
	.none {
		padding: 0.75rem 0;
		color: var(--ink-fg-3);
		font-size: var(--text-sm);
	}
	.content {
		padding-top: 1rem;
	}
	.source {
		margin: 1.25rem 0 0;
		color: var(--ink-fg-3);
		font-size: var(--text-xs);
		line-height: 1.5;
	}
	.foot {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-top: 1.25rem;
	}
	.collapse:focus-visible,
	.expand:focus-visible,
	.handle:focus-visible,
	select:focus-visible,
	input:focus-visible {
		outline: 2px solid var(--color-focus-ring-on-dark);
		outline-offset: -2px;
	}

	/* Too short to hold the plate and a usable list: the whole rail scrolls instead. */
	@media (min-width: 701px) and (max-height: 820px) {
		.rail {
			overflow-y: auto;
			overscroll-behavior: contain;
		}
		.body {
			flex: none;
			overflow: visible;
		}
	}

	@media (max-width: 700px) {
		.rail {
			position: absolute;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 1001;
			width: auto;
			border-right: 0;
			border-top: 1px solid var(--ink-rule-strong);
			border-radius: var(--radius-card) var(--radius-card) 0 0;
			box-shadow: var(--ink-shadow-pop);
			overflow: hidden;
			transition: height var(--settle-ms, 200ms) var(--settle-ease, ease-in-out);
		}
		.rail.dragging,
		.rail.instant {
			transition: none;
		}
		.rail.collapsed {
			height: 0;
			border: 0;
			box-shadow: none;
			overflow: visible;
		}
		.rail.collapsed .expand {
			top: auto;
			bottom: 0.75rem;
		}
		.handle {
			position: relative;
			z-index: 1;
			display: flex;
			flex: none;
			align-items: center;
			justify-content: center;
			height: var(--tap-min);
			margin-bottom: -16px;
			border: 0;
			background: transparent;
			cursor: grab;
			touch-action: none;
		}
		.grip {
			width: 40px;
			height: 4px;
			border-radius: 2px;
			background: var(--ink-fg-4);
		}
		.plate {
			padding: 1rem 1rem 0.75rem;
			border-top: 0;
			touch-action: none;
		}
		.title {
			font-size: 1.1875rem;
		}
		.collapse {
			display: none;
		}
		.body {
			padding: 0 1rem calc(1.5rem + env(safe-area-inset-bottom));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rail {
			transition: none;
		}
	}
</style>
