# Panel / Drawer shell

Status: draft specification, 2026-11-28.

## Purpose and boundary

`PanelShell` is the shared L2 surface for an edge drawer or an inline secondary panel. It owns the surface frame, optional header, close affordance, body scrolling, controlled visibility, and drawer dismissal behavior. The public `width` prop replaces the current private `--drawer-width` style variable.

Provider editing, workflow creation, workflow maturity actions, loading, saving, and error handling stay in app-owned slot content. The shell carries no provider or workflow data and emits no domain mutation event.

## Source components

The logical paths below match the inventory record. The source summaries come from the Vue files themselves, with `WorkbenchDrawer` included as the local dependency used by the content drawer. [S1][S2][S3][S4][S8]

| App | Component and logical path | Today’s props | Today’s emits | Today’s slots |
| --- | --- | --- | --- | --- |
| bench-web | `SideDrawer` — `bench-web/components/ui/SideDrawer.vue` | `title: string`; `width?: string`; `open` is a required `v-model` model created with `defineModel` | Implicit `update:open` from `defineModel`; the component closes the native dialog from the close button, `cancel`, `close`, and backdrop pointer handling | Default slot for the scrollable body; header is fixed inside the component [S1] |
| content-web | `ProviderManagementDrawer` — `content-web/components/capability/ProviderManagementDrawer.vue` | `open: boolean` | `close`; `changed` after a successful provider or account mutation | No external slots. It passes a `header` slot to its internal `WorkbenchDrawer` and supplies the management body as the default slot [S2] |
| content-web | `WorkflowSidePanel` — `content-web/components/creation/WorkflowSidePanel.vue` | `mode: 'nodes' \| 'create' \| 'maturity'`; `workflow: WorkflowSummary`; `projectDraft: { title: string; portValues: Record<string, string> }`; `projectInputPorts: Array<{ id: string; label: string; type: string }>`; `busy: boolean` | `create-project`; `set-stage(stage: string)`; `deprecate`; `delete` | None. The component renders an inline `<article>` and owns its section markup [S3] |
| content-web dependency | `WorkbenchDrawer` — `content-web/components/ui/WorkbenchDrawer.vue` | `open: boolean`; `side: 'left' \| 'right'` default `left`; `label: string`; `wide?: boolean` default `false`; `underTopbar?: boolean` default `false` | `close` | `header` and default body slots [S4] |

`SideDrawer` is used with `v-model:open` for right-side execution and decision drawers. Its callers pass a title and body content, while the optional width is resolved through an inline `--drawer-width` value. [S1][S8]

`ProviderManagementDrawer` passes `open` to a right-side `WorkbenchDrawer`, closes through the shell’s `close` event, and keeps `changed` as a wrapper-level event for its successful API mutations. Its header slot contains an eyebrow and a display title. [S2]

`WorkflowSidePanel` is selected beside the workflow node editor on desktop and mobile. Its `mode`, `workflow`, draft, input-port, and busy props, together with its five domain events, remain app-owned content when the shared shell is adopted. [S3]

## Finalized API

The component name is `PanelShell`. `variant="drawer"` renders the edge drawer behavior. `variant="inline"` renders the same body and optional header structure inside an already allocated panel column, with no backdrop or modal focus trap. The inline variant lets the workflow panel share shell chrome without forcing drawer semantics.

### Props

| Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | — | Yes | Controlled visibility for both variants. The inline workflow adoption passes `true` while its parent decides which panel is present. |
| `variant` | `'drawer' \| 'inline'` | `'drawer'` | No | Selects edge-drawer or in-flow panel behavior. This resolves the drawer versus `WorkflowSidePanel` structural difference. |
| `title` | `string` | — | Yes | Accessible name and default visible heading for the shell. A custom `header` slot can provide the visible hierarchy while `title` remains the accessible fallback. |
| `side` | `'left' \| 'right'` | `'right'` | No | Drawer edge. It covers the existing right-side drawers and the left-side navigation capability in `WorkbenchDrawer`. Ignored for `inline`. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Roadmap-convention density/width preset. The initial layout presets are `sm` 320px, `md` 560px, and `lg` 620px, matching widths already present in the two local drawer implementations. Presets are clamped to the viewport, and `width` takes precedence. |
| `width` | `string` | `undefined` | No | Explicit drawer width as a CSS `<length>` or CSS width expression. It replaces the local runtime-variable pattern. The implementation may set an internal `--drawer-width`, but callers use this prop and never set that variable directly. The rendered panel remains viewport-safe and ignores this prop for `inline`. |

`size` is included because the roadmap makes the enum a shared interface convention. Its spacing and width values remain layout literals until a spacing scale exists. [S5]

### Events

| Name | Payload | When fired |
| --- | --- | --- |
| `close` | `void` | A visible drawer is dismissed by its close button, Escape, or a pointer on the backdrop. The parent owns the `open` state and sets it to `false`. The inline variant does not synthesize a close event. |

The shell deliberately uses the verb event `close`. The bench `update:open` model event is an implementation detail of the local component and is replaced during adoption. `changed` stays on `ProviderManagementDrawer` because it describes a successful domain mutation rather than shell dismissal. [S1][S2][S5]

### Slots

| Name | Slot props | Purpose |
| --- | --- | --- |
| `header` | `{ title: string }` | Optional custom heading hierarchy, eyebrow, or contextual controls. When omitted, the shell renders the `title` as its heading. |
| `default` | `{}` | Scrollable panel body. Provider management, workflow content, and bench detail content render here. |

There is no footer or close-control slot because neither source component needs one. The shell keeps one consistent accessible close button.

## Token bindings

Every color and font binding uses a token in `design-system/tokens/tokens.json`. The token names below are the unified names, with light and dark values inherited from the token layer. `PanelShell` contains no scheme detection or dark-mode branch. [S5][S6][S7]

| Visual property | Token binding | Application |
| --- | --- | --- |
| Drawer surface background | `card` | The modal drawer surface. |
| Inline shell background | `card` when the shell paints a surface; otherwise no paint so an existing parent surface can remain visible | Preserves the workflow split-pane context while allowing a card-backed inline adoption. |
| Panel and body text | `ink` | Default title and body foreground. |
| Header separator | `hairline` | One-pixel rule below the header. |
| Drawer edge border | `hairline-strong` | Right or left edge rule. |
| Close button background | `card` | Keeps the control on the same surface. |
| Close button border | `hairline-strong` | Visible control boundary. |
| Close button default ink | `ink-2` | Secondary control label/icon color. |
| Close button hover/focused ink | `ink` | Stronger state within the same card surface. |
| Focus-visible indicator | `accent` | Outline color for the close button and any focusable slotted control. |
| Default shell font | `f-sans` | Header and body fallback font. |
| Default title size | `text-body` | Header title size before a custom header slot takes over. |

Contrast pairs used by the shell are `ink` on `card` for title and body, `ink-2` on `card` for the close control’s resting state, and `accent` as the focus indicator. The implementation must keep any slotted status content on the token pairs defined by its own component contract.

### Token gaps

- No backdrop color or opacity token exists. The source drawers use different raw black overlays, so the shared implementation needs a token decision before it can remove that literal.
- No shadow token exists. The source drawers use different raw black shadows, so shadow strength remains unresolved.
- No radius token exists. The source close control uses a 6px radius and the content drawer itself has no radius.
- No spacing or motion tokens exist. Existing 14px, 16px, 12px, 18px, 0.18s, and 0.2s values remain implementation-level until the roadmap’s spacing and motion layers are defined.
- No width token exists. `width` and the `size` presets are documented layout contracts rather than global tokens.

## Per-app usage and differences

### bench-web

`SideDrawer` uses the native `<dialog>` top layer, `showModal()`, an internally scrollable body, page scroll locking, Escape cancellation, focus restoration to the opener, and a right edge position. The default width is 560px and the caller can override it with a string passed through `--drawer-width`. The header is generated from `title`, and the body is the default slot. [S1]

`PanelShell` preserves the right-side default, body scrolling, Escape dismissal, focus restoration, and the caller-controlled width. The `width` prop is the documented contract, while the CSS custom property becomes private implementation detail. The native dialog or an equivalent focus-managed implementation must provide the same behavior.

### content-web provider drawer

`ProviderManagementDrawer` uses `WorkbenchDrawer` with `side="right"`, `open`, and a fixed accessible label. `WorkbenchDrawer` renders a fixed overlay and a translated panel, with a 320px default width, a 620px `wide` width, a header slot, and a close button. The provider wrapper contributes loading, editing, API mutation, error, and `changed` behavior. [S2][S4]

`PanelShell` resolves the API difference by accepting `title`, `side`, `size`, `width`, a header slot, and a `close` event. Provider content stays in the default slot. The wrapper keeps `changed` unchanged. The shared shell adopts the token-layer surface and border names and supplies the focus and Escape behavior that the local overlay currently leaves to surrounding code.

### content-web workflow side panel

`WorkflowSidePanel` is an inline article with `height: 100%` and `overflow: auto`. Its sections use local 14px/16px padding and 8px gaps. It has no open state, header slot, or shell event. All interaction is domain-specific form submission or workflow-stage action. [S3]

The inline `PanelShell` variant preserves that in-flow placement and leaves the body actions in the default slot. The parent continues to choose the `mode` and render the workflow content. A visible shell header is opt-in through the `header` slot, so the current workflow panel can keep its existing section-led hierarchy.

The shared spec deliberately preserves the content wrapper’s `changed` event, the workflow panel’s domain events, and the workflow parent’s responsive split-pane decisions. Those behaviors belong to the app compositions rather than the shell.

## Accessibility

- A drawer has dialog semantics, an accessible name from `title`, and a single keyboard-reachable close button. A native dialog or equivalent implementation must keep focus inside the open drawer and return focus to the opener when it closes.
- Escape closes a drawer and fires `close`. Clicking the backdrop closes a drawer. Clicking inside the panel never bubbles into backdrop dismissal. Inline panels have no Escape dismissal because they are part of the current document flow.
- Every close button and slotted interactive control has a `:focus-visible` outline using `accent`, with a 2px outline and 2px offset. The outline dimensions are layout values because no focus-ring size token exists.
- The body scrolls independently when content exceeds the viewport. Opening a drawer prevents document scroll, matching the bench behavior.
- Reduced-motion users receive no drawer transition. The shell must respect `prefers-reduced-motion: reduce`.
- Text and controls use the token pairs listed above. Backdrop and shadow values cannot be accessibility-verified against the token table until the missing tokens are resolved.

## Open questions

1. The roadmap requires token-only styling, while both source drawers still need backdrop, shadow, radius, spacing, motion, and width decisions. The token gaps above must be resolved before a no-literal implementation can ship.
2. The size presets reuse existing 320px, 560px, and 620px layout values. The spacing-scale work may replace these presets, so the mapping needs a token-layer review.
3. `WorkbenchDrawer` has an `underTopbar` option used by other content-web consumers. The target provider drawer does not pass it. Decide whether that behavior belongs in a later shell extension or remains an app composition concern.
4. The content overlay currently lacks the bench drawer’s explicit focus restoration and Escape path. Adoption must confirm that its stacking context and command-bar integration permit the shared focus-managed behavior.

## Source register

| ID | Source | Accessed |
| --- | --- | --- |
| [S1] | `bench-web/components/ui/SideDrawer.vue` | 2026-11-28 |
| [S2] | `content-web/components/capability/ProviderManagementDrawer.vue` | 2026-11-28 |
| [S3] | `content-web/components/creation/WorkflowSidePanel.vue` | 2026-11-28 |
| [S4] | `content-web/components/ui/WorkbenchDrawer.vue` | 2026-11-28 |
| [S5] | `design-system/roadmap.md` | 2026-11-28 |
| [S6] | `design-system/tokens/tokens.json` | 2026-11-28 |
| [S7] | `design-system/tokens/rationale.md` | 2026-11-28 |
| [S8] | `design-system/inventory/components.json` | 2026-11-28 |
