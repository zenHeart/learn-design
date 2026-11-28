# Navigation primitives

Status: draft specification, 2026-11-28.

## Purpose and boundary

The shared navigation primitive renders a flat link list or a grouped tree from one item model. It owns item identity, the single active selection, optional nesting, expansion state, optional search, keyboard behavior, and state styling. A flat list is a tree whose items have no children. A document catalogue and a searchable resource tree use the same contract.

It does not own routing, document loading, provider or workflow data shaping, mobile drawer state, creation actions, workspace identity, or domain-specific diagnostic metadata. Apps adapt their domain records to the item model and keep those surrounding concerns in their own components.

The canonical selection prop is `selectedId`. It represents the one active item whether the source calls that value `activeName`, `activeSlug`, `selectedGroupId`, or `selectedChildId`. A group can be selected only when `groupSelectable` is true. Otherwise the selected item is a leaf.

### Item model

```ts
type NavigationTone = 'accent' | 'cool' | 'ok' | 'warn' | 'danger' | 'idle'

type NavigationItem = {
  id: string
  label: string
  href?: string
  icon?: string
  description?: string
  searchText?: readonly string[]
  disabled?: boolean
  tone?: NavigationTone
  children?: readonly NavigationItem[]
}
```

`id` is stable across renders and is the only identity used by selection and expansion. `href` is an optional route supplied by the app adapter. `description` and `searchText` cover the document and resource search fields without making the primitive aware of their source records. `icon`, `disabled`, and `tone` cover the existing group and state markers. `children` gives a group its nesting. Domain-specific progress bars, badges, node targets, and timestamps remain app metadata rendered through the optional `item` slot.

### Core and optional behavior

The core contract is an item collection, one `selectedId`, and `select`. It is enough for `NavList` and a document link list, and it keeps route selection independent from domain records. Nesting and expansion are optional capabilities enabled only when an item has children. Search is optional because the flat shell navigation has no search need, while documents and resource trees do. A supplied `query` plus the `search` event makes the search state controllable without forcing that state on simple lists. The item slot is optional because the default label/icon rendering covers ordinary links; it exists for content diagnostics that carry metadata beyond a label. These optional capabilities share the same item IDs and selection event rather than introducing a second navigation component or a second active-state model.

## Source components

The logical paths match `design-system/inventory/components.json`. Props, emits, and slots below are taken from the Vue sources. [S1][S2][S3][S4][S5][S6]

| App | Component and logical path | Today’s props | Today’s emits | Today’s slots |
| --- | --- | --- | --- | --- |
| bench-web | `NavList` — `bench-web/components/shell/NavList.vue` | `items: ReadonlyArray<{ name; path; label; icon? }>`; `activeName: string \| symbol \| null \| undefined` | `navigate` with no payload after a `RouterLink` click | None [S1] |
| bench-web | `DocsNavigation` — `bench-web/components/docs/DocsNavigation.vue` | `documents: readonly BenchDocument[]`; `activeSlug: string`; named `query` model with default `''` | `navigate` with no payload after a document link click | None [S2] |
| content-web | `ResourceTreeNavigator` — `content-web/components/ui/ResourceTreeNavigator.vue` | `groups: ResourceTreeGroup[]`; `selectedGroupId?`; `selectedChildId?`; `alwaysShowChildren?`; `collapseOtherGroups?`; `collapsibleGroups?`; `groupSelectable?`; `searchable?`; `searchPlaceholder?` | `select({ groupId, childId, nodeId?, t? })`; `selectGroup({ groupId })` | None [S3] |
| content-web | `AssetNavigator` — `content-web/components/assets/AssetNavigator.vue` | `assets: AssetFamily[]`; `selectedAssetId?` | `select(assetId: string)` | None. It adapts assets to `ResourceTreeNavigator` with `alwaysShowChildren` [S4] |
| content-web | `CapabilityNavigator` — `content-web/components/capability/CapabilityNavigator.vue` | `config: WorkbenchConfigLike`; `selectedProvider?`; `selectedAccountId?` | `select({ provider, accountId, channelId })` | None. It adapts provider and account records to `ResourceTreeNavigator` [S5] |
| content-web | `CreationNavigator` — `content-web/components/creation/CreationNavigator.vue` | `selectedWorkflowId?`; `selectedProjectId: string \| null?`; `dashboard: Dashboard`; `loading?` | `select({ workflowId, projectId, nodeId?, t? })`; `selectWorkflow({ workflowId })`; `create` with no payload | None. It adds create, deprecated-workflow, workspace, and loading UI around `ResourceTreeNavigator` [S6] |

`NavList` and `DocsNavigation` use router links and close a mobile navigation surface through `navigate`. `DocsNavigation` groups records from a fixed catalogue and searches title, description, path, and source. [S1][S2]

`ResourceTreeNavigator` is the current tree implementation. It derives whether children are visible, keeps a manually collapsed group, resets that collapse when the selected group or child changes, searches across groups, selects the first match on Enter, clears search on Escape, and emits separate group and child events. Its child metadata includes ordinal values, status segments, badges, state dots, and summaries. [S3]

`AssetNavigator` uses the tree for asset-kind groups and always displays children. `CapabilityNavigator` uses provider groups and account leaves, then translates a selected account to provider, account, and channel identifiers. `CreationNavigator` uses workflow groups and project leaves, adds project ordinals and node-status metadata, and enables group selection, selected-group collapsing, and search. [S4][S5][S6]

## Finalized API

The component is named `Navigation`. It renders native links for items with `href` and native buttons for items without one. The router adapter owns the actual `RouterLink` or equivalent navigation component and passes the route as `href` or through the `item` slot.

### Props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly NavigationItem[]` | — | Yes | Flat or nested items. The primitive does not fetch or group records. This replaces the separate `items`, `documents`, and `groups` input shapes. |
| `selectedId` | `string \| undefined` | `undefined` | No | The one active item. A selected route item uses `aria-current="page"`; a selected non-route item uses `aria-current="true"`. This resolves the bench active values and content parent/child pair into one state. |
| `expandedIds` | `readonly string[] \| undefined` | `undefined` | No | Controlled set of expanded group IDs. When supplied, the parent owns expansion and updates it after `expand`. This is a roadmap-convention-driven controlled contract because no source currently exposes controlled expansion. |
| `alwaysShowChildren` | `boolean` | `false` | No | Shows a group’s children whenever it has at least one child. It covers `AssetNavigator` and the explicit workflow choice where a single child remains visible. |
| `collapseOtherGroups` | `boolean` | `false` | No | When true and expansion is not controlled, only the selected item’s group is expanded. It covers the creation workbench’s selected-workflow context. |
| `collapsibleGroups` | `boolean` | `false` | No | Allows a group header to toggle its own children without changing `selectedId`. It covers the creation and workflow tree behavior. |
| `groupSelectable` | `boolean` | `false` | No | Allows a group item to be selected. When false, selecting a group chooses its first child, matching provider and asset adapters. |
| `searchable` | `boolean` | `false` | No | Adds the optional search control. Search matches `label`, `description`, and `searchText`, expands matching groups, and leaves the selected item controlled by `selectedId`. |
| `searchPlaceholder` | `string \| undefined` | `undefined` | No | Localized placeholder and accessible label for the search control. The source supplies a document-specific or resource-specific string. |
| `query` | `string \| undefined` | `undefined` | No | Optional controlled search query. It maps DocsNavigation’s named `query` model. When omitted, the primitive keeps the query internally. |
| `ariaLabel` | `string \| undefined` | `undefined` | No | Accessible name for the navigation landmark. The caller supplies the localized name or labels the instance externally. This is accessibility-driven because `NavList` has no landmark while `DocsNavigation` and the tree use different labels. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Roadmap-convention density. Exact geometry waits for a spacing scale. |

When `expandedIds` is omitted, child visibility follows this order. Search expands every group containing a match. `collapseOtherGroups` expands only the selected group. `alwaysShowChildren` expands every non-empty group. Otherwise a group with more than one child expands, matching the current resource-tree default. `collapsibleGroups` can hide the currently expanded group. An empty group remains disabled unless `groupSelectable` is true.

`item.tone` accepts only the roadmap enum. Content’s current `ResourceTone` also contains `muted`; adapters map that neutral marker to `idle` because `muted` is not a permitted shared value. The `tone` value is a marker treatment and never replaces the text contrast pair.

### Events

| Name | Payload | When fired |
| --- | --- | --- |
| `select` | `{ id: string; parentId?: string; path: readonly string[] }` | A link, group button, or leaf button is activated. The payload identifies the one item and its ancestor path. The parent maps it to a route, provider/account/channel tuple, or workflow/project/node tuple. |
| `expand` | `{ id: string; expanded: boolean; expandedIds: readonly string[] }` | A collapsible group changes expansion. The event is also the update path for controlled `expandedIds`. This replaces the tree’s internal collapse ref with a documented contract. |
| `navigate` | `{ id: string; href: string }` | An item with `href` is activated after `select`. Bench uses this event to close its mobile drawer. It is intentionally separate from `select` so route navigation and selection remain independently adaptable. |
| `search` | `{ query: string; matchCount: number }` | The search input changes or is cleared. This verb event replaces the DocsNavigation `update:query` model event while keeping the query controlled when the parent supplies `query`. |

There is no `selectGroup` event. A group is an ordinary item in the single selection model when `groupSelectable` is true. The content creation adapter maps a selected group ID to its existing `selectWorkflow` domain event. There is no `update:selected` event because `selectedId` remains controlled input and `select` is the verb event.

### Slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `item` | `{ item: NavigationItem; active: boolean; expanded: boolean; level: number }` | Optional custom item content for source-specific metadata such as project status segments, badges, node targets, document path text, or provider icons. The default renders `icon`, `label`, and the supported item metadata. This extension is roadmap-convention-driven so the core item model stays domain-neutral. |

There is no header, footer, or search slot. The source components do not expose those slots, and the surrounding app owns document headings, counts, create controls, and workspace identity.

## Token bindings

The bindings use only tokens present in `design-system/tokens/tokens.json`. Dark mode is inherited from the token layer. The primitive does not inspect `prefers-color-scheme` and does not add a `.dark` branch. [S7][S8][S9]

| Visual property | Token binding | Application |
| --- | --- | --- |
| Navigation host surface | `card` | The Docs host and any app-owned navigation surface. The core list/tree does not force a fill when it is placed on an existing surface. |
| Default item label and group text | `ink` | Primary item and group labels. |
| Secondary item text, descriptions, and route metadata | `ink-2` | Supporting labels and descriptions. |
| Tertiary metadata, counts, ordinals, and search result status | `ink-3` | Low-emphasis metadata. `ink-muted` is available for bench-only legacy copy but the shared primitive uses `ink-3` for one cross-app neutral level. |
| Default icon | `ink-2` | Icons inherit this color unless an item slot supplies its own token-backed icon. |
| Default item background | `card` | The item remains on the host surface. |
| Hover or keyboard-highlight background | `card-raised` | The item highlight and search result row. |
| Selected item background | `accent-bg` | The single active treatment for route and non-route items. |
| Selected item text | `accent-ink` | Label and route text on `accent-bg`. |
| Selected item marker or border | `accent` | Left rule, outline, or equivalent active marker. |
| Group and count boundary | `hairline-strong` | Count badges and any structural group rule. |
| Disabled item text | `ink-3` | Empty groups and disabled items. Disabled state also uses the native `disabled` attribute for buttons. |
| Search field background | `page` | Search input inside a card or tree host. |
| Search field border | `hairline-strong` | Resting search field boundary. |
| Search focus border and focus-visible indicator | `accent` | Search field focus and item focus-visible outlines. |
| Search focus halo or match emphasis | `accent-bg` | The non-text focus halo and optional match background. Match text uses `accent-ink` only when it is placed on `accent-bg`. |
| Tone marker | `accent`, `cool`, `ok`, `warn`, `danger`, or `idle` | Small non-text state markers, progress segments, and dots. Tone markers never carry the only meaning. |
| Tone marker background | `accent-bg`, `cool-bg`, `ok-bg`, `warn-bg`, `danger-bg`, or `idle-bg` | Optional marker backing. Marker labels remain `ink` on their host surface unless the item slot uses the documented `accent-ink`/`accent-bg` pair. |
| Item and group font | `f-sans` | Default navigation typography. |
| Route, ordinal, count, and search metadata font | `f-mono` | Compact metadata and numeric scan aids. |
| Body item size | `text-body` | Default label and search input size. |
| Supporting metadata size | `text-caption` | Descriptions, counts, and route metadata. |
| Group heading size | `text-section` | Group heading fallback when the app does not supply its own heading hierarchy. |

The contrast pairs used by the primitive are `ink` on `card` or `page`, `ink-2` on `card` or `page`, `accent-ink` on `accent-bg`, and `accent` for non-text focus or marker treatment. Tone colors remain non-text indicators. The app must keep a status word or accessible label beside any tone marker.

### Token gaps

- No spacing token exists for the current 5px–22px row gaps, paddings, and search offsets. Those layout values remain implementation-level until the spacing scale is defined.
- No radius token exists for the current 2px–9px row controls or the circular document count. The shared implementation cannot claim a token-backed radius yet.
- No motion token exists for expansion or search transitions. The first implementation should avoid a transition until motion tokens are defined and must still honor `prefers-reduced-motion`.
- No dedicated `cool-ink`, `ok-ink`, `warn-ink`, `danger-ink`, or `idle-ink` token exists. The shared primitive therefore keeps tone colors on non-text markers and uses the documented ink pairs for text.
- No common typography token matches the Docs source’s 8.5px–20px metadata and title values. The shared implementation uses the nearest existing type token or leaves host-specific heading typography outside the primitive until the type scale is expanded.

## Per-app usage and differences

### bench-web

`NavList` is a flat list of `RouterLink` items. It receives `activeName`, marks the active link with `aria-current="page"`, and emits `navigate` so the mobile drawer can close after a click. Its icon is optional and its label is the primary text. [S1]

`DocsNavigation` is a grouped document list. It keeps a named query model, filters title, description, path, and source, reports a live result count, preserves the current route query when it builds a document link, and emits the same drawer-closing `navigate` event. Its heading, count, empty state, and document-path line remain host content. [S2]

The shared adapter maps `name` or `slug` to `id`, `path` or route to `href`, and document fields to `description` and `searchText`. It uses `selectedId` for both active values and maps the existing named `query` model to `query` plus the `search` event. The mobile drawer still owns closing and listens to `navigate`. The docs host keeps its heading, result wording, route-query preservation, and empty-state copy because those are app composition and localization decisions.

### content-web

`ResourceTreeNavigator` is the source of the nested behavior. Its group and child IDs become one item tree, its two selected IDs become one `selectedId`, and its `select` payload is adapted from the shared item path. `alwaysShowChildren`, `collapseOtherGroups`, `collapsibleGroups`, `groupSelectable`, `searchable`, and `searchPlaceholder` remain available because each is exercised by a current navigator adapter. [S3]

`AssetNavigator` keeps always-visible asset-kind children. `CapabilityNavigator` keeps provider-to-account grouping and maps the selected account to its channel ID in the adapter. `CreationNavigator` keeps workflow/project grouping, project ordinals, status metadata, selected-workflow collapse, manual collapse, group selection, and search. The `item` slot carries its provider icon and project diagnostic metadata, while the create button, deprecated toggle, workspace identity, and loading status remain outside `Navigation`. [S4][S5][S6]

The shared spec deliberately preserves the app-specific domain payloads. A selection can carry the item path, while provider/channel IDs and workflow node timestamps are resolved by the app adapter. The shared primitive does not reproduce `ResourceTreeNavigator`’s domain-specific `ResourceTreeChildMeta` type or its provider icon implementation.

## Accessibility

- Render one `nav` landmark per navigation instance and give it `ariaLabel` or an external accessible label. Do not create nested landmarks for each group.
- Use `aria-current="page"` on the selected item when it has `href`. Use `aria-current="true"` for a selected item represented by a button. Keep the selection state in the DOM and in the `select` payload.
- Group controls expose `aria-expanded` when they have children and `collapsibleGroups` is enabled. Child rows use `aria-level`, `aria-setsize`, and `aria-posinset` when the tree view is rendered. Empty non-selectable groups use `disabled` and expose their description as a title or accessible description.
- Flat links follow native Tab order. A nested navigation uses a roving tabindex over visible group and child rows. Arrow Down and Arrow Up move to the next or previous visible row. Arrow Right expands a collapsed group or moves to its first child. Arrow Left collapses an expanded group or moves to its parent. Home and End move to the first and last visible row. Enter and Space select the focused row. Escape clears the search query when search is active. Roving tabindex prevents a long resource tree from adding every hidden row to the page Tab sequence while preserving direct arrow-key traversal.
- Search is a labeled `type="search"` control. Its result count is exposed through `aria-live="polite"`. Enter selects the first match and Escape clears the query, matching the resource tree behavior. Search filtering never changes the controlled `selectedId` without `select`.
- Every focusable row, link, group control, and search control has a `:focus-visible` outline using `accent`, with a 2px outline and 2px offset. Focus cannot rely on the selected background alone.
- Tone markers have accessible labels or adjacent status text. The marker is never the only status channel. `muted` source values are presented as `idle` and remain text-readable.
- Contrast uses only the documented token pairs. Primary and secondary text use `ink` or `ink-2` on `card` or `page`. Selected text uses `accent-ink` on `accent-bg`. Focus and non-text markers use `accent` or the item tone token.

## Open questions

1. The source tree owns expansion internally, while the finalized API adds controlled `expandedIds` and `expand`. Adoption must choose whether the first migration is uncontrolled compatibility or a parent-controlled state adapter.
2. Bench routes are `RouterLink` objects in one source and strings in another. The shared primitive currently accepts a normalized `href`; the router adapter contract needs to define how named routes and preserved query objects are serialized.
3. Creation metadata includes interactive node targets and timestamps. The `item` slot preserves that behavior, but the shared package should decide whether a later marker subcomponent deserves a formal payload type.
4. Content’s `muted` tone is not in the roadmap enum. The current spec maps it to `idle`; confirm that the neutral semantic remains correct for all creation statuses before adoption.
5. Spacing, radius, motion, and the exact metadata type scale are absent from the token draft. Their eventual tokens may change the `sm`/`md`/`lg` geometry and the host-owned Docs heading treatment.

## Source register

| ID | Source | Accessed |
| --- | --- | --- |
| [S1] | `bench-web/components/shell/NavList.vue` | 2026-11-28 |
| [S2] | `bench-web/components/docs/DocsNavigation.vue` | 2026-11-28 |
| [S3] | `content-web/components/ui/ResourceTreeNavigator.vue` | 2026-11-28 |
| [S4] | `content-web/components/assets/AssetNavigator.vue` | 2026-11-28 |
| [S5] | `content-web/components/capability/CapabilityNavigator.vue` | 2026-11-28 |
| [S6] | `content-web/components/creation/CreationNavigator.vue` | 2026-11-28 |
| [S7] | `design-system/roadmap.md` | 2026-11-28 |
| [S8] | `design-system/tokens/tokens.json` | 2026-11-28 |
| [S9] | `design-system/tokens/rationale.md` | 2026-11-28 |
