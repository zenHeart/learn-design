# Design-system inventory

This workstream inventories the current CSS custom properties and Vue component surfaces in the Bench and Content web applications. It provides reproducible input for a future unified design token set while preserving each application’s source as the authority.

## Files

- `inventory/scan.mjs` scans CSS files, Vue style blocks, and Vue components under each app’s `src/` directory.
- `inventory/variables.json` records custom-property definitions by logical app path and usage counts.
- `inventory/components.json` records component names, logical paths, line counts, and trivially extractable prop names.
- `inventory/report.md` is a generated comparison report with variable categories and component tables.
- `inventory/duplication-analysis.md` interprets only the generated component inventory and identifies overlap and extraction candidates.

## Regenerate

From the repository root, run:

```sh
node design-system/inventory/scan.mjs
```

The default inputs resolve to sibling repositories at `../workflow/bench/web` and `../content/web`. Two positional arguments can override those app roots. Generated paths use the labels `bench-web` and `content-web`, so outputs contain no local absolute paths.
