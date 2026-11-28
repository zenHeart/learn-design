# Arco Design Vue

## Positioning and distribution

Arco Design Vue is ByteDance's Vue 3 implementation of the Arco Design system. The package is published as `@arco-design/web-vue`, and the official README describes more than 60 crafted components, TypeScript support, and theme customization through Less variables or DesignLab ([S1 — Arco Design Vue README](https://github.com/arco-design/arco-design-vue)). The package is installed with `npm install @arco-design/web-vue`. A full Vite import registers `ArcoVue` and loads `@arco-design/web-vue/dist/arco.css`, while on-demand use can be wired through `unplugin-vue-components` and `ArcoResolver` ([S2 — Vue getting started](https://arco.design/vue/en-US/docs/start)).

The start guide also documents a global component prefix through `app.use(ArcoVue, { componentPrefix: 'arco' })`, manual style imports for function components such as `@arco-design/web-vue/es/message/style/css.js`, and a Vite plugin from `@arco-plugins/vite-vue` for automatic style loading ([S2 — Vue getting started](https://arco.design/vue/en-US/docs/start), [S3 — Arco Vue plugins](https://github.com/arco-design/arco-plugins)). This gives a migration choice between one CSS entry point and per-component imports, although both apps would need to agree on the resolver and style mode before sharing a component.

The Vue package sits beside a separate Arco React component library, DesignLab, Material Market, and Icon Box in the official ecosystem description ([S1 — Arco Design Vue README](https://github.com/arco-design/arco-design-vue)). DesignLab is the vendor's visual theme and token workflow. Its guideline says the style-platform variables are independent of a component library, while the component library consumes those variables as a recommended implementation ([S4 — DesignLab guideline](https://arco.design/docs/designlab/guideline)). The Vue documentation does not present a cross-framework API parity contract. It points to the separate React package, so prop and event parity between Vue and React should not be inferred from the shared brand alone ([S1 — Arco Design Vue README](https://github.com/arco-design/arco-design-vue)).

## Taxonomy

The official Vue route table groups the documented components by interface role. Counting the current English routes gives approximately 4 Common, 4 Layout, 19 Data Display, 21 Data Entry, 10 Feedback, 6 Navigation, and 10 Other entries. The count includes the Icon documentation page and is an inventory snapshot rather than a version promise ([S5 — Arco Vue documentation routes](https://github.com/arco-design/arco-design-vue/blob/main/packages/arco-vue-docs/router.ts)).

| Official group | Approximate count | Representative entries |
| --- | ---: | --- |
| Common | 4 | `Button`, `Icon`, `Link`, `Typography` |
| Layout | 4 | `Divider`, `Grid`, `Layout`, `Space` |
| Data Display | 19 | `Avatar`, `Card`, `List`, `Table`, `Tabs`, `Tree` |
| Data Entry | 21 | `Form`, `Input`, `Select`, `DatePicker`, `Upload` |
| Feedback | 10 | `Alert`, `Drawer`, `Message`, `Modal`, `Notification`, `Progress` |
| Navigation | 6 | `Breadcrumb`, `Menu`, `Pagination`, `Steps` |
| Other | 10 | `Affix`, `Anchor`, `ConfigProvider`, `Trigger`, `Watermark` |

The grouping principle is the job a component performs in a product interface. Data Entry combines controls with `Form`, Feedback combines status and overlay communication, and Other contains integration or positioning utilities such as `ConfigProvider` and `Trigger` ([S5 — Arco Vue documentation routes](https://github.com/arco-design/arco-design-vue/blob/main/packages/arco-vue-docs/router.ts)). That is a useful inventory vocabulary for our duplication analysis, but it is separate from our L0 token, L1 primitive, L2 composite, and L3 pattern layers.

## API design patterns

Arco exposes Vue props in kebab-case in templates and uses corresponding TypeScript names in its declarations. Controlled values conventionally use `model-value`, with `default-value` for an uncontrolled initial value. Components add named models when there is another controlled state, for example `popup-visible` on `Select`, `visible` on `Modal`, `checked` on `Checkbox`, `active-key` on `Tabs`, `selected-keys` on `Tree`, and `file-list` on `Upload` ([S6 — Arco Input](https://arco.design/vue/component/input), [S7 — Arco Select](https://arco.design/vue/component/select), [S8 — Arco Modal](https://arco.design/vue/component/modal)). The Vue examples use `<a-input v-model="value">` and `<a-select v-model="value">`, so a single-value control does not require a named `v-model` argument ([S6 — Arco Input](https://arco.design/vue/component/input), [S7 — Arco Select](https://arco.design/vue/component/select)).

Events use kebab-case names in templates and describe the interaction or state transition. `Input` documents `input`, `change`, `press-enter`, `clear`, `focus`, and `blur`, while `Select` documents `change`, `clear`, and `popup-visible-change`. Form submission uses `submit`, `submit-success`, and `submit-failed` ([S6 — Arco Input](https://arco.design/vue/component/input), [S7 — Arco Select](https://arco.design/vue/component/select), [S9 — Arco Form](https://arco.design/vue/component/form)). The naming is close to our verb-event convention, but the package uses component-specific event names rather than one cross-component event vocabulary.

The slot surface is mostly named Vue slots with a default slot for primary content. `Input` has `prefix`, `prepend`, `suffix`, and `append`, `Button` has an `icon` slot, `FormItem` has `label`, `help`, and `extra`, and `Select` includes `prefix`, `option`, and `empty` slots ([S6 — Arco Input](https://arco.design/vue/component/input), [S10 — Arco Button](https://arco.design/vue/component/button), [S9 — Arco Form](https://arco.design/vue/component/form), [S7 — Arco Select](https://arco.design/vue/component/select)). The component pages document slot parameters where a slot needs context, but their normal extension path is template slots rather than a universal render-prop convention ([S7 — Arco Select](https://arco.design/vue/component/select)).

The form contract is model-plus-rules. `a-form` accepts a `model` object, a `rules` record, `layout` values `horizontal`, `vertical`, or `inline`, and `scroll-to-first-error`. `a-form-item` addresses a field with `field`, can set `validate-trigger` to `change`, `input`, `focus`, or `blur`, and can display a `validate-status` of `success`, `warning`, `error`, or `validating` ([S9 — Arco Form](https://arco.design/vue/component/form)).

The form emits `submit` with values and validation errors, plus `submit-success` and `submit-failed`. A template ref exposes `validate`, `validateField`, `resetFields`, `clearValidate`, `setFields`, and `scrollToField`. The validation methods return promises. The public types include `FieldRule`, `FieldData`, `ValidatedError`, `ValidateStatus`, and `ValidateTrigger`, with rule fields such as `required`, `minLength`, `maxLength`, `match`, and a custom validator callback ([S9 — Arco Form](https://arco.design/vue/component/form)). This is a concrete ref boundary for a shared form shell, rather than requiring callers to reach into every input.

`Input` exposes native-like `focus` and `blur` methods, and its props include `allow-clear`, `readonly`, `error`, `max-length`, and `disabled` ([S6 — Arco Input](https://arco.design/vue/component/input)). `Button` illustrates the library's appearance vocabulary with `type` values `secondary`, `primary`, `dashed`, `outline`, or `text`, `status` values `normal`, `warning`, `success`, or `danger`, `size` values `mini`, `small`, `medium`, or `large`, and state props such as `long`, `loading`, and `disabled` ([S10 — Arco Button](https://arco.design/vue/component/button)).

The Vue package is written in TypeScript and publishes declaration files through its package entry. Component documentation exposes named types such as `ButtonProps` and the form types above, so a `ref` to a component instance and the rule record can be checked by the compiler ([S1 — Arco Design Vue README](https://github.com/arco-design/arco-design-vue), [S9 — Arco Form](https://arco.design/vue/component/form)). The official materials do not describe a rule that Vue, React, and other Arco implementations must share identical prop or event names. That absence matters when deciding whether a cross-framework abstraction is justified.

## Token and theme model

Arco's Vue theme guide describes a Less-first pipeline. The default theme defines global variables, and component styles expose fine-grained Less variables through files such as `@arco-design/web-vue/es/button/style/token.less`. An application can import `dist/arco.less` or `es/index.less` and pass `modifyVars` to Vite's Less preprocessor, for example changing the `arcoblue-6` value ([S11 — Vue theme customization](https://arco.design/vue/en-US/docs/theme)). This is a compile-time configuration path rather than a runtime theme editor.

The generated CSS also exposes custom properties. Arco's Vue theme source places variables on `body`, including `--color-white`, `--color-bg-popup`, `--color-text-1` through `--color-text-4`, `--color-fill-1` through `--color-fill-4`, `--border-radius-*`, and component variables. Its color source provides palette scales such as `--red-1` through `--red-10`, `--arcoblue-1` through `--arcoblue-10`, `--green-1` through `--green-10`, and semantic aliases such as `--primary-*`, `--success-*`, and `--danger-*` ([S12 — Arco Vue theme CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/theme/css-variables.less), [S13 — Arco Vue color CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/color/css-variables.less)). The naming therefore has both global palette layers and component-level aliases rather than one flat semantic list.

The normal dark-mode switch is the `arco-theme` attribute. The dark-mode guide shows `document.body.setAttribute('arco-theme', 'dark')` and removing the attribute for light mode. The generated stylesheet overrides the variables under `body[arco-theme='dark']` ([S14 — Arco dark mode](https://arco.design/vue/en-US/docs/dark), [S12 — Arco Vue theme CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/theme/css-variables.less)). DesignLab also documents a partial-dark variant by changing the theme tag and applying the attribute to a selected subtree, which makes dark scope a theme-system decision rather than component-local state ([S15 — DesignLab partial dark mode](https://arco.design/docs/designlab/partial-dark-mode)).

DesignLab can publish a generated theme package. The official usage page installs `@arco-themes/theme-line`, then imports either `@arco-themes/theme-line/index.less` or `@arco-themes/theme-line/css/arco.css`, with the package version matched to the component library version ([S16 — DesignLab theme package](https://arco.design/docs/designlab/use-theme-package)). The CSS artifact can be loaded without importing Vue component JavaScript, and the DesignLab guideline treats the variable set as an independent style platform ([S4 — DesignLab guideline](https://arco.design/docs/designlab/guideline), [S16 — DesignLab theme package](https://arco.design/docs/designlab/use-theme-package)). The practical contract is still the generated Arco variable names and the matching component CSS version.

## Adopt for our system

Adopt Arco's distinction between global semantic roles and component aliases as a token-design idea. A shared `Button`, `Field`, or `Panel` can consume a small role set such as `--accent`, `--accent-bg`, `--ink`, `--card`, and `--hairline`, while its CSS maps component states to those roles. This preserves the indirection that makes Arco's `--color-text-*`, `--color-fill-*`, and component variables useful without adding a second palette to our 41-token draft ([S12 — Arco Vue theme CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/theme/css-variables.less)).

Adopt the controlled-value and named-state convention. `model-value` with `default-value`, plus explicit models such as `popup-visible` or `active-key`, gives our panel, drawer, navigation, and form components a clear distinction between the canonical value and independently controlled state ([S6 — Arco Input](https://arco.design/vue/component/input), [S7 — Arco Select](https://arco.design/vue/component/select)). We should translate the names to the roadmap's Vue convention where needed, keeping `open`, `active`, and `disabled` as the shared state vocabulary.

Adopt the bounded form-ref contract. `validate`, `validateField`, `resetFields`, `clearValidate`, and `scrollToField` cover the operations both apps need while leaving validation internals private ([S9 — Arco Form](https://arco.design/vue/component/form)). A typed `FieldRule`-style record can be shared across the apps, and error or warning presentation can map to the existing `danger` and `warn` tone families.

Adopt the role-based taxonomy as a planning index, not as an instruction to reproduce the catalog. It helps compare our duplication inventory with Data Display, Data Entry, Feedback, and Navigation work, while our roadmap still decides which L1 primitive or L2 composite is worth extracting ([S5 — Arco Vue documentation routes](https://github.com/arco-design/arco-design-vue/blob/main/packages/arco-vue-docs/router.ts)).

Adopt the generated CSS artifact idea only at build time. A checked-in `tokens.css` can serve Tailwind v4 `@theme` in bench-web and ordinary selectors in content-web, giving both apps an independently consumable source while the shared components arrive additively. Arco's theme-package workflow demonstrates the distribution shape, but our repository should retain ownership of the token names and values ([S16 — DesignLab theme package](https://arco.design/docs/designlab/use-theme-package)).

## Do not adopt for our system

Do not make Less `modifyVars` the source of truth. Arco's documented customization path depends on Less preprocessing and a large `@` variable graph, while our two apps need the same plain CSS custom properties in Tailwind `@theme` and hand-written CSS. Keeping Less as a required layer would add a build contract for a very small team and would make additive migration harder ([S11 — Vue theme customization](https://arco.design/vue/en-US/docs/theme)).

Do not copy the full Arco palette scale or its variable graph. Names such as `--arcoblue-1` through `--arcoblue-10` and the component-specific aliases support a broad product system, but our warm paper palette already has six tone families and 41 intentionally narrow tokens. Introducing both vocabularies would violate the tokens-only boundary by encouraging local raw palette choices ([S12 — Arco Vue theme CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/theme/css-variables.less), [S13 — Arco Vue color CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/color/css-variables.less)).

Do not let components own `arco-theme` or a subtree dark-mode switch. Our roadmap inherits dark mode from `prefers-color-scheme` with `.dark` as an explicit override, and components should only read inherited variables. A body attribute or partial-dark subtree would create a second scheme decision that the two apps would have to coordinate ([S14 — Arco dark mode](https://arco.design/vue/en-US/docs/dark), [S15 — DesignLab partial dark mode](https://arco.design/docs/designlab/partial-dark-mode)).

Do not adopt DesignLab as a runtime theme editor or publish theme packages as a product surface. The repository has no runtime theme editor and no external distribution plan. A build-time CSS file is enough for our two consumers, and the token source should remain a small internal contract rather than a versioned ecosystem package ([S16 — DesignLab theme package](https://arco.design/docs/designlab/use-theme-package)).

Do not reproduce the roughly 74-entry component surface or its resolver and style-plugin matrix. The taxonomy is valuable for comparison, but our duplication analysis points first to panels, drawers, forms, navigation, metrics, and lists. Extracting only those targets keeps shared components supportable while each app retains its local copy during migration ([S2 — Vue getting started](https://arco.design/vue/en-US/docs/start), [S5 — Arco Vue documentation routes](https://github.com/arco-design/arco-design-vue/blob/main/packages/arco-vue-docs/router.ts)).

Do not infer cross-framework API parity. Arco documents a separate React library but does not state that Vue and React props, events, or slots are a compatibility contract ([S1 — Arco Design Vue README](https://github.com/arco-design/arco-design-vue)). Our shared layer serves two Vue apps, so introducing an abstraction for other frameworks would increase API surface without a consumer.

## Sources

| ID | Level | URL | Accessed |
| --- | --- | --- | --- |
| S1 | L0 official | [Arco Design Vue README](https://github.com/arco-design/arco-design-vue) | 2026-11-28 |
| S2 | L0 official | [Vue getting started](https://arco.design/vue/en-US/docs/start) | 2026-11-28 |
| S3 | L0 official | [Arco Vue plugins](https://github.com/arco-design/arco-plugins) | 2026-11-28 |
| S4 | L0 official | [DesignLab guideline](https://arco.design/docs/designlab/guideline) | 2026-11-28 |
| S5 | L0 official | [Arco Vue documentation routes](https://github.com/arco-design/arco-design-vue/blob/main/packages/arco-vue-docs/router.ts) | 2026-11-28 |
| S6 | L0 official | [Arco Input](https://arco.design/vue/component/input) | 2026-11-28 |
| S7 | L0 official | [Arco Select](https://arco.design/vue/component/select) | 2026-11-28 |
| S8 | L0 official | [Arco Modal](https://arco.design/vue/component/modal) | 2026-11-28 |
| S9 | L0 official | [Arco Form](https://arco.design/vue/component/form) | 2026-11-28 |
| S10 | L0 official | [Arco Button](https://arco.design/vue/component/button) | 2026-11-28 |
| S11 | L0 official | [Vue theme customization](https://arco.design/vue/en-US/docs/theme) | 2026-11-28 |
| S12 | L0 official | [Arco Vue theme CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/theme/css-variables.less) | 2026-11-28 |
| S13 | L0 official | [Arco Vue color CSS variables](https://github.com/arco-design/arco-design-vue/blob/main/packages/web-vue/components/style/color/css-variables.less) | 2026-11-28 |
| S14 | L0 official | [Arco dark mode](https://arco.design/vue/en-US/docs/dark) | 2026-11-28 |
| S15 | L0 official | [DesignLab partial dark mode](https://arco.design/docs/designlab/partial-dark-mode) | 2026-11-28 |
| S16 | L0 official | [DesignLab theme package](https://arco.design/docs/designlab/use-theme-package) | 2026-11-28 |
