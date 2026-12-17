import { describe, expect, it } from 'vitest';
import { ISSUE_LIST, type Issue, type IssueList } from './issues.js';

const TOPICS = new Set([
	'Economy and cost of living', 'Tax and public spending', 'Welfare and benefits', 'Immigration and asylum',
	'Health and social care', 'Housing', 'Climate and energy', 'Defence and foreign affairs', 'Europe and the EU',
	'Crime and justice', 'Education', 'Transport', 'Constitution and devolution', 'Government and standards'
]);

// Each site's metric_categories names, read 17 Dec 2026.
const SHARED = ['Population & Demographics', 'Economy & Work', 'Health', 'Housing', 'Education', 'Language & Identity', 'Deprivation', 'Crime & Safety', 'Transport & Accessibility'];
const CATEGORIES = {
	uk: new Set([...SHARED, 'Environment & Well-being']),
	cymru: new Set([...SHARED, 'Life & Environment'])
};

export function problems(list: IssueList): string[] {
	const out: string[] = [];
	const seen = new Set<string>();
	for (const i of list.issues as Issue[]) {
		if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(i.slug)) out.push(`${i.slug}: slug not URL-safe`);
		if (seen.has(i.slug)) out.push(`${i.slug}: duplicate slug`);
		seen.add(i.slug);
		if (!i.name_en?.trim() || !i.name_cy?.trim()) out.push(`${i.slug}: a name is missing`);
		if (!i.pollmap_topics.length) out.push(`${i.slug}: no pollmap topic`);
		for (const t of i.pollmap_topics) if (!TOPICS.has(t)) out.push(`${i.slug}: unknown topic ${t}`);
		for (const site of ['uk', 'cymru'] as const)
			for (const c of i.datamap[site]) if (!CATEGORIES[site].has(c)) out.push(`${i.slug}: unknown ${site} category ${c}`);
		if (!i.siambr_keywords.en.length || !i.siambr_keywords.cy.length) out.push(`${i.slug}: keywords missing in a language`);
	}
	return out;
}

describe('issue list', () => {
	it('holds the ten issues the owner named, in order', () => {
		expect(ISSUE_LIST.issues.map((i) => i.slug)).toEqual([
			'nhs', 'cost-of-living', 'housing', 'immigration', 'economy', 'crime', 'climate', 'education', 'defence', 'europe'
		]);
	});

	it('passes the schema', () => {
		expect(problems(ISSUE_LIST)).toEqual([]);
	});

	it('catches a bad entry', () => {
		const bad: IssueList = {
			version: 1,
			approved: null,
			issues: [
				{ ...ISSUE_LIST.issues[0], slug: 'NHS care', pollmap_topics: ['Health'] },
				{ ...ISSUE_LIST.issues[6], datamap: { uk: ['Life & Environment'], cymru: [] }, siambr_keywords: { en: ['x'], cy: [] } }
			]
		};
		expect(problems(bad)).toEqual([
			'NHS care: slug not URL-safe',
			'NHS care: unknown topic Health',
			'climate: unknown uk category Life & Environment',
			'climate: keywords missing in a language'
		]);
	});
});
