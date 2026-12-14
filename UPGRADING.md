# Upgrade to @gls-nxt/uikit 8.0.0

Instructions for an agent that upgrades an app from `@gls-nxt/uikit` 6.x, 7.0.0, 7.1.0 or 7.2.0 to 8.0.0.

- 7.0.0 added the Unity design tokens next to the old ones and broke nothing.
- 7.1.0 moved every component to the Unity design tokens (`--unity-*`, from `@gls-nxt/design-tokens`). Components follow the system light or dark mode.
- 7.2.0 changed three styles and broke nothing. See [Visual changes in 7.2.0](#visual-changes-in-720).
- 8.0.0 removes the old `--gls-*` tokens, apart from `--gls-max-width`. It also aligns the components with Design Library V3 in Figma.

All four start points follow the same steps. An app on 7.1.0 or 7.2.0 has usually done steps 2 to 6 already: run each check, and move on when it passes.

Work through the steps in order. Each step ends with its completion check.

## Steps

### 1. Install

Set `@gls-nxt/uikit` to `^8.0.0` and install. The new dependency `@gls-nxt/design-tokens` comes from GitHub Packages, the same registry as uikit, so the existing `@gls-nxt` registry setup covers it.

If pnpm rejects `@gls-nxt/design-tokens` because it is newer than `minimumReleaseAge`, add it to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.

**Done when** the install succeeds and the lockfile lists `@gls-nxt/uikit` 8.0.0 and `@gls-nxt/design-tokens` 1.x.

### 2. Load the tokens and fonts once

Components need the token CSS. Import it once at the app root, for example in `app/layout.tsx`:

```ts
import '@gls-nxt/uikit/fonts';
import '@gls-nxt/uikit/tokens';
```

**Done when** both imports exist exactly once in the app.

### 3. Choose the colour mode

Components now switch to dark colours when the operating system is in dark mode. The `data-theme` attribute overrides that:

| App | Change |
| --- | --- |
| Has no dark mode design | Add `data-theme="light"` to `<html>`. |
| Supports dark mode | Leave `<html>` as it is, or set `data-theme="light"` or `"dark"` from the app's own theme switch. |

`data-theme` also works on any element, so a section of the page can use the other mode.

**Done when** `<html>` has `data-theme="light"`, or the app's own theme switch sets `data-theme`.

### 4. Choose the text size target

Text sizes now depend on `data-viewport` on `<html>`. With no attribute, components use desktop sizes. These match 7.0.0, apart from the changes in [Visual changes](#visual-changes). Set `data-viewport="mobile"` for mobile apps and `data-viewport="locker"` for locker screens.

**Done when** `<html>` has the `data-viewport` value for the app's target, or has none for desktop.

### 5. Replace the removed and deprecated colours

Typography and Spinner no longer accept `color="light"`. Use `color="muted"`. TypeScript reports each use.

Icon still has its own `light` colour, which differs from Icon `muted`. Keep Icon as it is.

IconButton `color="ghost"` is deprecated. Replace it with `color="text"`, which looks the same. A later major version removes `ghost`.

**Done when** the typecheck passes, no `<Typography>` or `<Spinner>` passes `color="light"`, and no `<IconButton>` passes `color="ghost"`.

### 6. Replace the removed font shorthands

7.0.0 defined 17 font shorthands at `:root` in the Typography CSS. 7.1.0 removed them. Replace each `font: var(--gls-font-<style>-<n>)` with the Unity text style tokens:

```css
/* before */
font: var(--gls-font-heading-2);

/* after */
font-family: var(--unity-font-heading);
font-weight: var(--unity-font-weight-semibold);
font-size: var(--unity-heading-2-font-size);
line-height: var(--unity-heading-2-line-height);
letter-spacing: var(--unity-heading-2-letter-spacing);
```

| Old shorthand | Font family | Weight | Text style prefix |
| --- | --- | --- | --- |
| `--gls-font-heading-1` … `-6` | `--unity-font-heading` | `--unity-font-weight-semibold` | `--unity-heading-1` … `-6` |
| `--gls-font-body-1` … `-5` | `--unity-font-body` | keep the element's weight | `--unity-body-1` … `-5` |
| `--gls-font-label-1` … `-6` | `--unity-font-body` | keep the element's weight | `--unity-label-1` … `-6` |

Each text style has `-font-size` and `-line-height` tokens. Heading and body styles also have `-letter-spacing`; label styles do not. The old shorthands set no letter spacing, so adding it makes the app's text match the components. These tokens follow `data-viewport`. The only size change at desktop is body 2: line height 32px → 28px.

**Done when** a search of the app's source for `--gls-font-heading-`, `--gls-font-body-` and `--gls-font-label-` finds nothing.

### 7. Move app CSS from `--gls-*` to `--unity-*`

8.0.0 no longer ships the `--gls-*` tokens. A `var(--gls-…)` left in the app resolves to nothing, so the property falls back to its inherited or initial value, often with no warning. Move every use. The mapping is in [Token mapping](#token-mapping).

Only `--gls-max-width` and the `@custom-media` breakpoints (`--medium`, `--large`, `--xlarge`) still ship.

Many old colour tokens map to different Unity tokens depending on the **role**: what the colour paints (text, icon, border or surface), and its state. Pick the Unity token by role. Every token in `node_modules/@gls-nxt/design-tokens/dist/tokens.css` has a comment that names its role.

**Done when** a search of the app's source for `var(--gls-` finds only `--gls-max-width` and the `@custom-media` breakpoints, or nothing.

### 8. Fix overrides that no longer apply

Search the app for each pattern below and apply the fix.

| Pattern in the app | What changed | Fix |
| --- | --- | --- |
| Redefines a `--gls-*` token to restyle components, for example `:root { --gls-color-surface-primary: … }` | Components read `--unity-*` tokens, so the override does nothing. | Redefine the matching `--unity-*` token, or style the component through its `className`. |
| Renders `<Alert>` inline and expects its shadow | Alert has no shadow by default now. Alerter still adds it to floating alerts. | Pass `shadow` where the app needs it. |
| Finds the Toast close button by the label `toast-close-button`, for example in tests | The close button's accessible name is now `Close`. | Query by `Close`, or pass `closeLabel` to Toast and query by that. |
| Styles `LabeledDetail` | Its styles moved into `@layer uikit`, like every other component. App styles in the `web` layer, or unlayered, now win over them. | Check that the app's rules still give the intended result. |
| Relies on the error ring that InputBase CSS put on any element with `aria-invalid="true"` | That rule only targets the InputBase input now. | Style the app's own invalid fields. |

**Done when** each pattern has been searched for and every match is fixed.

### 9. Verify

Run the app's typecheck, tests and build. Then open the screens that use uikit components in light mode, and in dark mode if the app supports it. Compare them with [Visual changes](#visual-changes), [Visual changes in 7.2.0](#visual-changes-in-720) and [Visual changes in 8.0.0](#visual-changes-in-800).

**Done when** the typecheck, tests and build pass, and every visible difference from the start version appears in those two lists.

## Reference

### Breaking changes in 8.0.0

1. **Removed tokens:** the `--gls-*` tokens are gone, apart from `--gls-max-width` (step 7).
2. **Alert shadow:** inline alerts have no shadow by default (step 8).
3. **Toast close label:** the close button is named `Close`, not `toast-close-button` (step 8).
4. **Deprecated colour:** IconButton `ghost` is deprecated in favour of `text` (step 5).
5. **Visual changes:** components follow Design Library V3. See [Visual changes in 8.0.0](#visual-changes-in-800).

### New in 8.0.0

- **Button and IconButton:** the `success`, `primary-light` and `text` colours.
- **RadioGroup:** an `error` prop. It sets `aria-invalid` on the group and shows the same error ring as Checkbox.
- **Toast and InformationBox:** a `closeLabel` prop for the close button's accessible name.
- **ListBox and Combobox:** the selected option shows a fill and a check icon.
- **Tokens:** `--uikit-shadow-lg`, next to `--uikit-shadow-xs` and `--uikit-shadow-md`.

### Breaking changes in 7.1.0

1. **Tokens:** all components read `--unity-*` tokens instead of `--gls-*` tokens (step 8).
2. **Dark mode:** components follow the system colour mode unless `data-theme` sets it (step 3).
3. **Text sizes:** they follow `data-viewport` (step 4).
4. **Removed colour:** Typography and Spinner lose `color="light"` (step 5).
5. **Removed shorthands:** the `--gls-font-heading-*`, `--gls-font-body-*` and `--gls-font-label-*` shorthands are gone (step 6).
6. **LabeledDetail cascade:** its styles are in `@layer uikit` now (step 8).
7. **InputBase selector:** its error ring no longer applies outside the component (step 8).
8. **Visual changes:** many values change. See the list below.

### Visual changes

These came in 7.1.0. An app on 7.1.0 already has them.

**Colours**

- **Status icons are darker:**
  - error `#d92d20` → `#b82525`
  - success `#039855` → `#156142`
  - warning `#b54708` → `#813600`
- **Info icon:** the Alert info icon is now Icon/info (`#8692db`, was `#061ab1`).
- **Inputs:**
  - The default ring is darker, `#e4e7ec` → `#848ea1`.
  - The error ring is `#fda29b` → `#f23b3b`.
  - Placeholder and muted text are `#98a2b3` → `#667085`.
- **Checkbox, radio and switch:**
  - Unselected borders are `#e4e7ec` → `#848ea1`.
  - Disabled selected controls are `#f9fafb` → `#dee6ff`.
- **Status backgrounds:** they change slightly, for example brand subtle `#eef0fc` → `#dee6ff`.
- **Overlays:**
  - The dialog backdrop is `#1a1a1a` at 50% → `#667085` at 50%.
  - Popover and tooltip backgrounds are `#09101c` → `#191919`.
- **Table surfaces:**
  - The table, sortable list and column organiser are `#fcfcfd` → `#ffffff`.
  - One table surface is `#f2f4f7` → `#fcfcfd`.

**Corners**

- **Card:** 24px → 20px.
- **Inputs and other 10px corners:** now 12px.
- **Button:** large is 10px → 12px, and small is 6px → 4px.

**Typography**

- Body 2 line height is 32px → 28px.
- Heading 1 gets -0.86px letter spacing.

**Behaviour**

- **Inputs in error:** a focused Input, InputBase or Textarea in the error state shows the focus ring instead of the error ring.
- **Checkbox:** it shows its check icon only when checked.
- **Toast:** the pending spinner takes the toast's text colour.

**Variants that now look the same**

- **Typography:** `label` and `muted` look the same. `success-light` looks like `success`, and `error-muted` like `error`.
- **Icon:** `inverted-hover` looks like `inverted`.

### Visual changes in 7.2.0

An app on 7.2.0 already has them.

- **Button:** text uses the body font. Browsers showed the system font before, for example Arial.
- **Alert:** the title takes the variant colour: info, warning or error. A `color` prop on `Alert.Title` still wins.
- **Popover:** the tertiary surface with a 1px subtle border and the default text colour. It used the inverse surface, like Tooltip.

### Visual changes in 8.0.0

These align the components with Design Library V3.

**Fixes**

- **Alert:** the warning and error icons were swapped. Warning now shows the triangle and error the circle, like Toast and InformationBox.
- **Badge (blue):** the text stays light on the blue fill in dark mode.
- **Spinner:** `muted` uses the disabled icon colour.
- **Dialog:** text follows dark mode. It stayed black before.
- **Checkbox:** the disabled, checked mark is no longer white.

**Sizes and spacing**

- **Button:** fixed heights of 54, 48, 38 and 30px. Text styles label 2 to label 5. A 4px icon gap in the two small sizes. Extra small has 8px corners (was 4px). The default icon is 20px.
- **IconButton:** the spinner matches the icon size.
- **Toast:** padding 8/12/8/16px, minimum height 54px, 12px icon gap, 20px status icons and a small action button. The toaster is 454px wide (was 364px).
- **InformationBox:** padding 12/16px.
- **Textarea:** padding 12/16px.
- **ListBox:** options are at least 46px tall. The Combobox list shows 7 rows (322px, was 232px).
- **Menu and Combobox:** the popover sits 4px from its trigger.
- **Switch:** small is 36 × 22px. The knob ends at the inner edge of the track in both sizes.
- **Checkbox and radio:** 2px borders.
- **Tooltip:** small has 4px corners. Medium is 146px wide and large 223px.

**Type**

- **Dialog title:** heading 3, medium weight, in the heading font.
- **Alert, InformationBox and Toast titles:** label 3.
- **Input and Textarea:** the floating label is label 5, and the helper and error text body 5. Textarea values are body 3.
- **Input base text:** the default text colour. It was the link colour.
- **MenuItem:** large items have -0.16px letter spacing. Small MenuHeading is label 4.
- **Tooltip:** medium and large use the body 5 line height. The heading is label 4.

**Colours and shadows**

- **Dialog:** the base 4 surface and the large shadow (`--uikit-shadow-lg`). Footer buttons share the width, and a single button takes the right half.
- **Card:** the base 2 surface. Small and medium raised cards use the extra small shadow, and extra large raised cards the large shadow.
- **Alert:** inline alerts have no shadow (step 8).
- **Input and Textarea:** a hover fill. The disabled border is the subtle border colour, and it shows now: the old disabled colour had no effect.
- **Checkbox and radio:** disabled and checked controls use the disabled tertiary surface with a subtle icon mark.
- **Switch:** the unchecked track has a 1px subtle border, or the disabled border when disabled. A disabled, checked knob uses the disabled secondary surface.
- **MenuItem:** disabled items use the disabled tertiary surface and subtle text.
- **ListBox and Combobox:** the selected option has a fill and a check icon.
- **IconButton:** `tertiary` has a 1px default border.

**Behaviour**

- **Button and IconButton:** pressed states. A loading button keeps its idle colours, also when it renders as a link. Disabled `tertiary` buttons have no border.
- **Toaster:** announces toasts with `aria-live="polite"`. It was `assertive`.

### Token mapping

Scales keep their names unless the table says otherwise.

| Old token | New token | Note |
| --- | --- | --- |
| `--gls-spacing-<n>` | `--unity-spacing-<n>` | Same values. Unity has no 2-5, 11, 13 or 14: write `calc()` from other steps, for example `calc(var(--unity-spacing-10) + var(--unity-spacing-1))` for 11 (44px). |
| `--gls-border-radius-<size>` | `--unity-radius-<size>` | Values differ: sm 6px → 4px, lg 10px → 12px. `xs` → `--unity-radius-sm`. `3xl` → `--unity-radius-2xl`. |
| `--gls-font-size-<n>` | `--unity-font-size-<px>` | Named by pixel size: `--gls-font-size-4` (1rem) → `--unity-font-size-16`. Prefer a text style token (step 6). |
| `--gls-line-height-<n>` | `--unity-font-line-height-<px>` | Named by pixel size: `--gls-line-height-6` (1.5rem) → `--unity-font-line-height-24`. Prefer a text style token. |
| `--gls-letter-spacing-<n>` | `--unity-font-letter-spacing-<n>` | Same values. |
| `--gls-font-weight-<name>` | `--unity-font-weight-<name>` | |
| `--gls-icon-size-<n>` | `--unity-icon-size-<px>` | Named by pixel size: `--gls-icon-size-6` (1.25rem) → `--unity-icon-size-20`. |
| `--gls-shadow-xs`, `-md`, `-lg` | `--uikit-shadow-xs`, `-md`, `-lg` | From `@gls-nxt/uikit/tokens`. They follow dark mode. There is no `sm` or `xl`: use the nearest size. |
| `--gls-ring-default`, `-focus`, `-error` | `--uikit-ring-default`, `-focus`, `-error` | Also `--uikit-ring-disabled`, which uses the subtle border colour. |
| `--gls-font-family` | `--unity-font-body` | `--unity-font-heading` for headings. |
| `--gls-max-width` | `--unity-breakpoints-xl` | Same value, 1280px. `--gls-max-width` still ships, so this move is optional. |

**Colours by role.** The components moved like this. Where a row lists more than one token, pick by role.

For an old token that no row lists, read the role comments in `node_modules/@gls-nxt/design-tokens/dist/tokens.css` and pick the token for that role. This covers the primitive scales (`--gls-color-blue-500`, `--gls-color-neutrals-200` and the like) and `--gls-new-color-*`. Do not swap them for the Unity primitive of the same name: the values differ, for example blue 500 is `#061ab1` in uikit and `#8692db` in Unity, and primitives have no dark mode.

| Old token | New token |
| --- | --- |
| `--gls-color-text-foreground` | `--unity-color-text-default` |
| `--gls-color-text-label`, `-text-light` | `--unity-color-text-subtle` |
| `--gls-color-text-muted` | `--unity-color-text-disabled` for disabled text, `--unity-color-text-subtle` for secondary text |
| `--gls-color-text-inverted` | `--unity-color-text-on-action` on brand fills, `--unity-color-text-inverse` on dark surfaces |
| `--gls-color-text-primary` | `--unity-color-text-link` for links, `--unity-color-text-info` for info text |
| `--gls-color-text-error`, `-success`, `-warning` | `--unity-color-text-error`, `-success`, `-warning` |
| `--gls-color-icon-foreground` | `--unity-color-icon-default` |
| `--gls-color-icon-light` | `--unity-color-icon-subtle` |
| `--gls-color-icon-muted` | `--unity-color-icon-disabled` |
| `--gls-color-icon-primary` | `--unity-color-icon-action` |
| `--gls-color-icon-inverted` | `--unity-color-icon-on-action` on brand fills, `--unity-color-icon-inverse` on dark surfaces |
| `--gls-color-icon-error`, `-success`, `-warning` | `--unity-color-icon-error`, `-success`, `-warning` |
| `--gls-color-surface-default` | `--unity-color-surface-tertiary` for controls, `--unity-color-surface-base-2` for page sections, `--unity-color-surface-base-4` for floating panels |
| `--gls-color-surface-default-hover`, `-card-hover` | `--unity-color-surface-tertiary-hover` |
| `--gls-color-surface-card` | `--unity-color-surface-base-2`, or `--unity-color-surface-base-4` for menus and popovers |
| `--gls-color-surface-input` | `--unity-color-surface-tertiary` |
| `--gls-color-surface-muted` | the `-disabled` token of the control's fill, for example `--unity-color-surface-tertiary-disabled` |
| `--gls-color-surface-primary` (and `-hover`) | `--unity-color-surface-brand-strong` for primary actions, `--unity-color-surface-selection` for checked controls |
| `--gls-color-surface-primary-light` | `--unity-color-surface-brand-subtle` |
| `--gls-color-surface-secondary` (and `-hover`) | `--unity-color-surface-secondary` |
| `--gls-color-surface-error`, `-success`, `-warning` | `--unity-color-surface-error-subtle`, `-success-subtle`, `-warning-subtle` |
| `--gls-color-surface-inverted`, `--gls-color-shades-black` | `--unity-color-surface-inverse` |
| `--gls-color-background-overlay` | `--unity-color-surface-overlay` |
| `--gls-color-border-default` | `--unity-color-border-default` for control edges, `--unity-color-border-subtle` for dividers and card outlines, `--unity-color-border-disabled` for disabled controls |
| `--gls-color-border-primary` | `--unity-color-border-selection` |
| `--gls-color-border-error`, `-success`, `-warning` | `--unity-color-border-error`, `-success`, `-warning` |
| `--gls-color-ring-focus` | `--unity-color-border-focus` |
| `--gls-color-brand-blue`, `-brand-yellow` | `--unity-color-gls-blue`, `--unity-color-gls-yellow` |
