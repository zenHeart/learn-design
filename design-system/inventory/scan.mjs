#!/usr/bin/env node
// Design-system inventory scanner.
// Scans two Vue web apps (bench-web, content-web) and produces a reproducible
// inventory of CSS custom properties and Vue components.
//
// Scope (documented so the numbers are interpretable):
// - Definitions: `--name: value;` in `.css` files (full text) and in `.vue`
//   `<style>` blocks under each app's `src/`.
// - Inline sets: `'--name':` keys in `.vue` files (runtime style bindings,
//   e.g. :style="{ '--drawer-width': ... }") — these are component-scoped
//   runtime variables, not stylesheet definitions.
// - Usages: `var(--name)` occurrences in `.css` files and in `.vue` files,
//   each occurrence counted exactly once: `.vue` `<style>` text is counted
//   together with the stylesheets, and the rest of the `.vue` file
//   (template/script) is counted separately — never both.
// - Props: prop names from `defineProps<{ ... }>()` type literals,
//   `defineProps({ ... })` runtime objects and Options-API `props: { ... }`,
//   taking top-level keys only.
// Generated outputs contain no absolute paths: apps are labelled
// `bench-web` / `content-web` and file paths are relative to each app's src/.
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(new URL('../..', import.meta.url).pathname);
const defaults = [path.resolve(repoRoot, '../workflow/bench/web'), path.resolve(repoRoot, '../content/web')];
const roots = [0, 1].map((index) => path.resolve(repoRoot, process.argv[index + 2] || defaults[index]));
const apps = [
  { label: 'bench-web', root: roots[0] },
  { label: 'content-web', root: roots[1] },
];
const outputDir = path.resolve(repoRoot, 'design-system/inventory');

function filesUnder(dir, extension) {
  if (!fs.existsSync(dir)) return [];
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...filesUnder(full, extension));
    else if (entry.isFile() && full.endsWith(extension)) result.push(full);
  }
  return result.sort();
}

function logicalPath(app, file) {
  return `${app.label}/${path.relative(path.join(app.root, 'src'), file).split(path.sep).join('/')}`;
}

function styleContent(source) {
  return [...source.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi)].map((match) => match[1]).join('\n');
}

// Top-level keys of an object literal body: split on separators that sit at
// brace/bracket/paren depth 0, so keys of nested object types are not
// mistaken for props.
function topLevelKeys(body) {
  const keys = [];
  let depth = 0;
  let segment = '';
  const flush = () => {
    const match = segment.match(/^\s*(?:readonly\s+)?['"]?([A-Za-z_$][\w$-]*)['"]?\s*\??\s*:/);
    if (match) keys.push(match[1]);
    segment = '';
  };
  for (const ch of body) {
    if (ch === '{' || ch === '[' || ch === '(') depth++;
    else if (ch === '}' || ch === ']' || ch === ')') depth--;
    if (depth === 0 && (ch === ';' || ch === ',' || ch === '\n')) flush();
    else segment += ch;
  }
  flush();
  return keys;
}

function extractProps(source) {
  const props = new Set();
  // Generic form: defineProps<{ ... }>() — the capture is the type literal's
  // body; the trailing `}>()` anchor skips over nested object types.
  for (const match of source.matchAll(/defineProps\s*<\s*\{([\s\S]*?)\}\s*>\s*\(/g)) {
    for (const key of topLevelKeys(match[1])) props.add(key);
  }
  // Runtime form: defineProps({ ... })
  for (const match of source.matchAll(/defineProps\s*\(\s*\{([\s\S]*?)\}\s*\)/g)) {
    for (const key of topLevelKeys(match[1])) props.add(key);
  }
  for (const block of source.matchAll(/props\s*:\s*\{([\s\S]*?)\}/g)) {
    for (const prop of block[1].matchAll(/(?:^|[,;])\s*['"]?([A-Za-z_$][\w$-]*)['"]?\s*(?:\?|:)/g)) props.add(prop[1]);
  }
  return [...props].sort();
}

const DEF_RE = /(--[A-Za-z0-9_-]+)\s*:\s*([^;{}]+?)\s*;/g;
const USE_RE = /var\(\s*(--[A-Za-z0-9_-]+)/g;
const INLINE_RE = /['"](--[A-Za-z0-9_-]+)['"]\s*:/g;

const variables = new Map();
const components = { 'bench-web': [], 'content-web': [] };

function itemFor(name) {
  if (!variables.has(name)) {
    variables.set(name, {
      name,
      apps: {},
      usageCount: { 'bench-web': 0, 'content-web': 0 },
    });
  }
  return variables.get(name);
}
function appEntry(item, label) {
  item.apps[label] ||= { definitions: [], inlineSets: [] };
  return item.apps[label];
}

for (const app of apps) {
  const srcDir = path.join(app.root, 'src');
  const cssTexts = [];
  for (const file of filesUnder(srcDir, '.css')) {
    cssTexts.push({ rel: logicalPath(app, file), text: fs.readFileSync(file, 'utf8') });
  }
  for (const file of filesUnder(srcDir, '.vue')) {
    const source = fs.readFileSync(file, 'utf8');
    const rel = logicalPath(app, file);
    cssTexts.push({ rel, text: styleContent(source) });
    for (const match of source.matchAll(INLINE_RE)) {
      appEntry(itemFor(match[1]), app.label).inlineSets.push(rel);
    }
    // Usages outside <style> are counted here; the <style> text itself is
    // counted once with the stylesheets below. Counting the full .vue text
    // here as well would double-count every var() inside a <style> block.
    const nonStyleText = source.replace(/<style(?:\s[^>]*)?>[\s\S]*?<\/style>/gi, '');
    for (const match of nonStyleText.matchAll(USE_RE)) itemFor(match[1]).usageCount[app.label]++;
    components[app.label].push({
      name: path.basename(file, '.vue'),
      path: rel,
      lineCount: source.split('\n').length,
      props: extractProps(source),
    });
  }
  for (const { rel, text } of cssTexts) {
    for (const match of text.matchAll(DEF_RE)) {
      appEntry(itemFor(match[1]), app.label).definitions.push({ file: rel, value: match[2].trim() });
    }
    for (const match of text.matchAll(USE_RE)) itemFor(match[1]).usageCount[app.label]++;
  }
}

for (const item of variables.values()) {
  for (const app of apps) {
    const entry = item.apps[app.label];
    if (!entry) continue;
    entry.definitions.sort((a, b) => a.file.localeCompare(b.file) || a.value.localeCompare(b.value));
    entry.inlineSets = [...new Set(entry.inlineSets)].sort();
  }
}
const variableData = [...variables.values()].sort((a, b) => a.name.localeCompare(b.name));
for (const list of Object.values(components)) list.sort((a, b) => a.path.localeCompare(b.path));

const output = (name, data) => fs.writeFileSync(path.join(outputDir, name), `${JSON.stringify(data, null, 2)}\n`);
fs.mkdirSync(outputDir, { recursive: true });
output('variables.json', { generatedBy: 'design-system/inventory/scan.mjs', apps: apps.map(({ label }) => label), variables: variableData });
output('components.json', { generatedBy: 'design-system/inventory/scan.mjs', apps: components });

// ---- comparison (strictly by stylesheet definitions) ----
const definedIn = (item, label) => (item.apps[label]?.definitions || []).length > 0;
const valueSet = (item, label) =>
  [...new Set((item.apps[label]?.definitions || []).map((d) => d.value.replace(/\s+/g, ' ').trim().toLowerCase()))].sort();
const definedBoth = variableData.filter((i) => definedIn(i, 'bench-web') && definedIn(i, 'content-web'));
const benchDefined = variableData.filter((i) => definedIn(i, 'bench-web') && !definedIn(i, 'content-web'));
const contentDefined = variableData.filter((i) => definedIn(i, 'content-web') && !definedIn(i, 'bench-web'));
const usedNotDefined = (label) =>
  variableData.filter((i) => !definedIn(i, label) && (i.usageCount[label] > 0 || (i.apps[label]?.inlineSets || []).length > 0));

// Value-identical rename candidates: a bench-defined variable and a
// content-defined variable whose full definition value sets are equal.
const pairs = [];
for (const b of benchDefined) {
  for (const c of contentDefined) {
    const bs = valueSet(b, 'bench-web');
    const cs = valueSet(c, 'content-web');
    if (bs.length && JSON.stringify(bs) === JSON.stringify(cs)) pairs.push({ bench: b.name, content: c.name, values: bs });
  }
}
pairs.sort((a, b) => a.bench.localeCompare(b.bench) || a.content.localeCompare(b.content));

// ---- report ----
const defs = (item, label) => (item.apps[label]?.definitions || []).map((e) => `${e.value} (${e.file})`).join('<br>') || '—';
let report = '# Design-system inventory report\n\n';
report += 'Generated by `scan.mjs` — do not edit by hand; regenerate with `node design-system/inventory/scan.mjs`.\n\n';
report += 'Scope: definitions are `--name: value;` in `.css` files and `.vue` `<style>` blocks under each app\'s `src/`; usages are `var(--name)` occurrences in `.css` files and `.vue` files, each occurrence counted once (`<style>` blocks are counted with the stylesheets, the remaining template/script text separately); inline sets are `\'--name\':` runtime style bindings in `.vue` files.\n\n';
report += `Variable summary: **${variableData.length} distinct names seen**, ${definedBoth.length} defined under the same name in both apps, ${benchDefined.length} defined only in Bench, ${contentDefined.length} defined only in Content, ${pairs.length} cross-app rename candidates with identical value sets.\n\n`;

report += '## Defined under the same name in both apps\n\n';
if (!definedBoth.length) report += 'None. The two apps share no custom-property name.\n\n';
else {
  report += '| Variable | Bench | Content |\n| --- | --- | --- |\n';
  for (const item of definedBoth) report += `| \`${item.name}\` | ${defs(item, 'bench-web')} | ${defs(item, 'content-web')} |\n`;
  report += '\n';
}

report += '## Rename candidates: different names, identical value sets\n\n';
report += '| Bench name | Content name | Value set (normalized) |\n| --- | --- | --- |\n';
for (const p of pairs) report += `| \`${p.bench}\` | \`${p.content}\` | ${p.values.join('<br>')} |\n`;
report += '\n';

function varTable(title, list, label) {
  report += `## ${title}\n\n| Variable | Definitions | Uses (var()) | Inline sets |\n| --- | --- | ---: | --- |\n`;
  for (const item of list) {
    const entry = item.apps[label] || { definitions: [], inlineSets: [] };
    report += `| \`${item.name}\` | ${defs(item, label)} | ${item.usageCount[label]} | ${entry.inlineSets.join('<br>') || '—'} |\n`;
  }
  report += '\n';
}
varTable('Defined only in Bench', benchDefined, 'bench-web');
varTable('Defined only in Content', contentDefined, 'content-web');

for (const label of ['bench-web', 'content-web']) {
  const list = usedNotDefined(label);
  report += `## Used but not defined in stylesheets (${label})\n\n`;
  report += 'A variable with inline sets is a component-scoped runtime variable (set via `:style` bindings) — legitimate. A variable with neither definitions nor inline sets is referenced but never defined in the scanned scope.\n\n';
  report += '| Variable | Uses (var()) | Inline sets |\n| --- | ---: | --- |\n';
  for (const item of list) {
    const entry = item.apps[label] || { inlineSets: [] };
    report += `| \`${item.name}\` | ${item.usageCount[label]} | ${entry.inlineSets.join('<br>') || '—'} |\n`;
  }
  report += '\n';
}

report += '## Components\n\n';
for (const app of apps) {
  report += `### ${app.label} (${components[app.label].length} components)\n\n| Component | Path | Lines | Props |\n| --- | --- | ---: | --- |\n`;
  for (const component of components[app.label]) {
    report += `| ${component.name} | ${component.path} | ${component.lineCount} | ${component.props.length ? component.props.map((p) => `\`${p}\``).join(', ') : '—'} |\n`;
  }
  report += '\n';
}
fs.writeFileSync(path.join(outputDir, 'report.md'), report);
console.log(`scan complete: ${variableData.length} variables, ${pairs.length} rename pairs, components bench=${components['bench-web'].length} content=${components['content-web'].length}`);
