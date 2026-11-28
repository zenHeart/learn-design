# Display primitives

Status: draft specification, 2026-11-28.

## Purpose and boundary

This page specifies the L1 `Card`, `Meter`, `Hairline/Divider`, `Field`, and `Input` display contracts. They provide surfaces, measurements, separators, and form-control visuals. Form-level orchestration, validation policy, data fetching, submission, and domain-specific fields remain outside these primitives. [S15]

```ts
type Tone = 'accent' | 'cool' | 'ok' | 'warn' | 'danger' | 'idle'
```

## Source evidence

### bench-web

| Source and logical path | Today’s API or styling | Evidence used by this specification |
| --- | --- | --- |
| `MetricCard` — `bench-web/components/ui/MetricCard.vue` | `label`, `value`, `note`, `tone?: 'default' \| 'ok' \| 'warn' \| 'danger'` | A bordered `card` article with a label, display value, note, and tone-colored value. It is the smallest card surface. [S1] |
| `MachineRuntimeCard` — `bench-web/components/MachineRuntimeCard.vue` | `compact?`, `expanded`, runtime data, `activity`, `heatMax` | A bordered machine surface with compact and expanded states, status edge colors, nested lanes, and a 14-cell heat strip using `heat-0` through `heat-4`. [S2] |
| `ProjectActivityList` — `bench-web/components/resources/ProjectActivityList.vue` | `groups`, `now`, `observed`, `repoError` | Project cards use `card`, a strong hairline, heat-colored left edge, and a footer hairline. [S3] |
| `QuotaMeter` — `bench-web/components/providers/QuotaMeter.vue` | `window`, `fresh`, `now` | Bounded remaining quota renders as a horizontal meter with `role="meter"`, current/old-reading semantics, and a dynamic `ok`, `warn`, `danger`, or idle fill. [S4] |
| Form sources and global CSS | Native inputs in `TaskAcceptanceForm`, `ResourcesView`, and other forms. Global `:focus-visible` uses accent. | Bench has no shared Field/Input component. Labels and controls are composed locally, with color and focus tokens supplied by `bench-web/styles.css`. [S5][S6][S18] |

The bench variable inventory records `--meter-color` once and `--heat-0` through `--heat-4` in the activity components. It also records repeated `--color-card`, `--color-hairline`, `--color-hairline-strong`, `--color-ink`, and `--color-ink-muted` use. [S7]

### content-web

| Source and logical path | Today’s API or styling | Evidence used by this specification |
| --- | --- | --- |
| Global `.card` in `content-web/styles.css` | Background `card`, 1px `hairline` border, 10px radius, 16px/18px padding | The content app’s baseline card surface. [S8] |
| `TimelineItemCard` — `content-web/components/channel/TimelineItemCard.vue` | `item`, `body?`, `context?`, `selected`, `marked`, `selectable` | A selected article card changes border and background treatment. Its metadata footer uses a hairline divider, while the reply source uses a raised card block and a strong left rule. [S9] |
| `MetricTileGrid` — `content-web/components/creation/MetricTileGrid.vue` | `snapshot`, `selectable?`, `selected?`, `dense?` | Metric tiles use `card`, `hairline`, tone left borders, selected tone backgrounds, and a token-driven family badge. [S10] |
| `QuotaPoolList` — `content-web/components/ui/QuotaPoolList.vue` | `pools`, `emptyText?`, `compact?` | Horizontal meters use `role="meter"`, a hairline track, and `ok`, `warn`, `danger`, or `ink-3` fill. [S11] |
| `QuotaStatusStrip` — `content-web/components/ui/QuotaStatusStrip.vue` | `pools`, `loading?`, `emptyHint?`, `abilityId?`, `authenticated?`, `source?`; emits `open-detail` | Compact ring meters expose `role="meter"`, omit `aria-valuenow` when unknown, and sit inside a disabled-while-loading button. [S12] |
| `WorkbenchField` — `content-web/components/ui/WorkbenchField.vue` | `label`, `hint?`, `error?`; default slot for the control | The visual field wrapper labels a control, shows hint/error text, and uses `ink`, `ink-3`, and `danger`. [S13] |
| Global `.box` and form sources | `.box` styles `input`, `textarea`, and `select` with a card background, strong hairline, accent focus border, and focus ring. | This is the current input frame shared by creation and debug forms. [S8][S14] |

The content variable inventory records high use of `--card`, `--card-raised`, `--hairline`, `--hairline-strong`, `--ink`, `--ink-2`, `--ink-3`, `--accent`, `--ok`, `--warn`, and `--danger`. [S7]

## Finalized API

### `Card` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `tone` | `'accent' \| 'cool' \| 'ok' \| 'warn' \| 'danger' \| 'idle'` | `undefined` | No | Optional semantic edge or marker. A card with no tone remains a neutral surface. |
| `raised` | `boolean` | `false` | No | Uses the raised surface background for an embedded block. This resolves content’s raised reply source and app-specific raised panels. |
| `selected` | `boolean` | `false` | No | Selected presentation for an informational card. The parent owns selection semantics and event handling. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Shared roadmap size. Padding and minimum dimensions remain provisional while spacing tokens are absent. |

### `Card` events

| Name | Payload | When fired |
| --- | --- | --- |
| — | — | `Card` is informational and emits no event. Interactive cards compose a `Button` or a link inside the card. |

### `Card` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `header` | `{ selected: boolean; tone: Tone \| undefined }` | Heading, identity, or card-level status. |
| `default` | `{ selected: boolean; tone: Tone \| undefined }` | Main card content. |
| `footer` | `{ selected: boolean; tone: Tone \| undefined }` | Secondary links, metadata, or a footer action composed from `Button`. |

### `Meter` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | — | Yes | Human-readable name for the measurement. It is the accessible name for the meter. |
| `value` | `number \| null` | — | Yes | Current numeric value. `null` means no reading and omits `aria-valuenow`. |
| `min` | `number` | `0` | No | Lower bound. |
| `max` | `number` | `100` | No | Upper bound. |
| `tone` | `'accent' \| 'cool' \| 'ok' \| 'warn' \| 'danger' \| 'idle'` | `'ok'` | No | Semantic fill family when `heat` is absent. Quota status callers derive `idle`, `warn`, or `danger` from freshness and remaining value. |
| `heat` | `0 \| 1 \| 2 \| 3 \| 4 \| undefined` | `undefined` | No | Categorical activity level. When supplied, it maps directly to `heat-0` through `heat-4` and takes precedence over `tone` for the fill. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Track density. `sm` matches compact quota rows. |

The component clamps the visual width to the `[min, max]` range but exposes the original bounded value through `aria-valuenow` only when it is finite. `meter-color` is the default fill token for the neutral `ok` meter path. [S4][S11][S12]

### `Meter` events

| Name | Payload | When fired |
| --- | --- | --- |
| — | — | The display primitive is read-only and emits no event. |

### `Meter` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `label` | `{ label: string; value: number \| null }` | Replace the visible heading while the prop remains the accessible fallback. |
| `value` | `{ value: number \| null; percentage: number \| null }` | Replace the visible numeric readout. |
| `description` | `{ value: number \| null; percentage: number \| null }` | Reset time, freshness, or other explanatory text. |

### `Hairline` / `Divider` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | No | Direction of the one-pixel rule. |
| `strong` | `boolean` | `false` | No | Uses `hairline-strong` instead of `hairline`. |

### `Hairline` / `Divider` events

| Name | Payload | When fired |
| --- | --- | --- |
| — | — | A divider is decorative and emits no event. |

### `Hairline` / `Divider` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| — | — | The divider has no content slot. A labeled section heading composes separately with the divider. |

### `Field` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | — | Yes | Visible label for the slotted control. |
| `hint` | `string` | `undefined` | No | Supporting instruction. |
| `error` | `string \| null` | `null` | No | Validation message. When present, the field is visually invalid and the control receives the linked error description. |
| `required` | `boolean` | `false` | No | Marks the field as required and exposes the required state to the control. |
| `disabled` | `boolean` | `false` | No | Visual and semantic disabled state for the control slot. |
| `invalid` | `boolean` | `Boolean(error)` | No | Explicit invalid state when an error message is not available yet. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Label/control grouping density. |

### `Field` events

| Name | Payload | When fired |
| --- | --- | --- |
| — | — | `Field` owns presentation and labeling. Control events come from the slotted `Input` or native control. |

### `Field` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `default` | `{ describedBy: string; invalid: boolean; disabled: boolean }` | The control element. The field provides the generated label and description IDs. |
| `label` | `{ label: string; required: boolean }` | Custom label content while retaining the accessible label association. |
| `hint` | `{ hint: string }` | Custom hint content. |
| `error` | `{ error: string }` | Custom error content. |

### `Input` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | `''` | No | Controlled text value using the native input contract. The parent owns parsing and domain state. |
| `type` | `'text' \| 'search' \| 'email' \| 'url' \| 'password'` | `'text'` | No | Native input type. Textarea and select remain native controls styled by the same frame contract. |
| `placeholder` | `string` | `undefined` | No | Native placeholder. It never substitutes for `Field.label`. |
| `disabled` | `boolean` | `false` | No | Native disabled state. |
| `readonly` | `boolean` | `false` | No | Native read-only state. |
| `invalid` | `boolean` | `false` | No | Invalid frame state. The parent links the error through `aria-describedby`. |
| `required` | `boolean` | `false` | No | Native required state. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Control density. |

### `Input` events

| Name | Payload | When fired |
| --- | --- | --- |
| `input` | `{ value: string; event: InputEvent }` | The native input value changes. The verb event is the controlled-value update path. |
| `change` | `{ value: string; event: Event }` | The native `change` event occurs. |

### `Input` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `leading` | `{ disabled: boolean; invalid: boolean }` | Search icon or other decorative leading affordance. |
| `trailing` | `{ disabled: boolean; invalid: boolean }` | Clear, reveal, or status affordance owned by the parent. |

`Field` and `Input` are visual primitives. Form-level orchestration such as submit handling, async validation, dirty tracking, field arrays, and server errors belongs to the form shell and remains out of scope.

The `Input` contract uses `value` and the verb event `input` so the shared API follows the roadmap event naming rule. A Vue adapter may expose `v-model` at an app boundary without changing the primitive event name.

## Token bindings

The bindings use only names in the unified token draft. The tone enum, size enum, focus baseline, and inherited dark-mode behavior follow the roadmap and token rationale. [S15][S16][S17]

### Card

| Visual property | Token binding | Application |
| --- | --- | --- |
| Neutral surface | `card` | Default card background. |
| Raised surface | `card-raised` | `raised=true` blocks and embedded source excerpts. |
| Card border | `hairline` | Default boundary. |
| Strong/selected border | `hairline-strong` or `accent` | Strong structural boundary or selected state. |
| Tone edge | `accent`, `cool`, `ok`, `warn`, `danger`, or `idle` | Non-text semantic edge or marker. |
| Primary text | `ink` | Card headings and values. |
| Supporting text | `ink-2` | Card descriptions and labels. |
| Tertiary text | `ink-3` | Metadata and quiet notes. |
| Accent selected background/text | `accent-bg` / `accent-ink` | Selected card or accent state when text sits on that background. |
| Card font | `f-sans` | Default card content. |
| Display value font | `f-display` | Metric-like values supplied by a card slot. |
| Metadata font | `f-mono` | Compact source identifiers and metadata. |

### Meter

| Visual property | Token binding | Application |
| --- | --- | --- |
| Track background | `hairline` | Empty or unfilled meter track. |
| Default fill | `meter-color` | Default bounded quota fill. The token resolves to the `ok` semantic family. |
| Accent fill | `accent` | Accent measurement state. |
| Cool fill | `cool` | Cool measurement state. |
| Ok fill | `ok` | Positive measurement state. |
| Warn fill | `warn` | Warning threshold. |
| Danger fill | `danger` | Low remaining or error threshold. |
| Idle fill | `ink-3` | Unknown, stale, or no-reading state. |
| Activity heat fills | `heat-0`, `heat-1`, `heat-2`, `heat-3`, `heat-4` | Categorical activity displays such as the bench heat strip. |
| Meter label | `ink-2` | Supporting label on `card` or `card-raised`. |
| Meter value | `ink` | Numeric readout. |
| Meter metadata | `ink-3` | Reset/freshness note. |
| Meter font | `f-sans` with `f-mono` for numeric values | Mirrors QuotaMeter and QuotaPoolList. |

### Hairline / Divider

| Visual property | Token binding | Application |
| --- | --- | --- |
| Default rule | `hairline` | One-pixel horizontal or vertical divider. |
| Strong rule | `hairline-strong` | Structural or selected boundary. |

### Field / Input

| Visual property | Token binding | Application |
| --- | --- | --- |
| Field label | `ink` | Label text. |
| Field hint | `ink-3` | Supporting instruction. |
| Error text and invalid marker | `danger` | Error text and non-text edge. |
| Control background | `card` | Input, textarea, and select frame. |
| Control border | `hairline-strong` | Default frame boundary. |
| Focus border and ring | `accent` and `accent-bg` | Accent border and an accent-background focus ring. The ring uses the existing accent pair. |
| Control text | `ink` | User-entered value. |
| Placeholder | `ink-3` | Placeholder only, never the field name. |
| Disabled control | `ink` on `card` | Disabled frame and text treatment, with native `disabled` carrying the state. |
| Field/control font | `f-sans` | Labels and controls. |
| Field label size | `text-caption` | Current WorkbenchField scale. |
| Control body size | `text-body` | Default readable input size. |

The primary surface pair is `ink` on `card`. Accent focus uses `accent` and `accent-bg`, and selected/accent card text uses `accent-ink` on `accent-bg`. Tone colors are edges or state text with an accompanying message.

### Token gaps

The spacing, radius, motion, and focus-ring gaps below are recorded in the roadmap and token rationale. [S15][S16][S17]

- No spacing tokens exist for card padding, field gaps, control padding, meter gaps, or divider margins.
- No radius tokens exist for cards, input frames, meter tracks, or source ring meters.
- No motion token exists for source meter width transitions. The shared meter may remain static until motion tokens are defined.
- No dedicated focus-ring width or offset token exists. The shared implementation retains the source 2px outline and 2px/3px offset as layout values.
- No token exists for the content ring meter’s `conic-gradient` composition. Ring meters remain app-specific until a gradient or composite-meter token contract is decided.

## Per-app usage and differences

### bench-web

`MetricCard` maps directly to `Card` with a value and note in its default/header slots. Its source-only `default` tone becomes an untoned card, while `ok`, `warn`, and `danger` become non-text tone edges. [S1]

`MachineRuntimeCard` remains a composite. It can use `Card` for the outer surface and `Meter` with `heat` for the 14-cell activity strip, but its expanded state, lane grouping, and runtime evidence remain app-owned. `ProjectActivityList` uses `Card` for each project card and `Meter` only when a future projection chooses a continuous measure. [S2][S3]

`QuotaMeter` becomes the first direct `Meter` adoption. Its freshness calculation remains in the caller, which supplies `tone="idle"` for stale or missing readings and `tone="ok"`, `tone="warn"`, or `tone="danger"` by threshold. The `role="meter"` and label/value semantics remain in the primitive. [S4]

Bench form callers continue to own labels, fieldset grouping, submit state, and error messages. Native controls can be wrapped by `Field` and styled by `Input` after the form-shell extraction. [S5][S6]

### content-web

The global `.card` maps to `Card` with the `md` default size. `TimelineItemCard` keeps its timeline rail and selected article composition, while the article body can adopt `Card` tokens. `MetricTileGrid` keeps family-specific tone borders and selected backgrounds, using `Card` for the neutral tile surface. [S8][S9][S10]

`QuotaPoolList` maps its horizontal bar to `Meter`, with `compact` becoming `size="sm"`, and keeps `formatPoolRemaining` and `formatPoolMetadata` in the caller. `QuotaStatusStrip` remains a ring-meter composite because it uses a conic gradient, a source badge, and a button wrapper. Its inner meter can adopt the aria contract and tone tokens without forcing the ring geometry into L1. [S11][S12]

`WorkbenchField` maps directly to `Field`. Its `label`, `hint`, `error`, and default control slot remain intact. The global `.box` maps to `Input` for the frame and focus states, while `DebugConsoleForm`, `CreationPanel`, and other form owners keep orchestration and submission. [S13][S14]

### Deliberately preserved differences

- Ring meters remain a content composite because no gradient token exists and the source has a button-level open-detail event.
- Timeline rails and metric family groupings remain composites because their structure exceeds a neutral card or divider.
- Field does not own form submission, async validation, or error generation. It only links and presents the supplied state.
- Meter uses `role="meter"` for bounded resource readings. Task completion progress should use a separate progressbar pattern until the system defines one.

## Accessibility

### Card

- Informational cards are non-interactive and use normal document semantics. Interactive content sits in a native `Button` or link inside the card.
- Selected cards expose selection through the child control or parent list semantics. `Card` does not invent `aria-selected` on an article.
- Focus-visible treatment belongs to child controls and uses the shared `accent` outline.
- Text uses `ink` on `card`, with `accent-ink` on `accent-bg` for accent-selected text.

### Meter

- The shared choice is `role="meter"` because the source meters report a bounded current resource reading such as remaining quota. A meter is not a task-progress completion indicator.
- `aria-valuemin` and `aria-valuemax` always expose the bounds. `aria-valuenow` is present for finite readings and omitted when `value` is `null`. The label is exposed through `aria-label` or an associated visible label.
- Unknown or stale readings keep a text description such as “no reading” or “last reading” in the description slot. A patterned or idle visual cannot be the only signal.
- `heat-0` through `heat-4` are categorical and require an accessible label that explains the range or count. The colors alone do not encode the activity value.

### Hairline / Divider

- A decorative divider is hidden from assistive technology. A semantic section separator uses `role="separator"` and `aria-orientation` when the boundary conveys structure that is not already expressed by headings.
- The rule is never the only indication of a state change. Adjacent headings or text carry the meaning.

### Field / Input

- `Field` renders a real label associated with the slotted control. Hint and error IDs are linked through `aria-describedby`. Error state also sets `aria-invalid="true"` on `Input`.
- `required`, `disabled`, and `readonly` are passed to the native control. A placeholder never replaces the visible label.
- Input focus-visible uses a 2px `accent` outline or an accent border plus accent-background ring. The focus state is visible in both schemes.
- Errors use `danger` with an adjacent text message. Disabled controls use native `disabled` plus the token-backed visual treatment.
- Form-level live regions, submission status, async validation, and focus-on-error belong to the form shell.

## Open questions

1. The roadmap explicitly mentions `Meter` but does not define whether a future task-progress component may share its rendering. This specification chooses `role="meter"` for resource readings and leaves `progressbar` to a later primitive.
2. Content’s ring meter uses a conic gradient and `color-mix` with no corresponding token. Decide whether the ring remains composite or receives a dedicated token and geometry contract.
3. The source uses exact 10px, 11px, 12px, 16px, 18px, 21px, and 24px sizes that are not represented by the current text tokens. Confirm the typography scale before finalizing `size` mappings.
4. The token draft contains `ink-muted` as bench-only and `idle` as content-only. This spec uses the cross-app `ink-3` for tertiary display text and `idle` only for the explicit idle tone. Confirm that alias bridge before adoption.
5. Existing content `.box:focus-visible` uses an accent ring with a color-mix expression. The shared Input contract names only existing tokens, so the exact ring opacity remains a token-layer gap.

## Source register

| ID | Source | Accessed |
| --- | --- | --- |
| [S1] | `bench-web/components/ui/MetricCard.vue` | 2026-11-28 |
| [S2] | `bench-web/components/MachineRuntimeCard.vue` | 2026-11-28 |
| [S3] | `bench-web/components/resources/ProjectActivityList.vue` | 2026-11-28 |
| [S4] | `bench-web/components/providers/QuotaMeter.vue` | 2026-11-28 |
| [S5] | `bench-web/components/tasks/TaskAcceptanceForm.vue` | 2026-11-28 |
| [S6] | `bench-web/components/views/ResourcesView.vue` | 2026-11-28 |
| [S7] | `design-system/inventory/variables.json` | 2026-11-28 |
| [S8] | `content-web/styles.css` | 2026-11-28 |
| [S9] | `content-web/components/channel/TimelineItemCard.vue` | 2026-11-28 |
| [S10] | `content-web/components/creation/MetricTileGrid.vue` | 2026-11-28 |
| [S11] | `content-web/components/ui/QuotaPoolList.vue` | 2026-11-28 |
| [S12] | `content-web/components/ui/QuotaStatusStrip.vue` | 2026-11-28 |
| [S13] | `content-web/components/ui/WorkbenchField.vue` | 2026-11-28 |
| [S14] | `content-web/components/capability/DebugConsoleForm.vue` and `content-web/styles.css` | 2026-11-28 |
| [S15] | `design-system/roadmap.md` | 2026-11-28 |
| [S16] | `design-system/tokens/tokens.json` | 2026-11-28 |
| [S17] | `design-system/tokens/rationale.md` | 2026-11-28 |
| [S18] | `bench-web/styles.css` | 2026-11-28 |
