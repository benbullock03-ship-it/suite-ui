import axe from 'axe-core';

/** axe on a rendered container; colour contrast is measured from the tokens instead (jsdom has no layout). */
export async function axeViolations(el: Element): Promise<string[]> {
	const result = await axe.run(el, {
		runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
		rules: { 'color-contrast': { enabled: false } }
	});
	return result.violations.map((v) => `${v.id}: ${v.help}`);
}
