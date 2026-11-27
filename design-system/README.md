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

## Regenerate

From the repository root, run:

```sh
node design-system/inventory/scan.mjs
```

The default inputs resolve to sibling repositories at `../workflow/bench/web` and `../content/web`. Two positional arguments can override those app roots. Generated paths use the labels `bench-web` and `content-web`, so outputs contain no local absolute paths.
