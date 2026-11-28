# Design-system inventory

This workstream inventories the current CSS custom properties and Vue component surfaces in the Bench and Content web applications. It provides reproducible input for a future unified design token set while preserving each application’s source as the authority.

## Files

- `inventory/scan.mjs` scans CSS files, Vue style blocks, and Vue components under each app’s `src/` directory.
- `inventory/variables.json` records custom-property definitions by logical app path and usage counts.
- `inventory/components.json` records component names, logical paths, line counts, and trivially extractable prop names.
- `inventory/report.md` is a generated comparison report with variable categories and component tables.
- `inventory/duplication-analysis.md` interprets only the generated inventory data and identifies overlap and extraction candidates.
- `tokens/tokens.css` and `tokens/tokens.json` are the unified design-token draft (41 tokens), converged from both apps' actual values.
- `tokens/rationale.md` records, per token, which app each value came from and why — any single choice can be flipped from that table.
- `roadmap.md` is the component-extraction roadmap: layering, extraction order, interface conventions, docs organization, and the additive migration path for both apps.
- `research/` holds reference studies of six Vue component libraries (shadcn-vue, Reka UI, Element Plus, Naive UI, Arco Design Vue, TDesign Vue Next) — taxonomy, API conventions, and theme models, each with argued adopt / do-not-adopt judgments — plus `research/synthesis.md`, the cross-library comparison with the consolidated adoption decisions and open conflicts.
- `components/` holds the finalized specs for the first shared components, in roadmap extraction order: panel shell, metric surface, navigation, form shell, list & row, and the L1 primitives (actions and display).

## Regenerate

From the repository root, run:

```sh
node design-system/inventory/scan.mjs
```

The default inputs resolve to sibling repositories at `../workflow/bench/web` and `../content/web`. Two positional arguments can override those app roots. Generated paths use the labels `bench-web` and `content-web`, so outputs contain no local absolute paths.
