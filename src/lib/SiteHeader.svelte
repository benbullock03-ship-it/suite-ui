<script lang="ts" module>
	export interface NavLink {
		href: string;
		label: string;
	}
</script>

<script lang="ts">
	interface Props {
		/** The site's name as readers know it, e.g. "pollmap.uk". */
		name: string;
		href?: string;
		links: NavLink[];
		/** The href of the section on screen. */
		current?: string;
		/** The site's logo, e.g. "/favicon.svg"; without one the name carries the accent square. */
		mark?: string;
	}

	let { name, href = '/', links, current, mark }: Props = $props();
</script>

<header class="site-header">
	<a class="name" class:has-mark={mark} {href}>{#if mark}<img class="mark" src={mark} alt="" width="28" height="28" />{/if}{name}</a>
	<nav aria-label={name}>
		<ul>
			{#each links as link (link.href)}
				<li><a href={link.href} aria-current={link.href === current ? 'page' : undefined}>{link.label}</a></li>
			{/each}
		</ul>
	</nav>
</header>

<style>
	.site-header {
		display: flex;
		align-items: stretch;
		justify-content: space-between;
		gap: var(--space-4);
		padding: 0 var(--space-3);
		border-bottom: 1px solid var(--color-border);
		background: var(--color-panel-bg);
		font-family: var(--font-sans);
	}
	.name {
		display: flex;
		align-items: center;
		min-height: 3.5rem;
		color: var(--color-slate);
		font-family: var(--font-display);
		font-size: var(--text-subhead);
		font-weight: 600;
		letter-spacing: -0.01em;
		text-decoration: none;
		white-space: nowrap;
	}
	.name::before {
		content: '';
		width: 0.625rem;
		height: 0.625rem;
		margin-right: 0.625rem;
		border-radius: 2px;
		background: var(--color-site-accent);
	}
	.name.has-mark::before {
		content: none;
	}
	.mark {
		flex: none;
		width: 1.75rem;
		height: 1.75rem;
		margin-right: 0.5rem;
	}
	ul {
		display: flex;
		gap: var(--space-3);
		height: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
	}
	nav a {
		display: flex;
		align-items: center;
		min-height: var(--tap-min);
		border-bottom: 2px solid transparent;
		color: var(--color-muted-fg);
		font-size: var(--text-base);
		text-decoration: none;
		white-space: nowrap;
	}
	nav a:hover {
		color: var(--color-slate);
	}
	nav a[aria-current='page'] {
		border-bottom-color: var(--color-site-accent);
		color: var(--color-slate);
		font-weight: 600;
	}
	a:focus-visible {
		outline: 2px solid var(--color-focus-ring);
		outline-offset: 2px;
	}
	@media (max-width: 700px) {
		.site-header {
			flex-direction: column;
			gap: 0;
			padding: 0 var(--space-2);
		}
		.name {
			min-height: 3rem;
		}
		nav {
			margin: 0 calc(-1 * var(--space-2));
			padding: 0 var(--space-2);
			overflow-x: auto;
			scrollbar-width: none;
		}
		ul {
			gap: var(--space-3);
		}
	}
</style>
