# Upgrade to @gls-nxt/uikit 7.1.0

Instructions for an agent that upgrades an app from `@gls-nxt/uikit` 6.x or 7.0.0 to 7.1.0. The 7.0.0 release added the Unity design tokens next to the old ones and broke nothing, so both start points follow the same steps.

In 7.1.0, every component takes its colours, sizes and type from the Unity design tokens (`--unity-*`, from `@gls-nxt/design-tokens`). Components follow the system light or dark mode. The old `--gls-*` tokens still ship, but no component reads them, and a later major version removes them.

Work through the steps in order. Each step ends with its completion check.

## Steps

### 1. Install

Set `@gls-nxt/uikit` to `^7.1.0` and install. The new dependency `@gls-nxt/design-tokens` comes from GitHub Packages, the same registry as uikit, so the existing `@gls-nxt` registry setup covers it.

If pnpm rejects `@gls-nxt/design-tokens` because it is newer than `minimumReleaseAge`, add it to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.

**Done when** the install succeeds and the lockfile lists `@gls-nxt/uikit` 7.1.0 and `@gls-nxt/design-tokens` 1.x.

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

### 5. Replace the removed `light` colour

Typography and Spinner no longer accept `color="light"`. Use `color="muted"`, which renders the same colour. TypeScript reports each use.

Icon still has its own `light` colour, which differs from Icon `muted`. Keep Icon as it is.

**Done when** the typecheck passes and no `<Typography>` or `<Spinner>` passes `color="light"`.

### 6. Replace the removed font shorthands

7.0.0 defined 17 font shorthands at `:root` in the Typography CSS. 7.1.0 removes them. Replace each `font: var(--gls-font-<style>-<n>)` with the Unity text style tokens:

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

The `--gls-*` tokens still work in 7.1.0, but they have no dark mode and a later major version removes them. Move every use now. The mapping is in [Token mapping](#token-mapping).

Many old colour tokens map to different Unity tokens depending on the **role**: what the colour paints (text, icon, border or surface), and its state. Pick the Unity token by role. Every token in `node_modules/@gls-nxt/design-tokens/dist/tokens.css` has a comment that names its role.

**Done when** a search of the app's source for `var(--gls-` finds only `--gls-max-width` and the `@custom-media` breakpoints, or nothing.

### 8. Fix overrides that no longer apply

Search the app for each pattern below and apply the fix.

| Pattern in the app | What changed | Fix |
| --- | --- | --- |
| Redefines a `--gls-*` token to restyle components, for example `:root { --gls-color-surface-primary: … }` | Components read `--unity-*` tokens now, so the override does nothing. | Redefine the matching `--unity-*` token, or style the component through its `className`. |
| Styles `LabeledDetail` | Its styles moved into `@layer uikit`, like every other component. App styles in the `web` layer, or unlayered, now win over them. | Check that the app's rules still give the intended result. |
| Relies on the error ring that InputBase CSS put on any element with `aria-invalid="true"` | That rule only targets the InputBase input now. | Style the app's own invalid fields. |

**Done when** each pattern has been searched for and every match is fixed.

### 9. Verify

Run the app's typecheck, tests and build. Then open the screens that use uikit components in light mode, and in dark mode if the app supports it. Compare them with [Visual changes](#visual-changes).

**Done when** the typecheck, tests and build pass, and every visible difference from 7.0.0 appears in [Visual changes](#visual-changes).

## Reference

### Breaking changes since 7.0.0

1. **Tokens:** all components read `--unity-*` tokens instead of `--gls-*` tokens (step 8).
2. **Dark mode:** components follow the system colour mode unless `data-theme` sets it (step 3).
3. **Text sizes:** they follow `data-viewport` (step 4).
4. **Removed colour:** Typography and Spinner lose `color="light"` (step 5).
5. **Removed shorthands:** the `--gls-font-heading-*`, `--gls-font-body-*` and `--gls-font-label-*` shorthands are gone (step 6).
6. **LabeledDetail cascade:** its styles are in `@layer uikit` now (step 8).
7. **InputBase selector:** its error ring no longer applies outside the component (step 8).
8. **Visual changes:** many values change. See the list below.

### Visual changes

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
| `--gls-shadow-xs`, `--gls-shadow-md` | `--uikit-shadow-xs`, `--uikit-shadow-md` | From `@gls-nxt/uikit/tokens`. They follow dark mode. |
| `--gls-ring-default`, `-focus`, `-error` | `--uikit-ring-default`, `-focus`, `-error` | Also `--uikit-ring-disabled`. |
| `--gls-max-width` | `--unity-breakpoints-xl` | Same value, 1280px. |

**Colours by role.** The components moved like this. Where a row lists more than one token, pick by role.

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
| `--gls-color-brand-blue`, `-brand-yellow` | `--unity-color-gls-blue`, `--unity-color-gls-yellow` |
