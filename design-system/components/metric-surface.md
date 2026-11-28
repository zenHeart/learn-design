# Metric surface

Status: draft specification, 2026-11-28.

## Purpose and boundary

The shared metric surface presents a readable value, its context, and optional semantic state. It has two coordinated components because the source shapes carry different responsibilities:

- `MetricSurface` presents one already-formatted value, matching bench-web’s compact operational card.
- `MetricSurfaceGrid` presents a normalized snapshot grouped into metric families, with optional evidence selection and trend decoration, matching content-web’s tile grid.

The two components share typography, surface, state-token, focus, and selection rules. Catalog lookup, metric normalization, API loading, ratio calculation, and evidence policy remain outside the visual components.

## Source components

The logical paths below match the inventory record. The summaries are based on the Vue sources and their current call sites. [S1][S2][S3][S4][S5][S6]

| App | Component and logical path | Today’s props | Today’s emits | Today’s slots |
| --- | --- | --- | --- | --- |
| bench-web | `MetricCard` — `bench-web/components/ui/MetricCard.vue` | `label: string`; `value: string \| number`; `note?: string`; `tone?: 'default' \| 'ok' \| 'warn' \| 'danger'`, default `'default'` | None | None [S1] |
| content-web | `MetricTileGrid` — `content-web/components/creation/MetricTileGrid.vue` | `snapshot: MetricSnapshot`; `selectable?: boolean`; `selected?: string[]`; `dense?: boolean` | `update:selected(value: string[])` | None [S2] |

`MetricCard` is used by the operations and task-quality views for labels, values, notes, and occasional warning or default tone. It renders one article with a label, value, and note fallback. [S3][S4]

`MetricTileGrid` is used for current and historical published snapshots and for the feedback evidence picker. It iterates `snapshot.groups`, renders family headings, lays out normalized metrics, suppresses trend lines in dense mode, and emits a new selected event-ID array when a selectable metric is toggled. [S2][S5][S6]

The grid’s source type contains snapshot metadata plus `groups` and flat `metrics`. Each group carries `family`, `label`, `tone`, `hint`, and `metrics`. Each normalized metric carries display text, a family label, delta fields, trend points, `derived`, `uncataloged`, and nullable `eventId`. [S7]

## Finalized API

Two coordinated components keep the source data contracts honest while sharing a single visual language. `MetricSurface` is the one-item API. `MetricSurfaceGrid` is the snapshot API. A grid caller does not have to manufacture a one-item snapshot, and a single-card caller does not have to provide group metadata.

### `MetricSurface` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | — | Yes | Short metric label. It is rendered as the accessible name for the value group and may ellipsize visually. |
| `value` | `string \| number` | — | Yes | Already-formatted display value. Formatting and unit policy stay with the caller. |
| `note` | `string` | `undefined` | No | Secondary context. When omitted, the component renders the localized “evidence pending” fallback used by the bench card. |
| `tone` | `'accent' \| 'cool' \| 'ok' \| 'warn' \| 'danger' \| 'idle'` | `'idle'` | No | Semantic state family. `idle` replaces bench-web’s source-only `default` value and follows the roadmap enum. Tone is expressed through a non-text indicator so the primary value keeps the documented text contrast. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Roadmap-convention density. The exact spacing mapping waits for the spacing scale. |

`label`, `value`, and `note` come directly from `MetricCard`. The expanded `tone` enum and `size` are roadmap-convention-driven additions. [S1][S8]

### `MetricSurfaceGrid` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `snapshot` | `MetricSnapshot` | — | Yes | Normalized snapshot with family groups and metric rows. The component renders the supplied projection and performs no fetch or normalization. |
| `selectable` | `boolean` | `false` | No | Enables evidence selection for metrics with a non-null `eventId` that are not derived values. This is the existing feedback-picker behavior. |
| `selected` | `string[]` | `[]` | No | Selected metric event IDs. The component treats the array as controlled input. |
| `dense` | `boolean` | `false` | No | Compact content-web presentation. It narrows the tile minimum and suppresses sparklines, preserving the existing history and feedback uses. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Roadmap-convention density for the shared tile scale. `dense` remains a grid-specific compatibility control until the spacing scale can define the size mapping. |

`snapshot`, `selectable`, `selected`, and `dense` are all present in the current content API. `size` is roadmap-convention-driven. [S2][S5]

### Events

| Component | Name | Payload | When fired |
| --- | --- | --- | --- |
| `MetricSurface` | — | — | The one-item surface has no interactive state and emits no event. |
| `MetricSurfaceGrid` | `select` | `{ id: string; selected: boolean; selectedIds: string[] }` | A selectable, non-derived metric with an `eventId` is activated by click, Enter, or Space. `selectedIds` is the complete next controlled value. |

The verb event `select` replaces the source-only `update:selected` event in the shared contract. An app adapter can assign `selectedIds` to its existing form state during migration. Derived metrics and rows without an event ID remain informational and never emit `select`. [S2][S5]

### Slots

| Component | Name | Slot props | Purpose |
| --- | --- | --- | --- |
| `MetricSurface` | — | — | No source use requires a slot. |
| `MetricSurfaceGrid` | — | — | Snapshot rows and family headings remain projection-driven so every consumer receives the same metric semantics. |

## Token bindings

The bindings below use only names present in the 41-token draft. Dark mode comes from the token layer and is never implemented inside either metric component. [S5][S8][S9]

| Visual property | Token binding | Application |
| --- | --- | --- |
| Single-surface background | `card` | `MetricSurface` article background. |
| Single-surface border | `hairline-strong` | Bench card boundary. |
| Grid tile background | `card` | Each metric tile. |
| Grid tile border | `hairline` | Default tile boundary. |
| Selected tile background | `accent-bg`, `cool-bg`, `ok-bg`, `warn-bg`, `danger-bg`, or `idle-bg` according to the row tone | Selected state follows the metric family while remaining token-backed. |
| Selected or family indicator | `accent`, `cool`, `ok`, `warn`, `danger`, or `idle` according to the row tone | Border-left, family marker, and sparkline stroke. These colors are decorative indicators. |
| Family badge text | `ink` on the selected `*-bg`; `accent-ink` on `accent-bg` where the accent badge needs the dedicated accent pair | Keeps family labels readable while tone remains a decorative indicator. |
| Single-card tone indicator | `accent`, `cool`, `ok`, `warn`, `danger`, or `idle` according to `tone` | A non-text edge or marker for the one-item surface. |
| Primary value | `ink` | Single-card and tile values on `card`. |
| Label | `ink-2` | Metric and family labels. |
| Secondary note, family hint, and flat delta | `ink-3` | Supporting metadata and neutral change state. This unifies bench’s `ink-muted` usage with content’s existing `ink-3` surface. |
| Positive delta indicator | `ok` | Semantic up-state marker. |
| Negative delta indicator | `danger` | Semantic down-state marker. |
| Derived-value font | `f-sans` | Derived ratios keep a sans face, as in the content grid. |
| Primary value font | `f-display` | Operational value face. |
| Metadata and delta font | `f-mono` | Compact labels, notes, and delta values. |
| General fallback font | `f-sans` | Family headings and controls. |
| Label and note size | `text-caption` | Shared small-text baseline. |
| Primary body size | `text-body` | Default supporting text. |
| Section/family size | `text-section` | Family heading or large value fallback where the source used a larger display size. |
| Focus-visible indicator | `accent` | Selectable tile outline and any future metric action. |
| Uncatalogued or status flag background | `idle-bg` | The small native or derived marker background. |

The primary contrast pair is `ink` on `card`. Supporting text uses `ink-2` or `ink-3` on `card`. Accent emphasis uses `accent-ink` on `accent-bg` when an accent badge needs text, while tone colors remain non-text indicators. Positive and negative delta semantics use the existing `ok` and `danger` tokens and require the same token-table contrast review before release.

### Token gaps

- No spacing tokens exist for the source’s 6px, 7px, 9px, 10px, 11px, 12px, and 13px gaps and paddings.
- No radius token exists for the source’s 8px tile radius or pill-like status markers.
- No typography token matches the source’s 21px value or 17px dense value exactly. The shared component must use the nearest existing text token until a value scale is added.
- No motion token is needed by the current sources because the metric surfaces have no required transition.

## Per-app usage and differences

### bench-web `MetricCard`

The bench card is a fixed single article with a minimum height, label, value, and two-line note clamp. Its source token names use the bench `--color-*` and `--font-*` aliases. Tone affects the value color for `ok`, `warn`, and `danger`; omitted tone uses the source-only `default`. [S1][S3][S4]

`MetricSurface` keeps the one-item shape, note fallback, and semantic tone. It maps `default` to the roadmap’s `idle`, adds `accent` and `cool` to the allowed enum, and moves tone emphasis to a non-text indicator while the value remains `ink` on `card`. The token bridge handles bench’s alias rename during adoption.

### content-web `MetricTileGrid`

The content grid receives a normalized `MetricSnapshot`, groups rows by family, uses family tones for a badge and left border, renders a delta and optional sparkline, marks derived and uncatalogued rows, and turns eligible rows into buttons when `selectable` is true. It uses `selected` event IDs as controlled state and emits `update:selected`. Dense mode hides sparklines and reduces the grid’s minimum tile width and value size. [S2][S5][S7]

`MetricSurfaceGrid` keeps the snapshot input, controlled selection, derived-row exclusion, uncatalogued marker, dense behavior, and trend rule. It changes the event to `select` with an explicit item and next-state payload. Family tones remain visible on borders, markers, and sparklines, while family-label text uses the documented text/background pair. A thin app adapter can preserve the current `form.metricEventIds` assignment until callers migrate.

### Deliberately preserved differences

- A one-card caller does not construct a snapshot solely to render one value. The dedicated `MetricSurface` API preserves bench’s low-friction usage.
- A snapshot caller retains family grouping and normalized metric metadata. The grid does not flatten the data or repeat catalog logic.
- Content’s `dense` behavior remains available because it serves history and feedback sidebars. The shared `size` enum provides the future common density vocabulary.
- The grid has no generic item slot. A slot would allow each app to fork the metric semantics that the source currently centralizes in the projection and catalog.

## Accessibility

- `MetricSurface` is an informational article. The label, value, and note appear in reading order, and the note fallback remains meaningful when data is unavailable.
- A selectable grid row renders as a native button. It exposes `aria-pressed`, responds to Enter and Space, and emits `select` only for eligible event-backed observations.
- Derived and event-less rows stay non-interactive. Their labels include the existing “derived” or “native” marker, while the marker itself carries no information that is unavailable in text.
- Trend SVGs remain `aria-hidden="true"`; the displayed value and delta provide the readable representation.
- Every selectable tile receives a `:focus-visible` outline using `accent`, with a 2px outline and 2px offset. No focus state relies on color alone because the button state also exposes `aria-pressed`.
- The primary pair is `ink` on `card`. Labels and metadata use the token-backed `ink-2` or `ink-3` pairs. If `ok` or `danger` delta text fails the token-table contrast review on `card`, the component must keep the semantic direction in text and use `ink` for the text color while retaining the tone token on a non-text indicator.
- Metric surfaces have no Escape or focus-trap behavior because they are in-flow content.

## Open questions

1. The shared `select` event needs an app-adoption adapter or a coordinated caller migration from `update:selected`. The adapter shape should be agreed before the content feedback picker adopts the shared component.
2. `MetricSnapshot` and `NormalizedMetric` currently live in content-web’s workbench code. Decide whether the shared package owns a framework-neutral projection type or whether content-web supplies an adapter at the boundary.
3. The roadmap’s `size` enum is binding, while spacing and exact metric-value tokens are still absent. The final `sm`/`md`/`lg` geometry needs a token-layer decision.
4. The source uses `ok` and `danger` as delta text colors. The token table contains those semantic colors, but their body-text contrast on `card` still requires verification before release.
5. The bench note fallback is localized source text. Decide whether the shared component receives a localized fallback string through a future locale layer or keeps the existing app-language fallback during the first adoption.

## Source register

| ID | Source | Accessed |
| --- | --- | --- |
| [S1] | `bench-web/components/ui/MetricCard.vue` | 2026-11-28 |
| [S2] | `content-web/components/creation/MetricTileGrid.vue` | 2026-11-28 |
| [S3] | `bench-web/components/views/OperationsView.vue` | 2026-11-28 |
| [S4] | `bench-web/components/operations/TaskQualityPanel.vue` | 2026-11-28 |
| [S5] | `content-web/components/creation/FeedbackPanel.vue` | 2026-11-28 |
| [S6] | `content-web/components/creation/PublishedMetricsPanel.vue` | 2026-11-28 |
| [S7] | `content-web/workbench/published-metric-projections.ts` | 2026-11-28 |
| [S8] | `design-system/roadmap.md` | 2026-11-28 |
| [S9] | `design-system/tokens/tokens.json` and `design-system/tokens/rationale.md` | 2026-11-28 |
