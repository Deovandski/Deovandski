// The translations: what counts as the same English, and that every stored one can still be found. Run with `npm test`.
// From Deovandski-repo-template (tools/test-i18n.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { languages, norm, segHash } from './i18n.mjs';

const STORE = path.join(import.meta.dirname, '..', 'content', 'i18n');
const json = (...file) => JSON.parse(fs.readFileSync(path.join(STORE, ...file), 'utf8'));

test('spaces, quote style and generated style ids leave a hash alone; a word changes it', () => {
  const hash = segHash('Don\'t <b>stop</b> "now"');
  assert.equal(segHash('Don’t  <b>stop</b>\n “now” '), hash);
  assert.equal(segHash('Don\'t <b data-astro-cid-abc123="">stop</b> "now"'), hash);
  assert.notEqual(segHash('Don\'t <b>go</b> "now"'), hash);
  assert.equal(norm(' a \n b '), 'a b');
});

test('every language has its name, its banner and its glossary', () => {
  assert.ok(languages().length);
  for (const code of languages()) {
    const meta = json(code, 'meta.json');
    assert.ok(meta.name && meta.banner, `${code}/meta.json`);
    assert.ok(fs.existsSync(path.join(STORE, code, 'glossary.json')), `${code}/glossary.json`);
  }
});

for (const code of languages()) {
  test(`${code}: every stored translation has its English, in order`, () => {
    const files = fs
      .readdirSync(path.join(STORE, code), { recursive: true })
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => f === '_shared.json' || /^pages\/.*\.json$/.test(f));
    for (const file of files) {
      const stored = json(code, file);
      const keys = Object.keys(stored);
      // The key can be an older hash of that English (#627): i18n.mjs finds a translation by its "en".
      for (const key of keys) assert.ok(stored[key].en && stored[key].t, `${code}/${file}: ${key}`);
      // In the order `apply` writes them, so two pull requests seldom touch the same lines.
      assert.deepEqual(keys, keys.toSorted((a, b) => a.localeCompare(b)), `${code}/${file}`);
    }
  });
}
