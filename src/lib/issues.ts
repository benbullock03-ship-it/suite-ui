import list from './issues.json' with { type: 'json' };

export interface Issue {
	slug: string;
	name_en: string;
	name_cy: string;
	/** Among pollmap's 14 topics (spec 4.5). */
	pollmap_topics: string[];
	/** Category names as each datamap site stores them; never ids, which differ between sites. */
	datamap: { uk: string[]; cymru: string[] };
	siambr_keywords: { en: string[]; cy: string[] };
}

export interface IssueList {
	version: number;
	/** ISO date of the owner's approval; null while a draft. */
	approved: string | null;
	issues: Issue[];
}

export const ISSUE_LIST = list as IssueList;
export const ISSUES: Issue[] = ISSUE_LIST.issues;

export function issueBySlug(slug: string): Issue | undefined {
	return ISSUES.find((i) => i.slug === slug);
}
