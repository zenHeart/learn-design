# List & row surface

Status: draft specification, 2026-11-28.

## Purpose and boundary

`ListSurface` and `ListRow` provide the shared stacked-list frame and the row interaction surface. They cover item identity, supporting text, status text, density, current/active/selected state, separators, and the empty result contract.

They do not own domain sorting, filtering, pagination, media playback, resource inspection, quota calculation, or API loading. Those behaviors stay in the app composition that supplies the item model.

The shared item model is intentionally small so source-specific data can remain on the item without becoming a design-system dependency.

```ts
type Tone = 'accent' | 'cool' | 'ok' | 'warn' | 'danger' | 'idle'

interface ListItem {
  id: string
  label: string
  description?: string
  meta?: string
  status?: string
  tone?: Tone
  disabled?: boolean
}
```

`current` means the item is the current location or media item. `active` means the item is presently doing work or has an active runtime state. `selected` means the user has selected the item for a view or operation. The states may overlap and must not be collapsed into one visual class.

## Source evidence

The logical paths below match the inventory record. The summaries come from the Vue sources and the global styles rather than from the inventory alone. [S1][S2][S3][S4][S5][S6][S7][S8]

### bench-web

| Component and logical path | Today’s API | Today’s structure and styling |
| --- | --- | --- |
| `RuntimeSessionRow` — `bench-web/components/resources/RuntimeSessionRow.vue` | `session` required; `showProject?`; `hideMachine?`; emits `inspect(id)` | A full-width button with runtime signal, runtime/project identity, machine and task context, status, and chevron. Working, stale, error, and waiting states are class-driven. Rows use a 72px minimum height, a hairline bottom rule, `card` background, and `card-raised` hover. [S1] |
| `RuntimeProjectList` — `bench-web/components/resources/RuntimeProjectList.vue` | `projects` required; `columns` required; emits `project(id)` and `session(id)` | A project card contains a heading button, up to four `RuntimeSessionRow` children, and a footer button. The card uses a strong hairline boundary, the rows use separators, and the footer repeats the boundary. [S2] |
| `DeviceRuntimeList` — `bench-web/components/DeviceRuntimeList.vue` | `nodes` required | Renders an empty paragraph when no observations exist, then article rows with a bottom hairline, status text, details disclosure, and a collected-at timestamp. [S3] |
| `ProjectActivityList` — `bench-web/components/resources/ProjectActivityList.vue` | `groups`, `now`, `observed`, `repoError` required; emits `project(id)` | Groups projects into active and inactive sections. Cards use a strong hairline, a heat-colored left edge, a heat dot, metadata rows, and a footer hairline. The component keeps an error note above the groups. [S4] |
| `MachineRuntimeCard` — `bench-web/components/MachineRuntimeCard.vue` | `compact?` plus runtime, activity, and session data | Compact cards embed session rows, show an active or stale state, and use a 14-cell `heat-0` through `heat-4` strip. The source also has lane rows with dashed separators. [S5] |

Bench’s global `:focus-visible` rule uses the accent color with a 2px outline and 3px offset. The inventory records high use of `--color-hairline-strong`, `--color-hairline`, `--color-card`, `--color-ink-secondary`, and `--color-ink-muted`, plus the heat token usage in `MachineRuntimeCard` and `ProjectActivityList`. [S7][S8][S11]

### content-web

| Component and logical path | Today’s API | Today’s structure and styling |
| --- | --- | --- |
| `MusicQueueList` — `content-web/components/library/music/MusicQueueList.vue` | `items`, `currentId`, `playing`, `selectedId`, `coverOf` required; emits `play(index)` and `select(itemId)` | A semantic `ul` contains button rows with ordinal, cover or placeholder, title, pipeline/project description, status pills, and a playing/paused mark. Current rows use accent border and accent background. The queue uses a 2px gap and no separator line. `selectedId` is declared but is not currently applied to the row class. [S6] |
| `QuotaPoolList` — `content-web/components/ui/QuotaPoolList.vue` | `pools` required; `emptyText?` default `额度未知`; `compact?` default `false` | A read-only list of capacity pools has a label/value line, a 4px meter, optional metadata, and a text-only empty state. Compact mode reduces the inter-pool gap and hides metadata. [S9] |
| `TimelineItemCard` — `content-web/components/channel/TimelineItemCard.vue` | `item`, `selected`, `marked`, `selectable` required; emits `select()` and `mark()` | A timeline row is an `li` with a rail and an article card. The selected state changes the rail marker and card border/background treatment. The card footer uses a hairline separator. [S10] |

Content’s global `.card`, `.pill`, `.bar-track`, `.btn`, and `.box` classes use the unprefixed token aliases. The inventory records 190 `--hairline` uses, 142 `--ink-2` uses, 218 `--ink-3` uses, and repeated `--card` and `--card-raised` use. [S8][S11]

## Finalized API

### `ListSurface` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ListItem[]` | — | Yes | Items in display order. The caller owns sorting, filtering, and pagination. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Shared roadmap density. `sm` is the compact presentation used by `QuotaPoolList`. |
| `currentId` | `string \| null` | `null` | No | Item that represents the current location or current media item. The matching row receives `current=true`. |
| `activeIds` | `readonly string[]` | `[]` | No | Items with a live or working state. Multiple active rows are allowed for runtime lists. |
| `selectedId` | `string \| null` | `null` | No | User-selected item when the list has single selection. Multiple selection belongs to the parent model. |
| `separator` | `'hairline' \| 'none'` | `'hairline'` | No | Stacked-row separator. Use `none` for the queue/card pattern and `hairline` for session and observation rows. |
| `emptyText` | `string` | `'No items'` | No | Visible fallback when `items` is empty and the `empty` slot is absent. Apps localize the string. |
| `ariaLabel` | `string \| undefined` | `undefined` | No | Accessible name for the list when the surrounding heading does not label it. |

`size` is roadmap-convention-driven. `currentId`, `selectedId`, `emptyText`, and the compact distinction are source-driven by `MusicQueueList` and `QuotaPoolList`. `activeIds` resolves the multiple working rows present in bench runtime views. `separator` resolves the difference between `RuntimeSessionRow` and `MusicQueueList`. [S1][S5][S6][S9][S12]

### `ListSurface` events

| Name | Payload | When fired |
| --- | --- | --- |
| `select` | `{ item: ListItem; index: number }` | The primary row action is activated. The list does not emit for a disabled item. |
| `activate` | `{ item: ListItem; index: number }` | A secondary activation is requested, such as the media `play` action in `MusicQueueList`. The adapter may map this event to the app’s existing `play(index)` event. |

The verb `select` follows the roadmap. `activate` is the generic name for the source-specific `play` interaction. Bench’s `inspect`, project, and session events are adapter-level domain events and are not added to the shared surface. [S1][S2][S4][S6]

### `ListSurface` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `row` | `{ item: ListItem; index: number; current: boolean; active: boolean; selected: boolean; disabled: boolean }` | Replace the default row content while retaining shared state, density, separator, and keyboard behavior. |
| `empty` | `{ text: string }` | Replace the localized empty fallback. The slot content remains visible and is announced through the list’s empty-state container. |

### `ListRow` props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `item` | `ListItem` | — | Yes | Row data. The default rendering uses `label`, `description`, `meta`, `status`, and `tone`. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Row density. `ListSurface` passes its own `size` value. |
| `current` | `boolean` | `false` | No | Current item state. The row exposes `aria-current="true"` when this state is set. |
| `active` | `boolean` | `false` | No | Live or working state. This state is independent from `current` and `selected`. |
| `selected` | `boolean` | `false` | No | User selection state. A toggle-style row exposes `aria-pressed`; a parent-managed listbox may expose `aria-selected` on its option wrapper. |
| `disabled` | `boolean` | `item.disabled` or `false` | No | Prevents selection and activation while retaining readable content. |
| `separator` | `'hairline' \| 'none'` | `'hairline'` | No | Bottom rule for this row when it is rendered outside `ListSurface`. |

### `ListRow` events

| Name | Payload | When fired |
| --- | --- | --- |
| `select` | `{ item: ListItem }` | The primary row button is clicked or activated by keyboard. |
| `activate` | `{ item: ListItem }` | A secondary action is requested, such as double-click play. |

### `ListRow` slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `leading` | `{ item: ListItem; current: boolean; active: boolean; selected: boolean }` | Runtime signal, ordinal, cover, avatar, or another leading marker. |
| `default` | `{ item: ListItem }` | Main label and description block. When absent, the row uses the item’s text fields. |
| `meta` | `{ item: ListItem }` | Status, project, machine, or other trailing metadata. |
| `trailing` | `{ item: ListItem; current: boolean; active: boolean; selected: boolean }` | Chevron, playback mark, action affordance, or other trailing indicator. |

## Token bindings

All color and font bindings use names present in `design-system/tokens/tokens.json`. Bench’s `--color-*` and content’s unprefixed names are aliases to these unified names during migration. Dark mode is inherited from the token layer. [S7][S8][S11][S12][S13][S14]

| Visual property | Token binding | Application |
| --- | --- | --- |
| Default row/list surface | `card` | Interactive and read-only rows. |
| Row hover surface | `card-raised` | Pointer hover and equivalent non-focus pointer feedback. |
| Separator | `hairline` | Default bottom rule between stacked rows. |
| Strong selected/current boundary | `hairline-strong` or `accent` | Neutral boundaries use `hairline-strong`; current or selected queue rows use `accent`. |
| Selected/current background | `accent-bg` | Music queue current row and the shared selected row state. |
| Selected/current text | `accent-ink` | Text that sits on `accent-bg`. |
| Primary label | `ink` | Row title or runtime identity. |
| Description and status text | `ink-2` | Supporting text on `card`. |
| Tertiary metadata and empty fallback | `ink-3` | Machine, project, ordinal, and unknown-state text. |
| Working status | `ok` | Status indicator or non-text state marker. |
| Waiting status | `warn` | Status indicator or non-text state marker. |
| Error status | `danger` | Status indicator or non-text state marker. |
| Idle status background | `idle-bg` | Neutral status pill or placeholder treatment. |
| Cool, ok, warn, and danger status backgrounds | `cool-bg`, `ok-bg`, `warn-bg`, `danger-bg` | Optional status chip backgrounds supplied by a row slot. |
| Main sans font | `f-sans` | Default row text. |
| Compact metadata font | `f-mono` | Ordinals, compact status, and machine-like identifiers where the source uses mono. |
| Primary row text size | `text-body` | Default label baseline. |
| Supporting row text size | `text-caption` | Description, status, and metadata baseline. |
| Section or grouped-list heading | `text-section` | Optional group heading supplied by a parent. |
| Focus-visible indicator | `accent` | Interactive row outline. |

The guaranteed text pair for a plain row is `ink` on `card`. Selected text uses `accent-ink` on `accent-bg`. Tone colors are used for status indicators and status backgrounds, not as a replacement for the primary readable label.

### Token gaps

The spacing, radius, and motion gaps below are recorded in the roadmap and token rationale. [S12][S14]

- No spacing tokens exist for the source row paddings, queue gap, metadata gap, or compact inter-item gap. The component may keep layout literals until the spacing scale is designed.
- No radius tokens exist for queue rows, covers, status markers, or project cards. The shared component must not create a new global radius token in this specification.
- No motion token exists for the source hover or meter transitions. The list has no required motion and should remain static for the first extraction.
- The source distinguishes an “empty because no data” message from a “loading” or “error” notice, but no loading/error state token is needed by the visual list contract. Parent status content remains outside the list.

## Per-app usage and differences

### bench-web

`RuntimeSessionRow` is the primary adoption target. Its `session` object remains app-owned and is projected into `ListItem` fields by the adapter. `showProject` and `hideMachine` become choices in the `leading`, `default`, and `meta` slots. The `inspect(id)` event maps to `select({ item })`, with the resource route or dialog decision kept in the parent. [S1]

`RuntimeProjectList` keeps its project card, heading button, four-row limit, and footer action. Only the nested session rows adopt `ListRow`. `ProjectActivityList` remains a card grid because its project cards carry heat, links, and multi-column metadata that are outside a stacked list. `DeviceRuntimeList` can adopt `ListSurface` for its observation rows after its details disclosure is supplied through `trailing` or `row`. [S2][S3][S4]

Working and stale runtime classes become `active` and an app-owned state marker. `active` does not imply `current`, and stale opacity remains an app-level evidence treatment until a dedicated state contract exists.

### content-web

`MusicQueueList` maps `items` to `ListItem`, maps `currentId` to `currentId`, maps `selectedId` to `selectedId`, and maps its `play(index)` event to `activate`. `playing` remains a slot-level media detail for the trailing mark. `coverOf` remains an app adapter function that supplies the `leading` slot. The current 2px gap and no-separator presentation becomes `separator="none"`, while the active row keeps `accent` and `accent-bg`. [S6]

The source declares `selectedId` but does not currently apply it to a class. The shared contract makes selected state explicit so the caller can use it without confusing selection with playback currentness. That resolves the source omission without changing current playback semantics.

`QuotaPoolList` maps `compact` to `size="sm"`, supplies the label/value and meter through `default` and `meta`, and uses the shared empty slot or `emptyText`. Its 4px meter remains the `Meter` primitive from `primitives-display.md`. [S9]

`TimelineItemCard` remains a timeline-specific composite. Its selected card and rail are not replaced by `ListRow` because the time rail and evidence card are structural content, not a simple row. [S10]

### Deliberately preserved differences

- Queue rows remain button rows with a no-separator treatment because the source uses a 2px rhythm and active border rather than hairline dividers.
- Runtime rows remain full-width, keyboard-activatable rows with a chevron and a hairline separator because the source uses them as inspection targets.
- Quota rows remain read-only. The list does not invent a selection or click event when the source has none.
- Domain-specific display functions such as `coverOf`, `formatPoolRemaining`, and `quotaWindowLabel` stay in app adapters.

## Accessibility

- A list renders as a semantic `ul` or `ol` with `li` rows by default. A caller can provide `ariaLabel` when no visible heading labels it.
- Interactive rows use a native button. `select` is available through click, Enter, and Space. `activate` must not be the only path to the primary content.
- `current` exposes `aria-current="true"`. A toggle-style `selected` row exposes `aria-pressed`; a parent-managed listbox may expose `aria-selected` on its option wrapper. The shared row does not invent listbox semantics around a native button.
- Disabled items remain perceivable and expose the native disabled state on their button. They do not emit `select` or `activate`.
- An empty list renders the visible `emptyText` or slot content in a status container. Loading, error, and retry messaging remain parent-owned so an empty result is not confused with a failed request.
- Focus-visible treatment uses a 2px `accent` outline with a 2px or 3px offset consistent with the source global rules. It must remain visible on `card`, `card-raised`, and `accent-bg` states.
- Labels use `ink` on `card`, and selected labels use `accent-ink` on `accent-bg`. Status color is accompanied by text and never carries the only state signal.

## Open questions

1. `MusicQueueList` currently declares `selectedId` without rendering a selected state. Adoption should confirm whether its owner wants single selection, playback currentness, or both before wiring the adapter.
2. Bench’s `inspect`, project, and session events carry domain routing decisions. The first adoption needs an agreed adapter convention for mapping them to `select` and `activate` without losing the original target kind.
3. The source lists mix semantic `ul` lists, card grids, and article collections. The shared package should confirm whether `ListSurface` always owns list semantics or permits a `div` presentation for quota-style read-only rows.
4. Spacing and radius tokens are absent. The exact `sm` compact geometry and the 72px bench row minimum remain provisional until those token layers land. [S12][S14]
5. The empty fallback is localized in both apps. Decide whether the first shared package receives localized `emptyText` from every caller or introduces a locale service later.

## Source register

| ID | Source | Accessed |
| --- | --- | --- |
| [S1] | `bench-web/components/resources/RuntimeSessionRow.vue` | 2026-11-28 |
| [S2] | `bench-web/components/resources/RuntimeProjectList.vue` | 2026-11-28 |
| [S3] | `bench-web/components/DeviceRuntimeList.vue` | 2026-11-28 |
| [S4] | `bench-web/components/resources/ProjectActivityList.vue` | 2026-11-28 |
| [S5] | `bench-web/components/MachineRuntimeCard.vue` | 2026-11-28 |
| [S6] | `content-web/components/library/music/MusicQueueList.vue` | 2026-11-28 |
| [S7] | `design-system/inventory/components.json` | 2026-11-28 |
| [S8] | `design-system/inventory/variables.json` | 2026-11-28 |
| [S9] | `content-web/components/ui/QuotaPoolList.vue` | 2026-11-28 |
| [S10] | `content-web/components/channel/TimelineItemCard.vue` | 2026-11-28 |
| [S11] | `content-web/styles.css` and `bench-web/styles.css` | 2026-11-28 |
| [S12] | `design-system/roadmap.md` | 2026-11-28 |
| [S13] | `design-system/tokens/tokens.json` | 2026-11-28 |
| [S14] | `design-system/tokens/rationale.md` | 2026-11-28 |
