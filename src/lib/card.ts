import type { Point } from './chart.js';

/** Card JSON served at pollmap.uk/issues/<slug>.json (ticket 68). Bump `version` on any breaking change. */
export interface IssueCardData {
	version: 1;
	slug: string;
	name: string;
	/** Computed sentence, e.g. "Labour leads, in 9 of the last 10 polls". */
	headline: string;
	/** The exact question wording. */
	wording: string;
	sparkline: Point[];
	/** Counts only, e.g. "from 4 pollsters" or "One pollster, YouGov, asked 14 times". */
	strength: string;
	/** ISO dates. */
	last_poll: string;
	updated: string;
	/** "national opinion, not local", or the nation's or region's. */
	scope: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-07" to "7 Dec 2026", read as a calendar date with no time zone shift. */
export function shortDate(iso: string): string {
	const [y, m, d] = iso.split('-').map(Number);
	return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function freshness(lastPoll: string, updated: string): string {
	return `last poll ${shortDate(lastPoll)}, updated ${shortDate(updated)}`;
}
