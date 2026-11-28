# shadcn-vue

## Positioning and distribution model

shadcn-vue describes itself as a set of accessible components and a code-distribution platform, and explicitly says that it is not a conventional component library. The intended workflow is to copy source into the application or run `pnpm dlx shadcn-vue@latest add <component>`, then own the resulting Vue files. [S1](https://www.shadcn-vue.com/docs/introduction) [S3](https://www.shadcn-vue.com/docs/cli)

`components.json` is optional for copy-and-paste use and is required only when the CLI is used. When present, it tells the CLI where to put components, utilities, composables, and CSS, and it can address a local file, URL, GitHub registry item, or namespaced registry. The CLI's `add --overwrite` option can replace existing files, so generated source remains a consumer-owned merge point. [S4](https://www.shadcn-vue.com/docs/components-json) [S3](https://www.shadcn-vue.com/docs/cli)

The current registry uses Reka UI for its headless behavior, with Tailwind CSS supplying the visual layer. [S12](https://www.shadcn-vue.com/docs/changelog) [S5](https://www.shadcn-vue.com/docs/theming) The changelog records the switch from Radix Vue to Reka UI in the current CLI generation. [S12](https://www.shadcn-vue.com/docs/changelog) The consumer owns the generated wrapper source, Tailwind classes, CSS variable values, dependency versions, composition decisions, and the cost of merging upstream changes. The registry is an input to that source tree rather than the runtime boundary of the application. [S1](https://www.shadcn-vue.com/docs/introduction) [S3](https://www.shadcn-vue.com/docs/cli)

## Component taxonomy

The current docs present one primary catalog of about 72 UI components, listed as a mostly alphabetical stream from `Accordion` through `Typography`. They then separate about 21 AI Elements, three form integrations (`VeeValidate`, `TanStack Form`, and `Formisch`), directory content, registry tooling, and two utilities (`scroll-fade` and `shimmer`). [S2](https://www.shadcn-vue.com/docs)

This is a distribution-oriented grouping rather than a strict primitive/composite/pattern hierarchy. The main catalog mixes primitives such as `Button`, `Input`, `Label`, and `Separator` with composites such as `Date Picker`, `Sidebar`, `Data Table`, and `Dialog`. AI Elements and form guides are separated by product use case and integration choice. [S2](https://www.shadcn-vue.com/docs) [S10](https://www.shadcn-vue.com/docs/components/data-table) [S11](https://www.shadcn-vue.com/docs/components/form)

The Data Table entry is deliberately a guide to composing `Table` with TanStack Table rather than a universal table component. Its documented structure creates local `columns.ts`, `features.ts`, `data-table.vue`, and a dropdown component, which is a useful precedent for keeping domain-specific composites in an app. [S10](https://www.shadcn-vue.com/docs/components/data-table)

## API design patterns

### Props and composition

The naming is short and direct. `Button` exposes `variant` with the values `default`, `outline`, `ghost`, `destructive`, `secondary`, and `link`, `size` with `default`, `sm`, `lg`, `icon`, `icon-sm`, and `icon-lg`, and the polymorphism flag `asChild`. [S7](https://www.shadcn-vue.com/docs/components/button) The examples use `DialogTrigger as-child`, `DialogClose as-child`, `ComboboxAnchor as-child`, and `ComboboxTrigger as-child` to merge a primitive's behavior onto a local `Button`. [S8](https://www.shadcn-vue.com/docs/components/dialog) [S9](https://www.shadcn-vue.com/docs/components/combobox)

The component set is compound and slot-driven. A dialog is assembled from `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, and `DialogClose`. A combobox is assembled from `Combobox`, `ComboboxAnchor`, `ComboboxTrigger`, `ComboboxList`, `ComboboxInput`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxItem`, and `ComboboxItemIndicator`. Most parts render their default slot, while form examples use a scoped `FormField v-slot="{ componentField }"` slot and calendar examples expose a named `#calendar-heading` slot with `{ date, month }`. [S8](https://www.shadcn-vue.com/docs/components/dialog) [S9](https://www.shadcn-vue.com/docs/components/combobox) [S11](https://www.shadcn-vue.com/docs/components/form)

### State and events

Stateful wrappers follow the Reka/Vue model. The docs show `v-model:open` on `Popover` and the responsive `Dialog`/`Drawer` abstraction, `v-model` on `Combobox`, and `default-value` for an initial value on `Input` or `Tabs`. The corresponding event form appears as `@update:model-value` when a caller needs an explicit handler, for example on `Select`, `Checkbox`, or an input used by the data-table guide. [S8](https://www.shadcn-vue.com/docs/components/dialog) [S9](https://www.shadcn-vue.com/docs/components/combobox) [S10](https://www.shadcn-vue.com/docs/components/data-table)

Interaction events remain component-specific. The docs use `@select` on `CommandItem`, native `@click` on actions, and `@submit` on forms. The public component pages do not present a separate imperative method or ref API for the shadcn wrappers. Where an imperative surface is needed, the documented path is to edit or wrap the local source and expose the method yourself, while the underlying Reka parts provide their own slot props and refs. [S9](https://www.shadcn-vue.com/docs/components/combobox) [S1](https://www.shadcn-vue.com/docs/introduction) [S12](https://www.shadcn-vue.com/docs/changelog)

### TypeScript

The docs default the CLI configuration to TypeScript and show `<script setup lang="ts">` throughout. The `Button` API displays literal union types for `variant` and `size`. The Data Table guide goes further with a generic single-file component, `<script setup lang="ts" generic="TData">`, `ColumnDef<DataTableFeatures, TData>[]`, and a typed `defineProps` declaration. [S4](https://www.shadcn-vue.com/docs/components-json) [S7](https://www.shadcn-vue.com/docs/components/button) [S10](https://www.shadcn-vue.com/docs/components/data-table)

## Token and theme model

The recommended path is CSS variables consumed through Tailwind utilities. The documented semantic names include `background`/`foreground`, `card`/`card-foreground`, `popover`/`popover-foreground`, `primary`/`primary-foreground`, `secondary`/`secondary-foreground`, `muted`/`muted-foreground`, `accent`/`accent-foreground`, `destructive`, `border`, `input`, `ring`, five chart tokens, and sidebar pairs. Components use utilities such as `bg-background`, `text-foreground`, `border-border`, and `ring-ring`. [S5](https://www.shadcn-vue.com/docs/theming)

The Tailwind v4 bridge is explicit. `@theme inline` maps names such as `--color-background: var(--background)` and `--color-primary: var(--primary)` to utilities, while `:root` supplies values. `--radius` is a base token from which `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-xl`, `--radius-2xl`, `--radius-3xl`, and `--radius-4xl` are derived. The docs also show adding a new pair such as `--warning`/`--warning-foreground` in `:root` and `.dark`, then exposing it with `@theme inline`. [S5](https://www.shadcn-vue.com/docs/theming)

Dark mode overrides the same semantic variables inside `.dark`. The dark-mode guide uses a theme provider to add or remove that class, while the theming guide keeps components unaware of how the class is toggled. [S5](https://www.shadcn-vue.com/docs/theming) [S6](https://www.shadcn-vue.com/docs/dark-mode)

The CLI can instead generate inline Tailwind palette utilities by setting `tailwind.cssVariables` to `false`, but that is an initialization-time choice and switching later requires deleting and reinstalling components. The docs also make `tailwind.baseColor` a generation setting, with `gray`, `neutral`, `slate`, `stone`, and `zinc` as choices. [S4](https://www.shadcn-vue.com/docs/components-json) [S5](https://www.shadcn-vue.com/docs/theming)

The CSS variable scaffold is consumable independently of the Vue files because it lives in the app's CSS and is mapped through `@theme inline`. shadcn-vue does not document a separately versioned token package. The source, token values, Tailwind mapping, and component classes arrive as project files through the registry. [S3](https://www.shadcn-vue.com/docs/cli) [S5](https://www.shadcn-vue.com/docs/theming)

## Adopt for our system

**Adopt source ownership and a small registry-like manifest.** The open-code model fits additive migration because each app can keep its local implementation until a shared component is ready. A shared source directory can borrow the manifest idea from `components.json` for paths and dependencies without making the CLI or a generated copy the authority. This keeps the two-app migration reversible and gives the tiny team one place to review behavior. [S1](https://www.shadcn-vue.com/docs/introduction) [S4](https://www.shadcn-vue.com/docs/components-json)

**Adopt compound anatomy for the roadmap's panel/drawer, navigation, and form shells.** The explicit `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, and `DialogClose` parts make structure and accessibility reviewable, while named and scoped slots let the two apps retain domain content. That maps to the roadmap's L1 primitives and L2 composites without forcing a single workbench layout. [S8](https://www.shadcn-vue.com/docs/components/dialog) [S11](https://www.shadcn-vue.com/docs/components/form)

**Adopt `asChild` selectively and keep a token-aware `tone` API.** Merging behavior onto the in-house `Button` is valuable for triggers and links, and the roadmap already defines `tone` as `accent | cool | ok | warn | danger | idle`. Implement the shared wrapper with that enum and `size` rather than copying `variant="primary"` or `variant="destructive"` as a second semantic vocabulary. The wrapper can map each tone to existing `--accent`, `--cool`, `--ok`, `--warn`, `--danger`, and `--ink-3`/`--idle` families. [S7](https://www.shadcn-vue.com/docs/components/button) [S5](https://www.shadcn-vue.com/docs/theming)

**Adopt controlled/uncontrolled state as a deliberate contract.** `v-model:open` plus an initial `default-value` is appropriate for drawers, menus, and fields that must work locally before an app wires shared state. Keep `update:*` for Vue model synchronization and add roadmap-level verbs such as `close` or `select` only when they communicate a domain action. This is a genuine interface-convention conflict: the roadmap's verb-only event rule cannot replace `update:*` without losing the standard controlled-state contract. [S8](https://www.shadcn-vue.com/docs/components/dialog) [S9](https://www.shadcn-vue.com/docs/components/combobox) [S10](https://www.shadcn-vue.com/docs/components/data-table)

**Adopt CSS-variable indirection for bench-web, not shadcn's token names.** Bench can expose the shared variables through Tailwind v4 `@theme inline`, and content-web can consume the same variables from hand-written CSS. The shared layer should point directly to the 41-token draft, for example `--page`, `--card`, `--ink`, `--accent-bg`, `--accent-ink`, and the six tone families. This preserves the existing warm palette, the paired light/dark values, and the roadmap rule that components consume tokens only. [S5](https://www.shadcn-vue.com/docs/theming)

## Do not adopt for our system

**Do not copy the full catalog or AI Elements wholesale.** A roughly 72-component catalog and about 21 AI Elements are useful discovery material, but the inventory has only five first extraction candidates and the team supports exactly two apps. Copying breadth would create review and drift obligations before the panel, metric, navigation, form, and list surfaces are stable. [S2](https://www.shadcn-vue.com/docs)

**Do not use `tailwind.cssVariables: false` or copy literal palette utilities.** That path generates classes such as `bg-zinc-950` and `dark:bg-white`, which bypass the 41-token CSS-variable draft and cannot be shared directly with content-web's hand-written CSS. The no-raw-color rule makes the CSS-variable path mandatory for any borrowed source. [S5](https://www.shadcn-vue.com/docs/theming) [S4](https://www.shadcn-vue.com/docs/components-json)

**Do not make CLI overwrites the shared-component lifecycle.** The `add --overwrite` option can replace consumer modifications, which is the opposite of the roadmap's one-shared-component-then-adopt sequence. Keep local copies during migration, review changes manually, and delete an app copy only after the shared component has landed and the inventory confirms zero remaining usages. [S3](https://www.shadcn-vue.com/docs/cli) [S1](https://www.shadcn-vue.com/docs/introduction)

**Do not introduce `background`, `primary`, `chart-1`, `sidebar-ring`, or `radius-*` into the unified token draft just to match the reference.** Those names are coherent within shadcn-vue, but they would add speculative aliases and a radius scale that the roadmap explicitly leaves for a later decision. Where a wrapper needs a surface or focus role, document its dependency on the existing token and add a new token only with app evidence. [S5](https://www.shadcn-vue.com/docs/theming)

**Do not adopt the legacy Form abstraction as the shared form contract.** The current Form page says it is no longer actively developed and recommends the newer `Field` component, while its examples also bring in VeeValidate and Zod. That dependency and migration surface is larger than the shared form shell needed by these two apps. Treat the anatomy as a reference and choose the smallest local validation integration during the form extraction. [S11](https://www.shadcn-vue.com/docs/components/form)

## Sources

- [S1] https://www.shadcn-vue.com/docs/introduction — accessed 2026-11-28
- [S2] https://www.shadcn-vue.com/docs — accessed 2026-11-28
- [S3] https://www.shadcn-vue.com/docs/cli — accessed 2026-11-28
- [S4] https://www.shadcn-vue.com/docs/components-json — accessed 2026-11-28
- [S5] https://www.shadcn-vue.com/docs/theming — accessed 2026-11-28
- [S6] https://www.shadcn-vue.com/docs/dark-mode — accessed 2026-11-28
- [S7] https://www.shadcn-vue.com/docs/components/button — accessed 2026-11-28
- [S8] https://www.shadcn-vue.com/docs/components/dialog — accessed 2026-11-28
- [S9] https://www.shadcn-vue.com/docs/components/combobox — accessed 2026-11-28
- [S10] https://www.shadcn-vue.com/docs/components/data-table — accessed 2026-11-28
- [S11] https://www.shadcn-vue.com/docs/components/form — accessed 2026-11-28
- [S12] https://www.shadcn-vue.com/docs/changelog — accessed 2026-11-28
