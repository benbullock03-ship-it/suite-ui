<script lang="ts">
	import { reportHref } from './links.js';

	interface Props {
		/** Where reports go: a GitHub issue form URL or a mailto address. */
		to: string;
		page: string;
		figure?: string;
		label?: string;
	}

	let { to, page, figure, label = 'Report a problem' }: Props = $props();
</script>

<a class="report" href={reportHref(to, { page, figure })} rel="nofollow">{label}</a>

<style>
	.report {
		color: var(--color-link);
	}
	.report:focus-visible {
		outline: 2px solid var(--color-focus-ring);
		outline-offset: 2px;
	}
</style>
