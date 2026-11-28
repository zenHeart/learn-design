# Form shell and field states

Status: draft specification, 2026-11-28.

## Purpose and boundary

The shared form layer provides three small primitives.

- `FormShell` owns the `<form>` boundary, accessible name, outer surface, submit and reset events, pending and disabled behavior, form-level error and status messaging, and action placement.
- `FormField` owns label/control association, hint text, required state, field-level invalid styling, and the error message relationship.
- `FormSection` groups related fields and gives a group a heading or legend. A section can be a semantic `section` for ordinary fields or a `fieldset` when its controls need native group semantics.

Domain controls stay in the apps. The shared layer does not define textareas, selects, uploads, JSON editors, rich-text editors, radio choices, task eligibility, schema interpretation, dirty tracking, API calls, request identity, retries, or domain success copy. An app supplies those controls and domain messages through slots, then binds their state to the shell and field primitives.

The validation contract is deliberately small. A non-empty `FormField.error` means the control is invalid, the control receives `aria-invalid="true"`, and the error is referenced through `aria-describedby`. A shell `error` is a form-level alert. A shell `status` or `status` slot is a polite status message. Pending and disabled are separate boolean states, with both named as states under the roadmap conventions. [F15][F16]

## Source components

The logical paths match `design-system/inventory/components.json`. The summaries come from the Vue sources, including the two representative content sources `DebugConsoleForm` and `WorkbenchConfigEditor` and the supporting `WorkbenchField`. [F1][F2][F3][F4][F5][F6][F7][F8][F9][F10][F11][F12][F13][F14]

### bench-web Task*Form family

| App | Component and logical path | Today’s props | Today’s emits | Today’s slots |
| --- | --- | --- | --- | --- |
| bench-web | `TaskAcceptanceForm` — `bench-web/components/tasks/TaskAcceptanceForm.vue` | `task: TaskProjection`; `initialAction?: 'accept' \| 'return'` | None exposed. The component submits through `useAcceptanceRequest` and handles its own request state | None [F1] |
| bench-web | `TaskClarificationForm` — `bench-web/components/tasks/TaskClarificationForm.vue` | `task: TaskProjection` | None exposed. The component submits through `useClarificationAnswer` | None [F2] |
| bench-web | `TaskRecoveryForm` — `bench-web/components/tasks/TaskRecoveryForm.vue` | `task: TaskProjection` | None exposed. The component submits through `useRecoveryRequest` | None [F3] |

All three forms render a heading, explanatory copy, native controls, a submit button, an error paragraph with `role="alert"`, and a status paragraph with `role="status"`. Acceptance and recovery use a disabled `fieldset` for radio actions. Every form disables controls while its request is sending or already recorded, and each form uses the same card, border, gap, control, and focus treatment. [F1][F2][F3]

### content-web Form and Editor family

The inventory family contains every content component whose name includes `Form` or `Editor`. The editor rows are included because their outer shells and state messaging are adoption inputs, while their domain editors remain outside this specification. [F15]

| App | Component and logical path | Today’s props and model | Today’s emits | Today’s slots |
| --- | --- | --- | --- | --- |
| content-web | `DebugConsoleForm` — `content-web/components/capability/DebugConsoleForm.vue` | `fields: DebugFieldDef[]`; `cases: DebugCaseDef[]`; `selectedCaseId: string`; `values: Record<string, DebugFieldValue>`; `fieldErrors: Record<string, string \| null>`; `formError: string \| null`; `sending: boolean`; `costHint: string \| null` | `reset`; `submit`; `select-case(caseId)`; `update-field(key, value)`; `update-file-name(key, name)`; `field-error(key, message)` | None. It composes `WorkbenchField`, `WorkbenchSelect`, and upload controls [F4] |
| content-web | `ArtifactRevisionEditor` — `content-web/components/creation/ArtifactRevisionEditor.vue` | `projectId: string`; `nodeId: string`; `sourceRunId?: string`; `artifactRef: string`; `busy?: boolean`; `primary?: boolean` default `true`; `format?: 'markdown' \| 'plain'` | `saved(run)`; `update:dirty(value)` | None [F5] |
| content-web | `MaterialEditor` — `content-web/components/creation/MaterialEditor.vue` | `projectId: string`; `port: MaterialPort`; `linkTargets?: Readonly<Record<string, string>>`; `busy?: boolean` | `saved`; `update:dirty(value)` | None exposed. It supplies a `header` slot to its nested `WorkbenchDrawer` [F6] |
| content-web | `ObservationImportForm` — `content-web/components/creation/ObservationImportForm.vue` | `sources: Array<{ label; ref }>`; `targets: Array<{ id; accountLabel }>`; `busy: boolean` | `record(input: Record<string, unknown>)` | None [F7] |
| content-web | `WorkflowNodeEditor` — `content-web/components/creation/WorkflowNodeEditor.vue` | `node: WorkflowNode`; `index: number`; `allNodes: WorkflowNode[]`; `canEdit: boolean`; `metrics: WorkflowSummary['metrics']`; `batches: Array<{ id; title; status }>`; `reusableAssets: AssetFamily[]`; `workflowAssetRefs` model | `update:node(node)`; `remove`; implicit `update:workflowAssetRefs` from `defineModel` | None [F8] |
| content-web | `XDraftGenerationForm` — `content-web/components/creation/XDraftGenerationForm.vue` | `projectId: string`; `workflowId: string`; `revision: number`; `node: WorkflowNode`; `runs: Run[]` | `generated` | None [F9] |
| content-web | `WorkbenchConfigEditor` — `content-web/components/ui/WorkbenchConfigEditor.vue` | Required `model: Record<string, unknown>` model; `schema: ControlDefinition[]`; `inherited?: Record<string, unknown>` default `{}`; `allowReset?: boolean` default `false`; `primary?: boolean`; `sourceFile?: { projectId; path; note? }` | `validityChange(valid)`; implicit `update:modelValue` from `defineModel` | None [F10] |
| content-web | `WorkbenchJsonEditor` — `content-web/components/ui/WorkbenchJsonEditor.vue` | Required `model: unknown` model | `validityChange(valid)`; implicit `update:modelValue` | None [F11] |
| content-web | `WorkbenchListEditor` — `content-web/components/ui/WorkbenchListEditor.vue` | Required `model: string[]` model; `addLabel?`; `placeholder?` | Implicit `update:modelValue` | None [F12] |
| content-web | `WorkbenchTextEditor` — `content-web/components/ui/WorkbenchTextEditor.vue` | Required `model: string` model; `placeholder?`; `maxlength?`; `rows?`; `snippets?`; `label?`; `format?: 'markdown' \| 'plain'`; `primary?`; `readonly?`; `linkTargets?`; `sourceFile?` | Implicit `update:modelValue` | None [F13] |

`WorkbenchField` is the closest existing field primitive even though its name is not in the inventory family. It takes required `label`, optional `hint`, and optional `error`, renders a wrapping label, and exposes one default slot for the control. It does not emit events. [F14]

The two representative sources show the two shell patterns being reconciled. `DebugConsoleForm` has a pane title, callout, repeated labeled fields, per-field errors, a form-level error, a pending submit button, and domain events for field updates. `WorkbenchConfigEditor` repeats `WorkbenchField` around schema-driven controls, handles inherited values and reset actions, and emits aggregate JSON validity while leaving model mutation to the editor. [F4][F10]

## Finalized API

The three primitives share the roadmap’s `size` convention. Their values are state and structure contracts, not domain models.

### Props

| Component | Name | Type | Default | Required | Description |
| --- | --- | --- | --- | --- | --- |
| `FormShell` | `title` | `string \| undefined` | `undefined` | No | Visible form heading. It covers the repeated Task headings and the content pane heading. An app can omit it when its surrounding surface already owns the heading hierarchy. |
| `FormShell` | `ariaLabel` | `string \| undefined` | `undefined` | No | Accessible name when `title` is omitted or when the visible heading is outside the shell. This is accessibility-driven by the different source labeling patterns. |
| `FormShell` | `pending` | `boolean` | `false` | No | Indicates an in-flight submit or save operation. The shell sets `aria-busy="true"`, exposes `pending` to slots, and disables the default submit path while true. Retry-after-ambiguous-response behavior remains app-owned. |
| `FormShell` | `disabled` | `boolean` | `false` | No | Disables the shell’s controls and submit path for an unavailable or ineligible form. It covers bench’s offline/eligibility gates and content’s `busy`, `canEdit`, and read-only states. |
| `FormShell` | `error` | `string \| null` | `null` | No | Form-level validation or submission error. When present, the shell renders it in an alert region. Field errors belong on `FormField`. |
| `FormShell` | `status` | `string \| null` | `null` | No | Plain form-level status message rendered with `role="status"` and a polite live region. Links or structured domain status use the `status` slot instead. |
| `FormShell` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | No | Roadmap-convention density. Exact padding and control geometry wait for a spacing scale. |
| `FormField` | `label` | `string` | — | Yes | Visible label and accessible name for the slotted control. The field generates or accepts the control association internally. |
| `FormField` | `hint` | `string \| undefined` | `undefined` | No | Supporting instruction or input affordance, such as the upload hint and keyboard hint used by `DebugConsoleForm`. |
| `FormField` | `error` | `string \| null` | `null` | No | Field-level validation message. A non-empty value marks the control invalid, applies `aria-invalid="true"`, and associates the message through `aria-describedby`. |
| `FormField` | `required` | `boolean` | `false` | No | Required state for the control and its label. Native controls still receive the actual `required` attribute from the app control. |
| `FormField` | `disabled` | `boolean` | `false` | No | Field state passed from the shell or a domain rule. The field exposes it to the control slot and applies the disabled visual treatment. |
| `FormField` | `pending` | `boolean` | `false` | No | Roadmap-convention-driven field-level projection of the shell’s pending state for an asynchronous control such as an upload or editor validation. It exposes `aria-busy` and keeps the field message readable while the app decides whether input is locked. |
| `FormSection` | `title` | `string \| undefined` | `undefined` | No | Group heading or fieldset legend. It covers task radio groups and content editor field groups. |
| `FormSection` | `element` | `'section' \| 'fieldset'` | `'section'` | No | Selects the grouping semantics. Use `fieldset` for related choices such as the Task radio groups and `section` for ordinary editor fields. |
| `FormSection` | `description` | `string \| undefined` | `undefined` | No | Optional group instruction associated with the section. Domain explanatory copy can remain in the default slot when it needs links or structured content. |
| `FormSection` | `disabled` | `boolean` | `false` | No | Applies native disabled behavior when the section renders as a fieldset and exposes the state to its slot. |

`pending` and `disabled` are independent. `pending` describes work in flight. `disabled` describes an unavailable or ineligible form. An app can set both. The shell does not infer eligibility from domain data.

### Events

| Component | Name | Payload | When fired |
| --- | --- | --- | --- |
| `FormShell` | `submit` | `void` | The native form submit is prevented and the shell emits the event when `pending` and `disabled` are both false. Domain code performs validation, persistence, and retry handling. |
| `FormShell` | `reset` | `void` | A native reset reaches the shell or an action in the shell invokes the reset path. The app owns the model reset. This covers the Debug Console’s reset action without making the shell know its fields. |
| `FormField` | — | — | Field controls emit their own model or domain events. The field only renders state and does not mutate a value. |
| `FormSection` | — | — | Grouping has no interaction event. Controls inside the section keep their own events. |

### Slots

| Component | Name | Slot props | Purpose |
| --- | --- | --- | --- |
| `FormShell` | `default` | `{ disabled: boolean; pending: boolean }` | Domain fields and editor controls. The app keeps its current field components, schemas, and model events here. |
| `FormShell` | `actions` | `{ disabled: boolean; pending: boolean }` | Submit, reset, retry, save, or domain action controls. The slot exists because source forms use different labels and action counts. A default submit action may be supplied when no slot is provided. |
| `FormShell` | `status` | `{ pending: boolean; disabled: boolean }` | Structured status copy such as the bench request receipt link or content editor notice. The shell’s plain `status` prop covers text-only messages. |
| `FormField` | `default` | `{ describedBy: string; invalid: boolean; disabled: boolean; pending: boolean }` | The actual input, select, upload, JSON editor, or text editor. The app binds the slot props to the control’s `id`, `aria-describedby`, `aria-invalid`, `disabled`, and `aria-busy` attributes. |
| `FormSection` | `default` | `{ disabled: boolean }` | Related fields or domain controls. The section decides whether its contents need `fieldset` semantics. |

No slot owns a domain label, schema, or API action. The shared shell only provides the structural context and state values.

## Token bindings

The bindings use only tokens present in `design-system/tokens/tokens.json`. The component consumes the token layer and inherits dark mode. It does not define a color scheme or use raw color literals. [F16][F17][F18]

| Visual property | Token binding | Application |
| --- | --- | --- |
| Form shell background | `card` | Outer Task form, content pane, or editor shell surface. |
| Form shell border | `hairline-strong` | The structural boundary used by the Bench Task forms. A host may use `hairline` for a nested editor shell. |
| Section and control boundary | `hairline` | Section separators and low-emphasis control boundaries. |
| Strong control border | `hairline-strong` | Inputs, textareas, fieldsets, and primary control boundaries. |
| Body and label text | `ink` | Heading, label, legend, and ordinary body copy. |
| Hint and supporting text | `ink-2` | Field hints, explanatory copy, and secondary labels. |
| Tertiary metadata and disabled text | `ink-3` | Keyboard hints, inherited-state labels, and disabled controls. |
| Input and editor background | `card` | Text, select, upload, JSON, and editor controls on the shell surface. |
| Raised disabled or inherited control background | `card-raised` | Disabled controls and the content editor’s inherited-state strip. |
| Submit action background | `accent-bg` | Default submit or primary action surface. |
| Submit action text | `accent-ink` | Text on `accent-bg`. |
| Submit action and selected-control border | `accent` | Active action boundary and selected state. |
| Field error marker and boundary | `danger` | Invalid border, marker, or non-text indicator. |
| Field error background | `danger-bg` | Optional error callout background. The error message text remains `ink` on the callout. |
| Warning marker and boundary | `warn` | Stale, blocked, or caution state marker. |
| Warning background | `warn-bg` | Optional warning callout background with `ink` text. |
| Success marker and boundary | `ok` | Saved, valid, or completed status marker. |
| Success background | `ok-bg` | Optional success callout background with `ink` text. |
| Neutral pending marker | `accent` | Pending spinner or progress marker without changing the body text pair. |
| Focus-visible indicator | `accent` | Every input, button, select trigger, editor control, and slotted action. |
| Default font | `f-sans` | Labels, body, controls, and messages. |
| Compact metadata font | `f-mono` | Keyboard hints, source identifiers, and machine-oriented editor metadata. |
| Label and helper size | `text-label` and `text-caption` | Field labels use `text-label`; hints and inline messages use `text-caption`. |
| Heading size | `text-section` | Shell or section heading when the host does not provide its own heading style. |

The contrast pairs used by the shell are `ink` on `card` or `page`, `ink-2` on `card`, `accent-ink` on `accent-bg`, and `ink` on the optional semantic backgrounds. `danger`, `warn`, and `ok` are markers or boundaries, not standalone body-text replacements. Focus uses `accent` as a non-text indicator. These choices keep validation meaning available in text and attributes instead of relying on color alone.

### Token gaps

- No spacing token exists for the source 4px–16px field gaps, 8px–14px padding, or action-row offsets.
- No radius token exists for the source 6px–12px controls, panes, and callouts.
- No motion token exists for pending indicators or editor transitions. Any future motion must use a token and honor `prefers-reduced-motion`.
- No dedicated validation ink tokens such as `danger-ink`, `warn-ink`, or `ok-ink` exist. The shell keeps semantic colors on borders, markers, and backgrounds, then uses `ink` for message text.
- No token defines spinner geometry or a control height. The source’s 31px–44px control sizes remain layout contracts until a spacing and control scale is designed.

## Per-app usage and differences

### bench-web Task forms

The three Task forms use the same local shell structure. They render an outer `<form>`, a heading and explanation, native fields, a submit button, an alert on failure, and a status receipt. Acceptance and recovery add a radio `fieldset`; acceptance adds a conditional reason and confirmation checkbox. The composables own eligibility, authentication availability, request identity, pending ambiguity, and remote receipt URLs. [F1][F2][F3]

Adoption wraps each form in `FormShell`, maps `sending` to `pending`, maps ineligible or unauthenticated conditions to `disabled`, moves the existing error paragraph to `error` or the `status` slot, and places the domain submit label in `actions`. `FormSection` preserves the radio fieldset legend. The task projection, action values, reason requirements, confirmation wording, and retry-after-uncertain-result behavior remain in the app.

The shared shell replaces the duplicated card spacing, border, label, control, button, and focus CSS. It does not emit the current domain request events because the local forms currently submit internally. An adapter can handle `submit` by invoking the same composable and leave all domain response copy unchanged.

### content-web Form and Editor family

`DebugConsoleForm` is the clearest direct adoption. It maps its pane title to `FormShell.title`, its `sending` prop to `pending`, its `formError` to `error`, and each `WorkbenchField` to `FormField` with `fieldErrors[key]` as `error`. Its field schema and control-specific emits remain in the default slot. Cost hints and case details remain domain content, while reset and submit remain action-slot events. [F4][F14]

`WorkbenchConfigEditor` already composes the local `WorkbenchField` around schema-driven controls and reports aggregate JSON validity. It can replace the local field wrapper with `FormField` while retaining inherited-value lookup, reset behavior, editor selection, and `validityChange`. `WorkbenchJsonEditor`, `WorkbenchListEditor`, and `WorkbenchTextEditor` remain specialized controls inside the field slot. [F10][F11][F12][F13]

`ObservationImportForm`, `XDraftGenerationForm`, and the domain editors use plain labels, busy flags, loading/error/status paragraphs, and action buttons. They can adopt `FormShell` and `FormSection` for structure, while their record, generated, saved, dirty, stale, external-file, and domain-validation events stay unchanged. `ArtifactRevisionEditor` and `MaterialEditor` retain their revision, file, history, drawer, and dirty protocols. [F5][F6][F7][F9]

`WorkflowNodeEditor` retains its node model, asset model, `canEdit` gate, and `update:node` and `remove` events. `FormShell.disabled` can reflect `!canEdit`, while field and section slots keep the node-specific controls. [F8]

The shared spec deliberately preserves each app’s domain event names and payloads. `submit` and `reset` describe shell actions. `record`, `generated`, `saved`, `update:dirty`, `update:node`, `remove`, `update-field`, `field-error`, and `validityChange` describe domain or control behavior and stay at their current boundaries.

### Where the shell ends

The shell ends at the boundary around fields, editor controls, action buttons, and state messages. It does not own a `TaskProjection`, `DebugFieldDef`, `ControlDefinition`, `MaterialPort`, `WorkflowNode`, `Run`, or any other domain type. It does not decide whether a task is eligible, whether a file is stale, whether JSON is valid, whether a request may be retried, or which API endpoint is called. Those rules remain in the app components and composables.

## Accessibility

- Render a native `<form>` with an accessible name from `title`, `ariaLabel`, or an external label. The visible title remains a heading when supplied.
- A `FormField` label is programmatically associated with its slotted control. The field passes a stable `describedBy` ID so the control can reference its hint and error. A non-empty error sets `aria-invalid="true"` and the message uses `role="alert"` or an equivalent assertive live region. The field does not announce a blank error.
- `FormShell.error` uses `role="alert"`. `FormShell.status` and the `status` slot use `role="status"` with polite updates. Pending content uses `aria-busy="true"` on the form and keeps the status text available to assistive technology.
- `disabled` disables the shell’s native controls and action path. A domain control in a slot must bind the slot’s `disabled` value to its own `disabled` or `readonly` contract. `pending` disables the default submit action and exposes the state to custom actions. A domain retry action may remain available only when the app explicitly renders it with its own retry semantics.
- `FormSection` uses its `element` prop. `fieldset` and `legend` are required for mutually exclusive choices, such as the Task acceptance and recovery radios. `section` with a heading is used for ordinary editor groups. It must not add a legend when the group has no label.
- Every focusable native or slotted control has a `:focus-visible` outline using `accent`, with a 2px outline and 2px offset. Focus styling is not conveyed by the invalid or pending color alone.
- Required fields expose native `required` to the control and a textual required indication in the label. The shell does not rely on an asterisk without the native state.
- Validation and status meaning remains in text, `aria-invalid`, `aria-busy`, and live-region semantics. `danger`, `warn`, and `ok` markers are supplementary.
- Contrast uses only the token pairs listed above. Ordinary text uses `ink` or `ink-2` on `card` or `page`. Primary actions use `accent-ink` on `accent-bg`. Semantic callout text uses `ink` on the corresponding token background.
- The shell and fields have no focus trap. Specialized editors may open their own full-screen mode and must preserve their existing Escape and focus behavior when nested inside the shell.

## Open questions

1. Bench’s composables distinguish an in-flight `sending` state from an ambiguous `pending` request that can be retried. The shared `pending` prop means in flight. Adoption must define the adapter state that keeps a retry action available without falsely clearing `aria-busy`.
2. `FormSection` can render either `fieldset` or `section`. The first implementation needs a clear selection rule for groups whose controls include a mixture of native inputs and editor widgets.
3. Existing content controls use different `readonly`, `busy`, `loading`, `saving`, and `stale` gates. Decide whether an app adapter should collapse those to `disabled` or keep a domain-specific read-only state beside the shell.
4. Spacing, radius, motion, control-height, and validation-ink tokens are absent. The token gaps above must be resolved before the shell can promise geometry or semantic body-text colors beyond the documented pairs.
5. `WorkbenchField` currently wraps the control in a label and has no explicit control-ID prop. Decide whether the shared `FormField` should generate IDs or require the app control to provide one through the slot contract.

## Source register

| ID | Source | Accessed |
| --- | --- | --- |
| [F1] | `bench-web/components/tasks/TaskAcceptanceForm.vue` | 2026-11-28 |
| [F2] | `bench-web/components/tasks/TaskClarificationForm.vue` | 2026-11-28 |
| [F3] | `bench-web/components/tasks/TaskRecoveryForm.vue` | 2026-11-28 |
| [F4] | `content-web/components/capability/DebugConsoleForm.vue` | 2026-11-28 |
| [F5] | `content-web/components/creation/ArtifactRevisionEditor.vue` | 2026-11-28 |
| [F6] | `content-web/components/creation/MaterialEditor.vue` | 2026-11-28 |
| [F7] | `content-web/components/creation/ObservationImportForm.vue` | 2026-11-28 |
| [F8] | `content-web/components/creation/WorkflowNodeEditor.vue` | 2026-11-28 |
| [F9] | `content-web/components/creation/XDraftGenerationForm.vue` | 2026-11-28 |
| [F10] | `content-web/components/ui/WorkbenchConfigEditor.vue` | 2026-11-28 |
| [F11] | `content-web/components/ui/WorkbenchJsonEditor.vue` | 2026-11-28 |
| [F12] | `content-web/components/ui/WorkbenchListEditor.vue` | 2026-11-28 |
| [F13] | `content-web/components/ui/WorkbenchTextEditor.vue` | 2026-11-28 |
| [F14] | `content-web/components/ui/WorkbenchField.vue` | 2026-11-28 |
| [F15] | `design-system/inventory/components.json` | 2026-11-28 |
| [F16] | `design-system/roadmap.md` | 2026-11-28 |
| [F17] | `design-system/tokens/tokens.json` | 2026-11-28 |
| [F18] | `design-system/tokens/rationale.md` | 2026-11-28 |
