<script lang="ts">
	import { SITES, suiteHref, type SiteId } from './links.js';

	interface Props {
		current: SiteId;
		area?: string;
		issue?: string;
		/** Base URLs by site, e.g. a preview deploy; defaults to the live sites. */
		bases?: Partial<Record<SiteId, string>>;
	}

	let { current, area, issue, bases = {} }: Props = $props();
</script>

<nav class="suite-bar" aria-label="Suite">
	<ul>
		{#each SITES as site (site.id)}
			<li>
				<a
					href={suiteHref(bases[site.id] ?? site.base, { area, issue })}
					aria-current={site.id === current ? 'page' : undefined}
					title={site.name}>{site.label}</a
				>
			</li>
		{/each}
	</ul>
</nav>

<style>
	.suite-bar {
		background: var(--color-panel-dark);
		font-family: var(--font-sans);
		font-size: var(--text-sm);
	}
	ul {
		display: flex;
		margin: 0;
		padding: 0 var(--space-2);
		list-style: none;
	}
	li + li::before {
		content: '·';
		color: var(--ink-fg);
		opacity: 0.6;
		padding: 0 0.35rem;
	}
	li {
		display: flex;
		align-items: center;
	}
	a {
		display: inline-block;
		padding: 0.5rem 0.25rem;
		color: var(--ink-fg);
		text-decoration: none;
		border-bottom: 2px solid transparent;
	}
	a:hover {
		text-decoration: underline;
	}
	a[aria-current='page'] {
		font-weight: 700;
		border-bottom-color: var(--ink-fg);
	}
	a:focus-visible {
		outline: 2px solid var(--color-focus-ring-on-dark);
		outline-offset: 2px;
	}
	@media (max-width: 480px) {
		ul {
			padding: 0;
		}
		li {
			flex: 1;
		}
		li + li::before {
			content: none;
		}
		a {
			flex: 1;
			text-align: center;
			min-height: 44px;
			line-height: 28px;
		}
	}
</style>
