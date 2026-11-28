# Action primitives

Status: draft specification, 2026-11-28.

## Purpose and boundary

This page specifies the L1 `Button` and `Pill/Tag` primitives. Both consume the unified token layer and inherit light or dark mode from it. They do not implement application authorization, confirmation workflows, loading data, or domain mutations.

```ts
type Tone = 'accent' | 'cool' | 'ok' | 'warn' | 'danger' | 'idle'
```

## Source evidence

### bench-web

Bench has no shared `Button` or `Pill` component. The concrete patterns are spread across global styles and local controls.

| Source and logical path | Current API or classes | Evidence used by this specification |
| --- | --- | --- |
| Global `bench-web/styles.css` | Global focus rule on `:where(a, button, input, select, textarea):focus-visible`; no canonical button class | A 2px accent outline with 3px offset is the baseline. [S1] |
| `SegmentedControl` — `bench-web/components/ui/SegmentedControl.vue` | `modelValue`, `options`; active buttons use `.active` and `aria-pressed` | Compact grouped buttons use `card`, `hairline-strong`, `accent-bg`, and `accent-ink`. [S2] |
| `BenchViewTabs` — `bench-web/components/ui/BenchViewTabs.vue` | `id`, `label`, `modelValue`, `options`, `description`; emits `update:modelValue` | Tab buttons use active state, roving tabindex, `aria-selected`, and an accent focus outline. [S3] |
| `CloseButton` — `bench-web/components/ui/CloseButton.vue` | `label?` default `关闭` | Icon-only control uses a required accessible name, a 40px target, `idle-bg` hover, and accent focus. [S4] |
| `RetrospectiveView` — `bench-web/components/operations/RetrospectiveView.vue` | `.status-pill` with `.status-improving`, `.status-worsening`, and `.status-unknown` parent classes | Informational status pills use a hairline-strong border, compact padding, and `ok`, `danger`, or muted ink text. [S5] |
| `WorkboardView` — `bench-web/components/views/WorkboardView.vue` | `.task-tags` and `.blocked-tag` spans inside task cards | Task and blocked labels are non-interactive tags with hairline-strong borders and accent or danger semantic text. [S6] |
| `TaskAcceptanceForm` — `bench-web/components/tasks/TaskAcceptanceForm.vue` | Native submit button with disabled and text changes during sending | Disabled state is conveyed by native `disabled`, opacity, and a cursor change. [S7] |
| `RuntimeSessionRow` and `MachineRuntimeCard` | Local buttons with status classes and interactive row states | Buttons act as inspection or expansion targets and use `accent`, `ok`, `warn`, and `danger` indicators. [S8][S9] |

The variable inventory records bench use of `--color-accent` 71 times, `--color-accent-ink` 63 times, `--color-ink` 82 times, `--color-hairline-strong` 101 times, and the state colors. These are the bench names that the unified alias bridge will map to `accent`, `accent-ink`, `ink`, `hairline-strong`, and the tone families. [S10]

### content-web

Content has global `.btn` and `.pill` classes and several local icon-button patterns.

| Source and logical path | Current API or classes | Evidence used by this specification |
| --- | --- | --- |
| Global `content-web/styles.css` | `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-ok`, `.btn-danger-outline`; `.pill`, `.pill-ok`, `.pill-warn`, `.pill-danger`, `.pill-idle`, `.pill-cool` | This is the closest existing shared implementation. Buttons use `card`, `hairline-strong`, `ink`, and tone classes. Pills use tone backgrounds and tone colors. [S11] |
| `WorkbenchIconButton` — `content-web/components/ui/WorkbenchIconButton.vue` | `label`, `icon`, `active?`, `tone?: 'default' \| 'primary' \| 'fixed'`; `aria-pressed` for active | Icon slots need a visible name, active state, and a compact target. The source also exposes a tooltip on hover and focus. [S12] |
| `ProviderManagementDrawer` — `content-web/components/capability/ProviderManagementDrawer.vue` | `.btn btn-primary`, `.btn btn-ghost`, `.btn btn-danger-outline`; disabled while saving; `.pill-ok` and `.pill-idle` for enabled state | Forms use primary, ghost, danger-outline, disabled, and status-pill patterns in one source. [S13] |
| `MusicReviewBar` — `content-web/components/library/music/MusicReviewBar.vue` | `.btn-ok` and `.btn-danger-outline`; disabled while busy; emits `review` after confirmation | Button tone communicates approve, revise, and abandon decisions while the parent owns confirmation and busy state. [S14] |
| `TimelineItemCard` and `QuotaStatusStrip` | `.pill` state labels; a button strip with disabled loading state | Pills remain informational. Quota strip is a button with a meter and a loading disabled state. [S15][S16] |

The variable inventory records content use of `--accent` 112 times, `--accent-bg` 35 times, `--accent-ink` 48 times, `--hairline` 190 times, `--ink-2` 142 times, `--ok` 38 times, `--warn` 36 times, and `--danger` 58 times. [S10]

## Finalized API

### `Button` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `tone` | `'accent' \| 'cool' \| 'ok' \| 'warn' \| 'danger' \| 'idle'` | `'idle'` | No | Semantic action family. `accent` is the emphasized action. Other tones communicate domain state or a deliberate approval/rejection meaning. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Shared roadmap size. Exact padding waits for the spacing scale. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | No | Native button type. The component forwards it unchanged. |
| `disabled` | `boolean` | `false` | No | Native disabled state. Disabled buttons do not emit `click`. |
| `loading` | `boolean` | `false` | No | Busy state for an in-flight action. It sets `aria-busy`, prevents activation, and preserves the accessible label while the slot content can show a localized progress label. This resolves bench sending and content saving/busy usage. |
| `active` | `boolean` | `false` | No | Toggle or selected action state. The component exposes `aria-pressed="true"` when active. This is evidence-driven by `SegmentedControl` and `WorkbenchIconButton`. |

`tone`, `size`, `disabled`, and the boolean state names follow the roadmap. `loading` and `active` are grounded in the source controls. Native attributes such as `aria-label`, `name`, `value`, `form`, and `data-*` pass through to the button element. [S2][S3][S7][S12][S13][S14][S18]

### `Button` events

| Name | Payload | When fired |
| --- | --- | --- |
| `click` | `MouseEvent` | A pointer activation occurs while `disabled` and `loading` are both false. Keyboard activation reaches the same native event. |

`click` is the permitted DOM verb from the roadmap. The button does not emit domain events such as `review`, `close`, or `open`.

### `Button` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `leading` | `{ loading: boolean; disabled: boolean }` | Leading icon or progress mark. Decorative icons use `aria-hidden="true"`. |
| `default` | `{ loading: boolean; disabled: boolean; active: boolean }` | Visible label. A loading label remains understandable without relying on animation. |
| `trailing` | `{ loading: boolean; disabled: boolean }` | Trailing icon, chevron, or external-action mark. |

An icon-only button uses the `leading` slot with an accessible `aria-label` supplied by the caller. The primitive does not infer labels from SVG paths.

### `Pill` / `Tag` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `tone` | `'accent' \| 'cool' \| 'ok' \| 'warn' \| 'danger' \| 'idle'` | `'idle'` | No | Status family. The tone is accompanied by visible text. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` | No | Compact label density. `sm` matches the current content pill. |

The primitive has no `disabled` or `active` prop because current source pills are informational spans. If an app needs a dismissible or selectable tag, it composes `Pill` with `Button` and owns those interaction states.

### `Pill` / `Tag` events

| Name | Payload | When fired |
| --- | --- | --- |
| — | — | The informational primitive emits no event. |

### `Pill` / `Tag` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `leading` | `{ tone: Tone }` | Small status dot or icon. It is decorative when the text already names the state. |
| `default` | `{ tone: Tone }` | Required visible status or category text. |
| `trailing` | `{ tone: Tone }` | Optional metadata mark. It cannot be the only state signal. |

## Token bindings

The bindings use only the unified names in the token draft. The tone prop follows the roadmap enum, and dark mode is inherited from the token layer. [S18][S19]

### Button

| Visual property | Token binding | Application |
| --- | --- | --- |
| Default button background | `card` | Neutral `idle` action. |
| Default button border | `hairline-strong` | Neutral boundary. |
| Default button text | `ink` | Text on `card`. |
| Accent emphasis background | `accent-bg` | Accent action surface. |
| Accent emphasis text | `accent-ink` | The documented accent contrast pair. |
| Cool, ok, warn, danger, and idle state edge | `cool`, `ok`, `warn`, `danger`, or `idle` | Tone indicator and border. The primary label remains `ink` on `card` unless the caller supplies an explicit token-backed slot treatment. |
| Hover background | `card-raised` | Neutral pointer feedback. Accent actions retain `accent-bg`. |
| Active background | `accent-bg` | Toggle state, with `accent-ink` text. |
| Disabled text/background treatment | `ink` on `card` | Disabled state remains readable and is also conveyed by native `disabled`; any opacity treatment remains an implementation detail until an opacity token exists. |
| Focus-visible outline | `accent` | Shared keyboard focus treatment. |
| Button font | `f-sans` | Label and control text. |
| Standard label size | `text-label` | `md` default. |
| Compact label size | `text-caption` | `sm` size. |
| Large label size | `text-body` | `lg` size. |
| Icon stroke | `ink` or `accent-ink` inherited from the button state | Icons follow the accessible label color. |

### Pill / Tag

| Visual property | Token binding | Application |
| --- | --- | --- |
| Accent pill background/text | `accent-bg` / `accent-ink` | Accent status or category. |
| Cool pill background/text | `cool-bg` / `cool` | Cool status. |
| Ok pill background/text | `ok-bg` / `ok` | Positive status. |
| Warn pill background/text | `warn-bg` / `warn` | Warning status. |
| Danger pill background/text | `danger-bg` / `danger` | Error or destructive status. |
| Idle pill background/text | `idle-bg` / `ink-2` | Neutral or unknown status, matching `.pill-idle`. |
| Pill font | `f-mono` | Current content pill styling. |
| Pill label size | `text-caption` | Shared compact label baseline. |
| Pill focus outline | `accent` | Only needed when a future composition places the pill inside a focusable wrapper. |

The guaranteed contrast pair for emphasized button text is `accent-ink` on `accent-bg`. Neutral button text is `ink` on `card`. Pill tone backgrounds and tone colors follow the existing app status treatment and require the contrast gate before release. No new `tone-ink` token is introduced.

### Token gaps

The spacing, radius, and motion gaps below are recorded in the roadmap and token rationale. [S18][S19]

- No spacing token exists for the source button and pill paddings, gaps, or icon sizes.
- No radius token exists for the source button, icon-button, segmented-control, or pill radii. The shared implementation must not invent a global radius name.
- No motion token exists for loading transitions or tooltip appearance. Loading must work without motion, and reduced-motion users must not receive an animated-only state.
- No spinner or progress-icon token exists. A loading slot may use an app-owned icon while the button still exposes `aria-busy` and a text label.

## Per-app usage and differences

### bench-web

Bench’s local controls use unprefixed native buttons, `SegmentedControl`, `BenchViewTabs`, `CloseButton`, and form submit buttons. Their props differ, but the visual evidence is consistent around `card`, `hairline-strong`, accent focus, active `accent-bg`, and native disabled behavior. [S1][S2][S3][S4][S7]

The shared `Button` keeps native `type`, adds the roadmap tone and size enums, and maps `CloseButton`’s `label` to a caller-supplied `aria-label` with an icon slot. `SegmentedControl` and `BenchViewTabs` remain composites because their keyboard roving and tab semantics exceed an action primitive. `CloseButton` can adopt `Button` with `size="sm"` and an icon-only slot after the shared target-size decision is made.

### content-web

Content’s `.btn` classes provide the strongest direct button evidence. `.btn-primary` currently uses a solid accent background with white text, while `.btn-ok` uses solid ok with white text. The unified spec uses `accent-bg` and `accent-ink` for the guaranteed accent pair and keeps other tones as token-colored edges with `ink` on `card`. This is a deliberate contrast-safe resolution of the roadmap rule and requires an adoption screenshot review.

`WorkbenchIconButton` maps to `Button` with leading/default slots, `active`, and an accessible label. Its `primary` and `fixed` modes map to `tone="accent"` and `tone="ok"` with the shared token treatment. The CSS tooltip remains an app-level enhancement until a tooltip primitive exists. [S12]

Provider-management and music-review actions map `.btn-primary`, `.btn-ghost`, `.btn-ok`, and `.btn-danger-outline` to `tone`, while the wrappers keep their `saving`, `busy`, confirmation, and API events. The shared Button only emits `click`. [S13][S14]

Pills preserve their informational span semantics. `TimelineItemCard`, `MusicQueueList`, and provider management retain their text labels and map existing class names to the tone table. [S13][S15][S17]

### Deliberately preserved differences

- Tablist and segmented-control keyboard management stays in their composites.
- Confirmation text and domain events stay in `MusicReviewBar`.
- Tooltips for icon-only actions stay app-owned until a tooltip primitive is specified.
- Pill remains non-interactive so status labels cannot accidentally become controls.

## Accessibility

- `Button` renders a native button with a valid `type`. The accessible name comes from its visible default slot or a caller-supplied `aria-label` for icon-only use.
- `disabled` uses the native disabled attribute. `loading` sets `aria-busy="true"`, blocks activation, and retains an accessible label that explains the pending action. `active` sets `aria-pressed="true"` for toggle-style use.
- Every enabled button receives a `:focus-visible` outline using `accent`. The outline is present on neutral, accent, and tone states and is not replaced by a hover-only color change.
- Button labels use `ink` on `card` or `accent-ink` on `accent-bg`. The tone color on a neutral button is an indicator, and the label remains readable without it.
- `Pill` requires visible text and never communicates status through color alone. Screen readers receive the same state word that sighted users see.
- Icon SVGs in the provided slots are decorative by default. A meaningful icon needs a text label or an explicit accessible name supplied by the consumer.
- Reduced-motion preferences remove loading or tooltip transitions. The state remains visible through text and native ARIA state.

## Open questions

1. Existing content `.btn-primary` and `.btn-ok` use solid tone backgrounds with white text. The token draft contains no white or role-specific tone-ink token. Confirm whether the contrast-safe `accent-bg`/`accent-ink` treatment is the intended cross-app resolution before replacing those classes.
2. The roadmap size enum is binding, but spacing and target-size tokens are absent. Confirm the exact `sm`, `md`, and `lg` dimensions and whether the 40px bench close target becomes a Button size minimum.
3. `WorkbenchIconButton` exposes a large icon-name union. Decide whether icon rendering belongs to a shared icon registry or remains a slot-only concern.
4. Content’s tone text on `cool-bg`, `ok-bg`, `warn-bg`, and `danger-bg` comes from existing classes, but the token draft does not state explicit contrast ratios for each pair. Run the contrast gate before publishing the primitive.

## Source register

| ID | Source | Accessed |
| --- | --- | --- |
| [S1] | `bench-web/styles.css` | 2026-11-28 |
| [S2] | `bench-web/components/ui/SegmentedControl.vue` | 2026-11-28 |
| [S3] | `bench-web/components/ui/BenchViewTabs.vue` | 2026-11-28 |
| [S4] | `bench-web/components/ui/CloseButton.vue` | 2026-11-28 |
| [S5] | `bench-web/components/operations/RetrospectiveView.vue` | 2026-11-28 |
| [S6] | `bench-web/components/views/WorkboardView.vue` | 2026-11-28 |
| [S7] | `bench-web/components/tasks/TaskAcceptanceForm.vue` | 2026-11-28 |
| [S8] | `bench-web/components/resources/RuntimeSessionRow.vue` | 2026-11-28 |
| [S9] | `bench-web/components/MachineRuntimeCard.vue` | 2026-11-28 |
| [S10] | `design-system/inventory/variables.json` | 2026-11-28 |
| [S11] | `content-web/styles.css` | 2026-11-28 |
| [S12] | `content-web/components/ui/WorkbenchIconButton.vue` | 2026-11-28 |
| [S13] | `content-web/components/capability/ProviderManagementDrawer.vue` | 2026-11-28 |
| [S14] | `content-web/components/library/music/MusicReviewBar.vue` | 2026-11-28 |
| [S15] | `content-web/components/channel/TimelineItemCard.vue` | 2026-11-28 |
| [S16] | `content-web/components/ui/QuotaStatusStrip.vue` | 2026-11-28 |
| [S17] | `content-web/components/library/music/MusicQueueList.vue` | 2026-11-28 |
| [S18] | `design-system/roadmap.md` | 2026-11-28 |
| [S19] | `design-system/tokens/tokens.json` and `design-system/tokens/rationale.md` | 2026-11-28 |
