export type SiteId = 'data' | 'polls' | 'chamber';

export interface SuiteSite {
	id: SiteId;
	label: string;
	name: string;
	base: string;
}

export const SITES: SuiteSite[] = [
	{ id: 'data', label: 'Data', name: 'datamap.uk', base: 'https://datamap.uk/' },
	{ id: 'polls', label: 'Polls', name: 'pollmap.uk', base: 'https://pollmap.uk/' },
	{ id: 'chamber', label: 'Chamber', name: 'Siambr', base: 'https://siambr.cymru/' }
];

export interface SuiteContext {
	/** ONS/GSS code of the area in view. */
	area?: string;
	/** Issue slug from the issue list. */
	issue?: string;
}

/** A link to another site that carries the area and issue in its query, so the reader keeps their place. */
export function suiteHref(base: string, { area, issue }: SuiteContext): string {
	const url = new URL(base);
	if (area) url.searchParams.set('area', area);
	if (issue) url.searchParams.set('issue', issue);
	return url.toString();
}

export interface ReportAt {
	page: string;
	/** The figure or chart the reader is reporting, if any. */
	figure?: string;
}

/** A "report a problem" link to a GitHub issue form (fields `page`, `figure`) or a mailto address, prefilled. */
export function reportHref(to: string, { page, figure }: ReportAt): string {
	if (to.startsWith('mailto:')) {
		const q = new URLSearchParams({
			subject: `Problem on ${page}`,
			body: `Page: ${page}\n${figure ? `Figure: ${figure}\n` : ''}\nWhat looks wrong:\n`
		});
		// Mail clients show + literally; they want %20 for a space.
		return `${to}?${q.toString().replaceAll('+', '%20')}`;
	}
	const url = new URL(to);
	url.searchParams.set('page', page);
	if (figure) url.searchParams.set('figure', figure);
	return url.toString();
}
