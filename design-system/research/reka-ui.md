# Reka UI

## Positioning and distribution model

Reka UI is an npm package of unstyled, accessible Vue primitives. The official installation is `npm add reka-ui`, and the package requires Vue 3.5.22 or later. Reka's own description positions it as a low-level foundation for a design system, with the consumer choosing the markup, styling solution, and composition. [R1](https://reka-ui.com/docs/overview/introduction) [R2](https://reka-ui.com/docs/overview/installation)

Reka UI was formerly Radix Vue. The v2 rebrand page calls it the new identity of Radix Vue, and the migration guide changes imports from `radix-vue` to `reka-ui` and changes CSS-variable and data-attribute prefixes from `radix` to `reka`. Existing applications therefore need an explicit namespace migration, even when their component anatomy remains familiar. [R1](https://reka-ui.com/docs/overview/introduction) [R16](https://reka-ui.com/docs/guides/migration)

The library supplies behavior such as keyboard navigation, focus management, ARIA wiring, state management, portals, and dismissal. [R1](https://reka-ui.com/docs/overview/introduction) [R6](https://reka-ui.com/docs/guides/styling) It does not supply a visual theme. The styling guide says that even functional presentation, such as making a dialog overlay cover the viewport, is the consumer's responsibility. Reka parts accept `class` and pass it to their DOM element, while teleported content may require deep selectors in scoped Vue styles. [R6](https://reka-ui.com/docs/guides/styling) The consumer owns the final markup, CSS or Tailwind rules, token mapping, animation, layout, and any higher-level wrappers.

## Component taxonomy

The current machine-readable index groups about 60 components into four interaction domains. The Form group has 19 entries, including `Autocomplete`, `Checkbox`, `Combobox`, `Field`, `Form`, `Listbox`, `Select`, `Slider`, `Switch`, `Tag Group`, `Tags Input`, `Toggle`, and `Toggle Group`. Color has five entries, including `Color Area`, `Color Field`, `Color Slider`, `Color Swatch`, and `Color Swatch Picker`. Dates has 12 entries, from `Calendar` and `Date Field` through range, month, and year pickers. General has 24 entries, including `Dialog`, `Drawer`, `Dropdown Menu`, `Navigation Menu`, `Popover`, `Tabs`, `Toast`, `Toolbar`, `Tooltip`, and `Tree`. [R3](https://reka-ui.com/llms.txt)

Utilities are a separate layer. There are seven component utilities (`Config Provider`, `Focus Scope`, `Presence`, `Primitive`, `Roving Focus`, `Slot`, and `Visually Hidden`) and nine composables such as `useId`, `useFilter`, `useEmitAsProps`, `useForwardExpose`, `useForwardProps`, and `useForwardPropsEmits`. The grouping principle is interaction domain for user-facing primitives, then reusable mechanics for composition, focus, presence, and prop/event forwarding. [R3](https://reka-ui.com/llms.txt)

The component API is part-oriented rather than a one-file visual component. A `Dialog` is made from `DialogRoot`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogTitle`, `DialogDescription`, and `DialogClose`; `Tabs` is made from `TabsRoot`, `TabsList`, `TabsIndicator`, `TabsTrigger`, and `TabsContent`. [R7](https://reka-ui.com/docs/components/dialog) [R9](https://reka-ui.com/docs/components/tabs)

## API design patterns

### Props and polymorphism

Parts use explicit state and behavior props. Common names include `as`, `asChild`, `disabled`, `orientation`, `dir`, `loop`, `unmountOnHide`, `defaultValue`, `modelValue`, `defaultOpen`, and `open`. `CollapsibleRoot` documents `defaultOpen`, `open`, `disabled`, and `unmountOnHide`, while `TabsRoot` documents `defaultValue`, `modelValue`, `orientation`, `activationMode`, and `unmountOnHide`. [R8](https://reka-ui.com/docs/components/collapsible) [R9](https://reka-ui.com/docs/components/tabs)

`asChild` is the central polymorphism pattern. Every part that renders a DOM element can pass its behavior and props to the first child in its slot, and `Primitive` exposes the same capability through `as` and `asChild`. The docs warn that changing the element type makes accessibility and keyboard behavior the consumer's responsibility. [R5](https://reka-ui.com/docs/guides/composition) [R12](https://reka-ui.com/docs/utilities/primitive)

### Controlled and uncontrolled state

Reka defaults to uncontrolled state and uses `defaultValue` or `defaultOpen` for initial state. A controlled component accepts `modelValue` or `open` and emits an update event. The controlled-state guide shows `SwitchRoot :model-value="isActive" @update:model-value="handleUpdate"` and the equivalent `v-model`. [R4](https://reka-ui.com/docs/guides/controlled-state)

The event convention is state-name based. Examples include `update:open`, `update:modelValue`, `update:expanded`, and `update:checked`. Components also emit domain or interaction events such as `select`, `remove`, `invalid`, `change`, `pointerDownOutside`, and `interactOutside`, with payloads documented per part. `ComboboxItem` supports `@select.prevent` to stop its default selection and close behavior. [R7](https://reka-ui.com/docs/components/dialog) [R10](https://reka-ui.com/docs/components/combobox) [R17](https://reka-ui.com/docs/overview/releases)

### Slots and exposed methods

The default slot is the normal content channel, and state is exposed through scoped slots where it helps composition. Examples include `DialogRoot v-slot="{ close }"`, `TabsRoot v-slot="{ modelValue }"`, `FieldValidity v-slot="{ validity, error }"`, and generic item slots that expose `selected`, `checked`, or other state payloads. [R7](https://reka-ui.com/docs/components/dialog) [R9](https://reka-ui.com/docs/components/tabs) [R11](https://reka-ui.com/docs/components/field) [R17](https://reka-ui.com/docs/overview/releases)

The library exposes both component-level and composable-level imperative surfaces. `FieldRoot` exposes a `validate()` method through a template ref. `useForwardExpose` forwards a chosen `$el`, props, and exposed value through a template ref. The Toast manager exposes `add`, `update`, `close`, and `promise`, and the release notes record highlight methods for Listbox and Combobox. [R11](https://reka-ui.com/docs/components/field) [R12](https://reka-ui.com/docs/utilities/use-forward-expose) [R15](https://reka-ui.com/docs/components/toast) [R17](https://reka-ui.com/docs/overview/releases)

### TypeScript typing and wrappers

Reka exports prop and emit types for parts. Its custom Dialog wrapper example imports `DialogContentProps` and `DialogContentEmits`, declares `defineProps<DialogContentProps>()` and `defineEmits<DialogContentEmits>()`, then forwards both through `useForwardPropsEmits`. That composable combines `useForwardProps` and `useEmitAsProps` into an object suitable for `v-bind`. [R7](https://reka-ui.com/docs/components/dialog) [R13](https://reka-ui.com/docs/utilities/use-forward-props-emits) [R14](https://reka-ui.com/docs/utilities/use-emit-as-props)

Generic value types are part of the API. The Tabs and Tags Input references type `modelValue` generically, and the Combobox examples bind an object value while separately binding the input's search text. Reka's release notes also call out improved inference for `useEmitAsProps` and `useForwardPropsEmits`. [R9](https://reka-ui.com/docs/components/tabs) [R10](https://reka-ui.com/docs/components/combobox) [R17](https://reka-ui.com/docs/overview/releases)

## Token and theme model

The official docs define no bundled color, typography, spacing, or dark-mode token scale. Reka UI is intentionally unstyled and supports vanilla CSS, preprocessors, CSS-in-JS, or Tailwind. Its stable styling contract is `class`, state data attributes such as `[data-state="open"]`, and component-specific CSS variables for geometry or animation. [R1](https://reka-ui.com/docs/overview/introduction) [R6](https://reka-ui.com/docs/guides/styling)

Examples of runtime variables include `--reka-tabs-indicator-size`, `--reka-tabs-indicator-thickness`, `--reka-tabs-indicator-position`, `--reka-collapsible-content-width`, and `--reka-collapsible-content-height`. Toast exposes variables such as `--reka-toast-index`, `--reka-toast-offset-y`, `--reka-toast-height`, and swipe coordinates. These variables describe measured geometry or transient layout state. They are not an independently exported theme package. [R8](https://reka-ui.com/docs/components/collapsible) [R9](https://reka-ui.com/docs/components/tabs) [R15](https://reka-ui.com/docs/components/toast)

The official styling guides leave application dark-mode scoping to the consumer. A `.dark` selector or `prefers-color-scheme` rule can therefore remain in the host app, and the primitive can receive the same tokenized classes in either scheme. This is compatible with the roadmap's rule that components inherit dark mode from the token layer. [R6](https://reka-ui.com/docs/guides/styling)

## Adopt for our system

**Adopt Reka as the behavior layer for the first extraction candidates.** `Dialog`/`Drawer` anatomy maps to the roadmap's panel shell, `NavigationMenu` and `Tree` map to navigation, `Field` maps to form wiring, and `Tabs`, `Progress`, and `Toast` provide focused primitives for metric and status surfaces. The two apps can adopt a shared wrapper additively while keeping their local copies until that wrapper is ready. [R3](https://reka-ui.com/llms.txt) [R7](https://reka-ui.com/docs/components/dialog) [R11](https://reka-ui.com/docs/components/field)

**Adopt the part anatomy and `data-state` hooks, with our CSS variables as the only visual inputs.** A shared `Panel` can wrap `DialogRoot`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, and `DialogContent`, then style open/closed states through `[data-state]` and `var(--page)`, `var(--card)`, `var(--hairline)`, `var(--ink)`, and the appropriate tone pair. The same wrapper can work in Tailwind v4 and hand-written CSS because Reka does not require either styling system. [R6](https://reka-ui.com/docs/guides/styling) [R7](https://reka-ui.com/docs/components/dialog)

**Adopt the controlled-state and forwarding contracts.** Use `open`/`defaultOpen` and `modelValue`/`defaultValue` where the shared component needs both local and app-owned state. Export typed wrapper props and emits, and use `useForwardPropsEmits` when a wrapper should preserve a Reka part's API. Keep `update:*` for model synchronization and add roadmap verbs such as `close` or `select` only for semantic notifications. [R4](https://reka-ui.com/docs/guides/controlled-state) [R7](https://reka-ui.com/docs/components/dialog) [R13](https://reka-ui.com/docs/utilities/use-forward-props-emits)

**Adopt Reka's accessibility behavior without importing its runtime names into the token namespace.** The Field's automatic `id`, `aria-describedby`, `aria-invalid`, validation state, and `validate()` ref method are a strong fit for the form-shell candidate. Treat `Field` as a version-pinned dependency because the current release describes it as a new primitive, and keep domain validation choices in the apps. [R11](https://reka-ui.com/docs/components/field) [R17](https://reka-ui.com/docs/overview/releases)

**Adopt the current package name in all new code and isolate any Radix bridge.** New imports should use `reka-ui`, and any existing `radix-vue` code should be migrated in a focused change that also audits `--radix-*` variables and `data-radix-*` selectors. This prevents the inventory's existing `--reka-*` runtime entries from being mistaken for global design tokens. [R16](https://reka-ui.com/docs/guides/migration)

## Do not adopt for our system

**Do not use raw Reka primitives directly in every app screen.** Reka intentionally leaves functional styles and presentation to the consumer. Direct use in both apps would recreate the duplication already identified for panels, navigation, forms, and lists. Put Reka behind shared wrappers that consume the unified tokens, then let the apps adopt those wrappers one surface at a time. [R6](https://reka-ui.com/docs/guides/styling)

**Do not promote `--reka-*` variables to global theme tokens.** `--reka-tabs-indicator-*`, `--reka-collapsible-content-*`, and toast geometry variables are runtime measurements and animation inputs. Aliasing them into the 41-token draft would mix component mechanics with semantic colors, fonts, and type scale. Keep them component-scoped and document them as implementation dependencies. [R8](https://reka-ui.com/docs/components/collapsible) [R9](https://reka-ui.com/docs/components/tabs) [R15](https://reka-ui.com/docs/components/toast)

**Do not let `asChild` bypass the shared component boundary.** Reka warns that replacing a default element transfers responsibility for focusability, keyboard handling, and accessibility to the consumer. Allow it inside reviewed wrappers for links and in-house buttons, but do not expose unrestricted polymorphism as a reason to skip the roadmap's interface conventions. [R5](https://reka-ui.com/docs/guides/composition)

**Do not adopt the entire taxonomy or all alpha primitives.** The index covers roughly 60 components plus utilities, and the current navigation marks newer items such as Field, Form, Rating, Tag Group, Drawer, and Tree as alpha or newly introduced. A tiny team should select only the primitives needed by the five extraction candidates and pin versions where a primitive is still moving. [R3](https://reka-ui.com/llms.txt) [R17](https://reka-ui.com/docs/overview/releases)

**Do not add a second dark-mode or theme runtime.** Reka supplies no theme editor or color token registry, and the roadmap already defines inherited `prefers-color-scheme` plus `.dark` behavior. Keep scheme switching in the token layer and make Reka wrappers consume the same variables in both apps. [R6](https://reka-ui.com/docs/guides/styling)

## Sources

- [R1] https://reka-ui.com/docs/overview/introduction — accessed 2026-11-28
- [R2] https://reka-ui.com/docs/overview/installation — accessed 2026-11-28
- [R3] https://reka-ui.com/llms.txt — accessed 2026-11-28
- [R4] https://reka-ui.com/docs/guides/controlled-state — accessed 2026-11-28
- [R5] https://reka-ui.com/docs/guides/composition — accessed 2026-11-28
- [R6] https://reka-ui.com/docs/guides/styling — accessed 2026-11-28
- [R7] https://reka-ui.com/docs/components/dialog — accessed 2026-11-28
- [R8] https://reka-ui.com/docs/components/collapsible — accessed 2026-11-28
- [R9] https://reka-ui.com/docs/components/tabs — accessed 2026-11-28
- [R10] https://reka-ui.com/docs/components/combobox — accessed 2026-11-28
- [R11] https://reka-ui.com/docs/components/field — accessed 2026-11-28
- [R12] https://reka-ui.com/docs/utilities/primitive — accessed 2026-11-28
- [R13] https://reka-ui.com/docs/utilities/use-forward-props-emits — accessed 2026-11-28
- [R14] https://reka-ui.com/docs/utilities/use-emit-as-props — accessed 2026-11-28
- [R15] https://reka-ui.com/docs/components/toast — accessed 2026-11-28
- [R16] https://reka-ui.com/docs/guides/migration — accessed 2026-11-28
- [R17] https://reka-ui.com/docs/overview/releases — accessed 2026-11-28
