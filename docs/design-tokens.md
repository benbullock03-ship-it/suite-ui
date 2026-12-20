# Design tokens

The colour system lives in `frontend/src/app.css` as flat custom properties on
`:root`, with a `:root[data-theme='dark']` override block and an
`@media (prefers-color-scheme: dark)` mirror of it for visitors who have never
toggled. `frontend/src/lib/theme/contrast.test.ts` reads that stylesheet off
disk and measures it, so the numbers quoted here are asserted rather than
remembered — including that the two dark blocks say the same thing.

This document covers the tokens whose *reason* is not obvious from the name:
the ones added because a colour that was fine as a fill failed as a line or a
ring. For the rest, `app.css` is the reference and carries its own comments.

## Focus rings

WCAG 2.2 §1.4.11 asks for 3:1 between a focus indicator and what is behind it.
The ring is `#E8590C` and it is **one value in both rooms** — 3.58:1 on ground,
4.98:1 on ink — which is the property that made it the choice: a keyboard user
sees the same indicator everywhere, and there is no per-theme override to keep
in step. It is deliberately neither the oxblood accent nor the refusal bar, so
a ring can never be read as a primary action or as a withheld comparison.

| token | light | dark | for |
|---|---|---|---|
| `--color-focus-ring` | `#E8590C` | `#E8590C` | every surface that follows the theme |
| `--color-focus-ring-on-dark` | `#E8590C` | `#E8590C` | a surface that is dark in **both** themes |

The two hold the same value and are two names rather than two hues, because the
surface the second sits on does not follow the theme — a later change to one
must not silently move the other.

**Use one of these two for every `outline` in a `:focus` / `:focus-visible`
rule.** Nothing else — not the accent, not a literal.
The contrast suite enumerates every focus rule the app declares and fails on a
ring drawn in anything else, so this is checked rather than asked for.

`--color-focus-ring-on-dark` exists for the map sidebar's ink register
(`--color-panel-dark` / the sidebar-scoped `--ink-1`). That surface is dark
whichever theme is active, and the dark theme deliberately does not redefine it
— so a themed ring taking the accent resolved to oxblood there in light mode and
measured 3.03:1 and 2.82:1. It is not overridden per theme, because the surface it sits
on is not. It measures 3.74:1 and 3.48:1.

The hero used gold (`--color-gold`) as its ring until it was measured: 2.39:1
against the light hero background. It now draws the same ring as everything
else.

If a focusable element genuinely should not draw its own ring — because the
ring belongs on a card or wrapper around it — record it in
`NO_RING_OF_ITS_OWN` in `contrast.test.ts` with the reason. An entry that stops
matching a real element fails the suite, so a reason cannot outlive its case.

## Category text-on-tint variants

`--color-cat-*-fg` — eleven tokens, per theme. The category palette is
calibrated as a **fill**; as *text* on its own 12% tint, eight of the eleven
hues fail WCAG AA. Each `-fg` value is the same hue moved along its lightness
axis by the smallest step that clears 4.5:1 on that tint — darkened in light
mode, **lightened in dark**, because there the tint sits on a near-black panel.

Read them through the `.cat-*` class's channels rather than by name:

| channel | token behind it | use for |
|---|---|---|
| `--cat-color` | `--color-cat-X` | the fill or the tint it is mixed from |
| `--cat-fg` | `--color-cat-X-fg` | any text in the category's colour |
| `--cat-line` | `--color-cat-X-line`, falling back to the base hue | a border or a stroke |

A component that writes `color: var(--cat-color)` is the defect these exist to
prevent. `theme/contrast.test.ts` measures every pair in both themes.

## Category stroke variants

`--color-cat-*` is the category palette, calibrated as a **fill**: a chip, a
badge, a map polygon. It is deliberately identical in both themes.

A 2px trend line is a graphical object under the same 1.4.11, and two of the
ten hues did not clear 3:1 as a stroke — gold at 2.67:1 on the light panel,
maroon at 2.65:1 on the dark one. Neither was visible to a "no literals, only
tokens" audit, because neither was a literal.

| token | replaces | why |
|---|---|---|
| `--color-cat-housing-line` (`#937939`) | `--color-cat-housing` | gold as a stroke, 4.15:1 light / 4.19:1 dark |
| `--color-cat-crime-line` (`#AB6969`) | `--color-cat-crime` | maroon as a stroke, 4.15:1 light / 4.19:1 dark |

Read them as `var(--color-cat-X-line, var(--color-cat-X))`: the variant is
declared **only** for the two hues that need one, and an undeclared variant
falls through to the palette exactly as the browser would. Each is the same hue
moved along its own lightness axis until it clears 3:1 against both panels,
which is why neither needs a per-theme override. All ten are measured in both
themes by the contrast suite.

## The map rail's ink register (suite-ui v0.3.0)

`MapRail` sits on `--ink-0` / `--ink-1`, dark in both themes, so its text and
rules are white at fixed alphas rather than themed colours. They match
datamap.uk's `app.css` so the rail looks the same on every suite site.

| token | value | for |
|---|---|---|
| `--ink-fg-2` | white at 72% | secondary text, the period in the rail meta |
| `--ink-fg-3` | white at 58% | labels, placeholders, the source line |
| `--ink-fg-4` | white at 40% | the sheet grip and scrollbar thumb only, never text |
| `--ink-rule` / `--ink-rule-strong` | white at 9% / 18% | hairlines / edges and field borders |
| `--ink-field` / `--ink-field-hover` | white at 5% / 9% | input and row fills |
| `--ink-shadow-pop` | `0 10px 28px -6px` black 60% | the phone sheet and the collapsed button |

`--ink-fg-2` and `--ink-fg-3` are measured over both rail surfaces in
`tokens.test.ts` (4.5:1 floor). `--ink-fg-4` is not text and is not measured.

`--tap-min` (44px) is the smallest hit area for rail controls.

## Type (suite-ui v0.3.1, owner's ruling 20 Dec 2026)

| token | face | for |
|---|---|---|
| `--font-display` | Geist, 600 to 700 | headlines, site names, rail titles, `HeadlineFigures` |
| `--font-sans` | DM Sans | body and UI text |
| `--font-mono` | Geist Mono | codes and periods only |
| `--font-serif` | alias of `--font-display` | deprecated; kept so sites that still read it get Geist |

Geist and Geist Mono are self-hosted (SIL OFL 1.1): import
`suite-ui/fonts.css` once, beside `suite-ui/tokens.css`. DM Sans is still
loaded by each site. A figure meant to be read (`HeadlineFigures`) uses Geist
with `proportional-nums`, never the mono; tabular numerals belong only in
columns compared down the page.

## pollmap's accent (suite-ui v0.3.2, owner's ruling 20 Dec 2026)

pollmap (`data-site="polls"`) is ink plus one neutral accent, a muted
slate-teal for links, the active nav and buttons. It replaces indigo #3B3D8F
(light) and #A9ABF2 (dark). Party colours stay the only loud colours, and
they live in the data: the accent stays well below Reform UK's #12B6CF in
saturation (0.55 and 0.36 against 0.84) so the two never read as one.

| theme | `--color-site-accent`, `--color-link`, `--color-accent-text` | hover | text on it |
|---|---|---|---|
| light | #1F5F6B (7.22:1 on white) | #174A53 | #ffffff (7.22:1) |
| dark | #8CC0C9 (8.17:1 on #1D2024) | #B4D6DC | #16191C (8.82:1) |

`tokens.test.ts` holds it to hue 180 to 200, saturation at most 0.6, and
4.5:1 both ways in each theme.

## What the suite does not measure

Stated here as well as in the test file, because partial coverage that reads as
complete is what these tokens exist to correct:

- **Gridlines** (`--color-border`) are below 3:1 on purpose — a reading aid
  behind the data, not a graphical object conveying it.
- **Only the `outline`** of a focus rule is measured. Accompanying tints,
  borders and box-shadows are decoration on top of the ring, and several are
  `color-mix()` values the arithmetic cannot read.
- **The surface a ring is measured against** is declared per directory in the
  test (`SURFACES`), not derived from the DOM: themed panels, the hero
  backgrounds, and the map sidebar's ink. A component moved between those
  registers keeps the old measurement until that map is updated.
- **Anything decided at runtime** rather than in the stylesheet.
