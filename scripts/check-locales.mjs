#!/usr/bin/env node
// Verifies all 5 locale dictionaries have identical key sets and no empty values.
// Usage: node scripts/check-locales.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'i18n', 'translations.ts');
const src = readFileSync(file, 'utf8');
const locales = ['en', 'fr', 'ar', 'ru', 'de'];
const dicts = {};
for (const loc of locales) {
  const block = src.match(new RegExp(`const ${loc} = \\{([\\s\\S]*?)\\n\\} as const;`));
  if (!block) { console.error(`Missing dictionary: ${loc}`); process.exit(1); }
  dicts[loc] = new Map([...block[1].matchAll(/^\s*"([^"]+)":\s*("(?:[^"\\]|\\.)*"),?$/gm)]
    .map((m) => [m[1], JSON.parse(m[2])]));
}
const base = [...dicts.en.keys()];
let ok = true;
for (const loc of locales) {
  const keys = [...dicts[loc].keys()];
  const missing = base.filter((k) => !dicts[loc].has(k));
  const extra = keys.filter((k) => !dicts.en.has(k));
  const empty = keys.filter((k) => !String(dicts[loc].get(k)).trim());
  console.log(`${loc}: ${keys.length} keys${missing.length ? ` MISSING ${missing}` : ''}${extra.length ? ` EXTRA ${extra}` : ''}${empty.length ? ` EMPTY ${empty}` : ''}`);
  if (missing.length || extra.length || empty.length) ok = false;
}
console.log(ok ? `OK — all ${locales.length} locales share the same ${base.length} keys.` : 'FAILED');
process.exit(ok ? 0 : 1);
