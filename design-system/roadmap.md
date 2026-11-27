# Component extraction roadmap

Status: **draft**, 2026-11-27. Inputs: `inventory/report.md` (reproducible scan), `inventory/duplication-analysis.md`, `tokens/` (unified token draft). This roadmap is a plan, not a commitment: whether the component library is formally chartered, and whether it lives in learn-design or as a standalone package, is a product decision still open.

## Starting position

- Two Vue 3 + Vite apps (bench-web on Tailwind v4 `@theme`, content-web on hand-written CSS) share one warm paper-like palette under two naming conventions, and share **functional** component groups (panels/drawers, forms, metric surfaces, navigation, lists) with almost no shared component names.
- bench-web's tokens trace to a workflow-repo design document (`docs/design-system/` in the workflow repo). That document stays the bench-local reference; this workstream is the **cross-product** source for tokens and shared components, and the two must be reconciled at charter time rather than silently forked.
- Precedent checked and rejected: the `zen-ui` repo (2018 Vue component experiment, untouched for 8 years) — reviving it costs more than building on this inventory.
- Context note: the framing in this section (Tailwind v4 `@theme`, the workflow design document, the `zen-ui` precedent, the dark-mode mechanism) comes from the two apps' repositories and project history, not from the inventory scan; scan-derived claims cite `inventory/` files.

## Layering (following mature open-source component libraries)

Modeled on the organization used by established libraries (Primer, Shoelace, Radix-style headless projects): tokens at the bottom, small primitives above them, composites on top, documentation and examples as a first-class layer — not an afterthought.

| Layer | Contents | This workstream's state |
| --- | --- | --- |
| L0 Tokens | Colors, fonts, type scale (this draft); spacing/radius/motion still to design | Draft done (`tokens/`) |
| L1 Primitives | Button, Field/Input, Card, Pill/Tag, Meter, Hairline/Divider | Not started |
| L2 Composites | Panel/Drawer shell, Navigation (tree/list), Form shell, Metric surface, List/Row | Candidates identified |
| L3 Patterns | Workbench layouts, cockpit surfaces | Out of scope until L2 lands |
| Docs & examples | One page per component: usage, props, token dependencies, live example | Organization defined below |

## Extraction order (from the duplication analysis)

1. **Panel / Drawer shell** — bench `SideDrawer` and content `ProviderManagementDrawer` / `WorkflowSidePanel`. Highest structural overlap; also owns the runtime-variable pattern (`--drawer-width`) that should become a documented prop contract.
2. **Metric surface** — bench `MetricCard` / content `MetricTileGrid`. Small, token-dense, low risk; a good first proof of the token pipeline.
3. **Navigation primitives** — bench `DocsNavigation` / `NavList`, content `ResourceTreeNavigator` and the `*Navigator` family. Shared item/active/nesting semantics.
4. **Form shell & field states** — bench `Task*Form` family, content `*Form` / `*Editor` family. Shared label/control/validation-state styling; domain fields stay in the apps.
5. **List & row surface** — bench `RuntimeSessionRow` and list components, content `MusicQueueList` / `QuotaPoolList`. Density and separator conventions.

Each extraction is one PR per app pair: shared component lands first, then each app adopts it behind its existing screens, then the local copy is deleted.

## Interface conventions

- **Props**: `tone` (enum: `accent | cool | ok | warn | danger | idle`, mirroring the token families and content-web's existing `--tone` alias pattern), `size` (`sm | md | lg` once a spacing scale exists), boolean state props named as states (`open`, `active`, `disabled`), events named as verbs (`close`, `select`).
- **Styling**: components consume tokens only — no raw hex/rem literals for color; layout literals allowed until the spacing scale is designed. Dark mode is inherited from the token layer (both apps already switch via `prefers-color-scheme` + `.dark`); components must not implement their own scheme logic.
- **Accessibility baseline**: `:focus-visible` treatment consistent across apps (today each app hand-rolls it in global CSS); contrast pairs come from the token table (ink on card/page, accent-ink on accent-bg) — do not invent new pairs inside components.
- **Naming**: shared components drop app prefixes; file names in PascalCase matching the component name, as both apps already do.

## Documentation & examples organization

- Component docs live in learn-design's VitePress site (`docs/`), one page per component with the frontmatter the site requires (`title`, `description`), and get registered in the site index (`llms.txt`) when published.
- Each page: purpose → live example → props table → token dependencies → per-app adoption status (bench / content: adopted, aliased, pending).
- Examples are small standalone `.vue` demos kept beside the component source and rendered into the docs page; examples must run on tokens alone so they work before any app adopts the component.

## Migration path for the two apps (additive first)

1. **Adopt `tokens.css` additively** — each app loads the unified tokens alongside its own and nothing is renamed, but the two apps differ. In bench-web the unified names are genuinely new (bench uses `--color-*` / `--font-*`), so the file can load in any order without collisions and nothing changes visually. In content-web the unified names are its own existing names, so `tokens.css` must load *before* content's own `styles.css`, letting the existing definitions win — also visually neutral, with the unified file acting as the fallback layer. Loading it after would silently overwrite the ten dark-drifted pairs and the font stacks; adopting the unified values is step 2's deliberate decision, not a load-order accident.
2. **Alias bridge** — point each app's existing names at the unified ones (bench `@theme`: `--color-accent: var(--accent);`; content mostly already uses the unified names and only aligns its drifted dark values when ready). Old names keep working; rendering is preserved by construction — for bench `--color-idle`, alias to `--ink-3` (its value twin), not `--idle`.
3. **Component-by-component adoption** in the extraction order above.
4. **Remove aliases** once an app's usages of an old name reach zero (checkable by re-running the inventory scan).

## Governance

- Single source: this `design-system/` directory. Token changes go through PR review with a regenerated inventory diff attached.
- Any new token must name its source (an app need, with file evidence) — no speculative tokens.
- Re-run `inventory/scan.mjs` after each app release cycle; the rename-pair table is the drift alarm: new drifted pairs or new used-but-undefined names get flagged in review.
