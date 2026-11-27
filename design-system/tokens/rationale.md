# Unified token draft — rationale

Status: **draft**, 2026-11-27. Data source: `../inventory/variables.json` (regenerable with `../inventory/scan.mjs`). This document records, for every unified token, where its value came from and why — so any single choice can be flipped without redoing the inventory.

## Naming decision

The unified namespace follows **content-web's names**: no `--color-` prefix, fonts as `--f-*`. Reasons: the names are shorter; content-web already uses them, so only one app renames; bench-web's `--font-*` and content-web's `--f-*` collapse into `--f-*`.

Two renames break the prefix pattern and are value-matched instead:

- bench `--color-ink-secondary` → unified `--ink-2` (= content `--ink-2`, identical values)
- bench `--color-idle` → unified `--ink-3` (= content `--ink-3`, identical values). Content *also* has an `--idle` token whose dark value has drifted (`#8A857A` vs `--ink-3`'s `#7D786D`); the unified set keeps both `--ink-3` and `--idle` (content values). Bench usages of `--color-idle` preserve today's rendering by aliasing to `--ink-3`; splitting them semantically is a later, per-usage audit.

## Canonical-value rule

Where both apps define a token, **bench-web's value is canonical** in this draft. Reasons: workflow/Bench is the primary product line; bench's values trace to a documented design revision (its `styles.css` cites the workflow repo's design-system document, §01/§10 — per the header comment in bench-web's `styles.css`; external context, not scan output); content-web's dark block shows independent drift and its codebase carries stale aliases from a previous naming scheme (see the inventory analysis). Content-web's variants are recorded in the table below — flipping any row is a one-line change in `tokens.css` / `tokens.json`.

Difference types in the table:

- **格式** — case/format only (`#FAF9F6` vs `#faf9f6`, `0.10` vs `0.1`); numerically identical, no visual change either way.
- **暗色漂移** — light values identical; dark values genuinely differ. The unified draft takes bench's dark value.
- **字体栈** — font stacks differ; the draft takes bench's CJK-inclusive stacks.

## Mapping table

| Unified | Bench name | Content name | Bench light | Bench dark | Content light | Content dark | Difference |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `--page` | `--color-page` | `--page` | #FAF9F6 | #1C1B17 | #faf9f6 | #1c1b17 | 格式 |
| `--card` | `--color-card` | `--card` | #FFFFFF | #242320 | #ffffff | #242320 | 格式 |
| `--card-raised` | `--color-card-raised` | `--card-raised` | #F3F1EB | #2C2A25 | #f3f1eb | #2c2a25 | 格式 |
| `--hairline` | `--color-hairline` | `--hairline` | rgba(33, 32, 28, 0.10) | rgba(237, 234, 227, 0.10) | rgba(33, 32, 28, 0.1) | rgba(237, 234, 227, 0.1) | 格式 |
| `--hairline-strong` | `--color-hairline-strong` | `--hairline-strong` | rgba(33, 32, 28, 0.20) | rgba(237, 234, 227, 0.20) | rgba(33, 32, 28, 0.2) | rgba(237, 234, 227, 0.18) | 格式 + 暗色漂移（alpha） |
| `--ink` | `--color-ink` | `--ink` | #21201C | #EDEAE3 | #21201c | #edeae3 | 格式 |
| `--ink-2` | `--color-ink-secondary` | `--ink-2` | #6B675E | #B5B0A6 | #6b675e | #b5b0a6 | 格式（改名见上） |
| `--ink-muted` | `--color-ink-muted` | — | #716D64 | #AAA59B | — | — | Bench 独有（第四级墨色） |
| `--ink-3` | `--color-idle` | `--ink-3` | #A9A398 | #7D786D | #a9a398 | #7d786d | 格式（改名见上） |
| `--idle` | — | `--idle` | — | — | #a9a398 | #8a857a | Content 独有 |
| `--idle-bg` | `--color-idle-bg` | `--idle-bg` | #EFEDE7 | #2C2A25 | #efede7 | #2c2a25 | 格式 |
| `--accent` | `--color-accent` | `--accent` | #C1613B | #D97A4E | #c1613b | #d97a4e | 格式 |
| `--accent-ink` | `--color-accent-ink` | `--accent-ink` | #93472A | #F0A87C | #93472a | #f0a87c | 格式 |
| `--accent-bg` | `--color-accent-bg` | `--accent-bg` | #F8EAE1 | #3A2418 | #f8eae1 | #3a2418 | 格式 |
| `--cool` | `--color-cool` | `--cool` | #5C7A6B | #7FA695 | #5c7a6b | #7a9c8b | 暗色漂移 |
| `--cool-bg` | `--color-cool-bg` | `--cool-bg` | #E7EEE9 | #1E2C27 | #e7eee9 | #25332c | 暗色漂移 |
| `--ok` | `--color-ok` | `--ok` | #5C7A4A | #8FB47A | #5c7a4a | #8cae72 | 暗色漂移 |
| `--ok-bg` | `--color-ok-bg` | `--ok-bg` | #EAEFE2 | #20281B | #eaefe2 | #26301f | 暗色漂移 |
| `--warn` | `--color-warn` | `--warn` | #C1813B | #E0A25C | #c1813b | #e0a25e | 暗色漂移 |
| `--warn-bg` | `--color-warn-bg` | `--warn-bg` | #F8EFE1 | #332711 | #f8efe1 | #3a2c17 | 暗色漂移 |
| `--danger` | `--color-danger` | `--danger` | #B54A3F | #E07A6C | #b54a3f | #dd7a6c | 暗色漂移 |
| `--danger-bg` | `--color-danger-bg` | `--danger-bg` | #F7E4E0 | #3A2019 | #f7e4e0 | #3b231f | 暗色漂移 |
| `--f-display` | `--font-display` | `--f-display` | Georgia, "Source Serif 4", "Songti SC", "Noto Serif CJK SC", serif | — | Georgia, "Source Serif 4", serif | — | 字体栈（取 Bench 的 CJK 回退） |
| `--f-mono` | `--font-mono` | `--f-mono` | "SF Mono", ui-monospace, Menlo, "Cascadia Mono", "Roboto Mono", monospace | — | "SF Mono", ui-monospace, Menlo, monospace | — | 字体栈（取 Bench） |
| `--f-sans` | `--font-sans` | `--f-sans` | -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif | — | -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif | — | 字体栈（取 Bench） |
| `--text-body` | `--text-body` | — | 1rem | — | — | — | Bench 独有（字阶） |
| `--text-caption` | `--text-caption` | — | 0.8125rem | — | — | — | Bench 独有 |
| `--text-label` | `--text-label` | — | 0.875rem | — | — | — | Bench 独有 |
| `--text-section` | `--text-section` | — | 1.125rem | — | — | — | Bench 独有 |
| `--heat-0`…`--heat-4` | `--heat-0`…`--heat-4` | — | #ECEAE4 / #CFE0C3 / #A7C78F / #7AA35E / #4F7A38 | #2A2A27 / #2F4A26 / #3F6A30 / #5A8F44 / #86C06A | — | — | Bench 独有（活跃度色阶） |
| `--meter-color` | `--meter-color` | — | var(--ok) | — | — | — | Bench 组件别名（QuotaMeter.vue 中定义为 `var(--color-ok)`，统一后指向 `--ok`） |
| `--model-llm` | — | `--model-llm` | — | — | #7a6b5b | #ab9480 | Content 独有（领域扩展） |
| `--model-image` | — | `--model-image` | — | — | #ad6549 | #d17e5d | Content 独有 |
| `--model-video` | — | `--model-video` | — | — | #587987 | #7fa1ae | Content 独有 |
| `--model-speech` | — | `--model-speech` | — | — | #8a6d8f | #ad8bb2 | Content 独有 |
| `--model-local` | — | `--model-local` | — | — | #756f64 | #a49d91 | Content 独有 |
| `--model-human` | — | `--model-human` | — | — | #aaa398 | #817b70 | Content 独有 |

## Deliberately excluded

- content-web's `--tone` / `--tone-bg`: defined per-component with contextual values (`var(--accent)`, `var(--ok)`, …) — they are component-local aliases, not global tokens. The *pattern* (a `tone` prop selecting a token family) is worth adopting in component APIs; see the roadmap.
- Runtime layout variables (`--drawer-width`, `--bridge-columns`, …): component-scoped, set via `:style` bindings; they belong in component documentation, not the global token set.
- Content's used-but-undefined names (`--paper`, `--ink-1`, `--line`, `--muted`, `--mono`, `--canvas`): suspected stale aliases; excluded until the content team confirms what they should resolve to.

## Known gaps in both apps (for the roadmap)

Neither app defines spacing, radius, shadow, or motion tokens in its token blocks — those values are hardcoded inside components today. The unified set therefore starts with color/font/type-scale only; spacing and radius scales are a design decision still to make, not an inventory result.
