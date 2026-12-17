# suite-ui

Shared parts of datamap, pollmap and Siambr: design tokens (light and dark), the suite top bar, the issue card, chart primitives and the issue list.

## Install by tag

Pin a tag, never a branch, so each site takes a new version on purpose:

```json
"dependencies": {
	"suite-ui": "github:benbullock03-ship-it/suite-ui#v0.1.0"
}
```

npm clones the tag and runs `prepare`, which builds `dist/`. The repo is private: the machine or CI runner needs git access to it (`gh auth setup-git`, or a deploy key in CI).

```svelte
<script>
	import 'suite-ui/tokens.css';
	import { SuiteBar, IssueCard, TrendChart } from 'suite-ui';
</script>

<SuiteBar current="polls" area="W06000015" issue="nhs" />
```

Set `data-site="polls"` (or `data`, `chamber`) on `<html>` for the site's accent, and `data-theme="light|dark"` to override the system setting.

## Develop

`npm test` (vitest and axe), `npm run check` (svelte-check), `npm run dev` (a page showing every component).
