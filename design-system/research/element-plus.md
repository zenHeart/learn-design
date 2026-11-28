# Element Plus

## Positioning and distribution

Element Plus is a Vue 3 component library distributed as the `element-plus` npm package. Its installation guide recommends a package manager install, while also documenting a browser CDN path for applications that do not use a bundler ([S1 — Installation](https://element-plus.org/en-US/guide/installation)).

The Quick Start documents two registration modes. A full import registers the plugin with `app.use(ElementPlus)` and imports `element-plus/dist/index.css`. A selective import can register named components such as `ElButton`, and the documented Vite path uses `unplugin-vue-components` with `ElementPlusResolver()` plus `unplugin-auto-import` for generated component and API imports ([S2 — Quick Start](https://element-plus.org/en-US/guide/quickstart)). The same page says the package has ES-module tree shaking and recommends `unplugin-element-plus` when on-demand style imports are needed ([S2 — Quick Start](https://element-plus.org/en-US/guide/quickstart)).

Global defaults can be supplied in `app.use(ElementPlus, { size: 'small', zIndex: 3000 })`, or in an `<el-config-provider>` wrapper with props such as `size` and `z-index`. The provider also centralizes locale and service-component configuration, including message options such as `max`, `grouping`, `duration`, `showClose`, `offset`, `plain`, and `placement` ([S3 — Config Provider](https://element-plus.org/en-US/component/config-provider)).

## Taxonomy

The official component overview groups roughly 82 entries into six usage-oriented families. The current list has about 12 Basic components, 1 Configuration component, 25 Form components, 23 Data components, 9 Navigation components, 10 Feedback components, and 2 Others components ([S4 — Component Overview](https://element-plus.org/en-US/component/overview)). The grouping principle is the job a component performs in an interface. It is not a visual style hierarchy, a Vue implementation layer, or a design-token tier. For our system, that makes the overview useful as an inventory vocabulary while leaving our roadmap's L0 token, L1 primitive, L2 composite, and L3 pattern layers intact.

The Form family contains controls and form infrastructure together, including `Input`, `Select`, `Date Picker`, `Upload`, and `Form`. Data combines display, collection, and stateful data widgets such as `Table`, `Pagination`, `Tree`, `Statistic`, and `Empty`. Feedback contains transient and modal interaction such as `Dialog`, `Drawer`, `Message`, `Notification`, `Popconfirm`, and `Tooltip` ([S4 — Component Overview](https://element-plus.org/en-US/component/overview)).

## API design patterns

Element Plus uses kebab-case attributes in templates and Vue's `modelValue` contract for controlled values. `Input` documents `model-value`/`v-model`, plus props such as `maxlength`, `clearable`, `formatter`, `parser`, `disabled`, `size`, `prefix-icon`, `suffix-icon`, and `validate-event`. Its events include `blur`, `focus`, `change`, `input`, `clear`, `keydown`, and composition events. The `prefix`, `suffix`, `prepend`, and `append` slots are named slots, and the `password-icon` slot receives a scoped `{ visible }` value ([S5 — Input](https://element-plus.org/en-US/component/input.html)).

The OTP example makes the event contract explicit. It documents `update:modelValue` for model synchronization and also `change`, `finish`, `focus`, and `blur`, with a `separator` slot and `focus` and `blur` exposed methods ([S6 — Input OTP](https://element-plus.org/en-US/component/input-otp)). This gives us a concrete convention for `v-model` events while preserving verb-based interaction events.

`Select` follows the same controlled-value model with props such as `multiple`, `options`, and `props`. It emits `change`, `visible-change`, `remove-tag`, `clear`, `blur`, `focus`, `popup-scroll`, and `end-reached`. Its slots include `header`, `footer`, `prefix`, and `empty`, with scoped `tag`, `label`, and `loading` slots. The component exposes `focus`, `blur`, and `selectedLabel` ([S7 — Select](https://element-plus.org/en-US/component/select)).

`Dialog` uses a boolean `model-value`/`v-model` to control visibility and supports `title`, `width`, and `before-close`. It has default, `header`, and `footer` slots, emits `open`, `opened`, `close`, `closed`, `open-auto-focus`, and `close-auto-focus`, and exposes `resetPosition` and `handleClose` ([S8 — Dialog](https://element-plus.org/en-US/component/dialog)).

Form validation has a model-and-rules shape. `el-form` accepts `model`, `rules`, `label-position`, `label-width`, `show-message`, `status-icon`, `validate-on-rule-change`, `disabled`, and `scroll-to-error`. `el-form-item` addresses nested fields with a `prop` path such as `"a.b.0"` or `['a', 'b', '0']`, and supports `label`, `rules`, `error`, and `validate-status`. The docs identify async-validator as the validation engine. Form methods include `validate`, `validateField`, `resetFields`, `scrollToField`, and `clearValidate`, while the instance also exposes `fields`, `getField`, and `setInitialValues`. Form-item methods include `validate`, `resetField`, and `clearValidate`, with default, `label`, and `error` slots ([S9 — Form](https://element-plus.org/en-US/component/form)).

The TypeScript examples import `FormInstance` and `FormRules` from `element-plus`, create a `ref<FormInstance>()`, and parameterize `FormRules` with the form model type. This illustrates an exported-instance plus generic-rules approach that lets a template ref and rule paths stay typed ([S9 — Form](https://element-plus.org/en-US/component/form)).

Across these APIs, props describe state and configuration, `update:modelValue` handles controlled state, verb-named events report interaction, named slots provide structural escape hatches, and exposed methods cover focus, validation, positioning, and selection. Several components also accept renderable subcontent through slots, but the documented default extension point remains template slots rather than a required render-function column API ([S5 — Input](https://element-plus.org/en-US/component/input.html), [S7 — Select](https://element-plus.org/en-US/component/select), [S8 — Dialog](https://element-plus.org/en-US/component/dialog)).

## Token and theme model

Element Plus styles are generated from Sass and emitted as `--el-*` CSS custom properties. The theming guide shows global variables such as `--el-color-primary`, component variables such as `--el-tag-bg-color`, and runtime reads and writes through `getComputedStyle` and an element's `style` object. The guide recommends scoping overrides to a component class when a change is local, while root variables provide broad defaults ([S10 — Customize Theme](https://element-plus.org/en-US/guide/theming)).

The Sass source has a `$colors` map with base roles such as `primary`, `success`, `warning`, `danger`, `error`, and `info`. The guide documents `@forward` overrides for that map and distinguishes global variables from component variables. It also documents on-demand style handling with `unplugin-element-plus` and the `useSource` option ([S10 — Customize Theme](https://element-plus.org/en-US/guide/theming)). The resulting token granularity is larger than a small semantic palette because it includes global colors, typography and layout variables, and component-specific variables. The CSS names are vendor-prefixed and are not a neutral cross-application namespace.

Dark mode is class based. The dark-mode guide instructs applications to add `dark` to `html`, import `element-plus/theme-chalk/dark/css-vars.css`, and override variables under `html.dark`, for example `--el-bg-color`. It also documents Sass overrides through the dark variable source ([S11 — Dark Mode](https://element-plus.org/en-US/guide/dark-mode)). This is an explicit opt-in class switch, so it does not by itself implement our inherited `prefers-color-scheme` plus `.dark` convention.

The CSS variables can be consumed independently of component markup because the docs show them being read and assigned from ordinary DOM elements and class scopes. Their useful values still depend on loading Element Plus's generated stylesheet or reproducing its variable graph ([S10 — Customize Theme](https://element-plus.org/en-US/guide/theming)).

## Adopt for our system

Adopt the separation between full registration, selective registration, and an optional provider. It gives two Vue 3 + Vite apps a gradual path from local copies to shared components. We can let each app import only the shared components it has migrated while retaining a single `app.use` or root provider for locale and overlay defaults. This follows Element Plus's documented installation choices without forcing a synchronized big-bang migration ([S2 — Quick Start](https://element-plus.org/en-US/guide/quickstart), [S3 — Config Provider](https://element-plus.org/en-US/component/config-provider)).

Adopt the API shape of explicit controlled values, `update:modelValue`, verb-named events, named/scoped slots, and small exposed methods. It maps cleanly to the roadmap's `open`, `active`, and `disabled` state booleans and its event verbs such as `close` and `select`. For our extracted panel/drawer and form shells, expose only task-level methods such as `focus`, `validate`, `reset`, and `clearValidate`, using the narrower surface demonstrated by Element Plus rather than leaking DOM internals ([S8 — Dialog](https://element-plus.org/en-US/component/dialog), [S9 — Form](https://element-plus.org/en-US/component/form)).

Adopt the model-plus-rules form contract and typed `FormInstance`/`FormRules` pattern. A shared form shell can preserve `prop` paths, async rules, and typed template refs while translating its visual states to our `--ok`, `--warn`, and `--danger` families. This is an additive extraction candidate because both applications already contain form work and the validation boundary is explicit ([S9 — Form](https://element-plus.org/en-US/component/form)).

Use the idea of a namespaced semantic variable layer, but map it to our existing CSS custom properties. For example, a shared status component can select `--accent`, `--cool`, `--ok`, `--warn`, `--danger`, or `--idle` from its `tone` prop, while surfaces and text use `--card`, `--page`, `--ink`, and `--ink-muted`. This preserves Element Plus's semantic indirection while obeying the roadmap's single 41-token draft and tokens-only styling rule ([S10 — Customize Theme](https://element-plus.org/en-US/guide/theming)).

Treat a provider as an integration boundary for locale, overlay defaults, or component defaults, not as the token source. The two apps can mount it independently during additive migration, while the CSS token file remains the shared source that both Tailwind `@theme` and hand-written CSS can consume ([S3 — Config Provider](https://element-plus.org/en-US/component/config-provider)).

## Do not adopt for our system

Do not copy the `--el-*` namespace or its Sass-generated variable graph into the draft. Element Plus's variables are numerous and component-specific, while our 41-token namespace intentionally centralizes warm-paper surfaces and the six tone families for a tiny team. Adding a second token vocabulary would create the same cross-app duplication that the inventory analysis is trying to remove ([S10 — Customize Theme](https://element-plus.org/en-US/guide/theming)).

Do not make dark mode depend on an Element Plus-only `html.dark` setup. Our roadmap already defines inherited `prefers-color-scheme` with `.dark` as an explicit override. A shared component should read the existing CSS variables and inherit that decision instead of requiring each app to import and maintain a separate dark variable sheet ([S11 — Dark Mode](https://element-plus.org/en-US/guide/dark-mode)).

Do not require Sass compilation or `unplugin-element-plus` to define shared tokens. Bench-web's Tailwind v4 `@theme` layer and content-web's hand-written CSS need the same plain custom properties, and a Sass map would add a build-time dependency to a team that does not publish the library externally ([S10 — Customize Theme](https://element-plus.org/en-US/guide/theming)).

Do not reproduce the full 82-component surface or its category breadth. Our roadmap calls for a small extraction order around panel/drawer, metric surfaces, navigation, form shells, and lists. The official taxonomy is a useful audit checklist, but adopting all of it would expand maintenance before shared usage has justified each component ([S4 — Component Overview](https://element-plus.org/en-US/component/overview)).

Do not expose arbitrary CSS-variable writes as a runtime theme editor. Element Plus documents direct reads and writes of CSS variables, but our constraints explicitly exclude a runtime theme editor. Shared components should accept semantic `tone` and state props and resolve them to existing tokens at build or render time ([S10 — Customize Theme](https://element-plus.org/en-US/guide/theming)).

## Sources

| ID | Level | URL | Accessed |
| --- | --- | --- | --- |
| S1 | L0 official | [Installation](https://element-plus.org/en-US/guide/installation) | 2026-11-28 |
| S2 | L0 official | [Quick Start](https://element-plus.org/en-US/guide/quickstart) | 2026-11-28 |
| S3 | L0 official | [Config Provider](https://element-plus.org/en-US/component/config-provider) | 2026-11-28 |
| S4 | L0 official | [Component Overview](https://element-plus.org/en-US/component/overview) | 2026-11-28 |
| S5 | L0 official | [Input](https://element-plus.org/en-US/component/input.html) | 2026-11-28 |
| S6 | L0 official | [Input OTP](https://element-plus.org/en-US/component/input-otp) | 2026-11-28 |
| S7 | L0 official | [Select](https://element-plus.org/en-US/component/select) | 2026-11-28 |
| S8 | L0 official | [Dialog](https://element-plus.org/en-US/component/dialog) | 2026-11-28 |
| S9 | L0 official | [Form](https://element-plus.org/en-US/component/form) | 2026-11-28 |
| S10 | L0 official | [Customize Theme](https://element-plus.org/en-US/guide/theming) | 2026-11-28 |
| S11 | L0 official | [Dark Mode](https://element-plus.org/en-US/guide/dark-mode) | 2026-11-28 |
