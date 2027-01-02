// Every page of the site, drawn without a build: it opens, and no broken value ends up in its words, links or pictures.
// The full build in CI is still the real thing; this finds the mistake in seconds and says on which page. Run with
// `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';
import { ROOT, html } from './testing/site-modules.mjs';

const pages = fs
  .globSync('src/pages/**/*.astro', { cwd: ROOT })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => !f.includes('['))
  .sort();

for (const file of pages) {
  test(file, async () => {
    const { document } = parseHTML(await html(file));
    for (const el of document.querySelectorAll('script, style')) el.remove();
    assert.ok(document.title, 'it has a title');
    assert.doesNotMatch(document.body.textContent, /\bundefined\b|\bNaN\b|\[object /, 'a broken value in the text');
    for (const el of document.querySelectorAll('[href], [src], [alt], [aria-label], [style]'))
      for (const { name, value } of el.attributes)
        assert.doesNotMatch(value, /\bundefined\b|\bNaN\b|\[object /, `<${el.localName} ${name}>`);
    for (const img of document.querySelectorAll('img')) assert.ok(img.hasAttribute('alt'), img.outerHTML.slice(0, 200));
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    const twice = ids.filter((id, n) => ids.indexOf(id) !== n);
    assert.deepEqual(twice, [], 'the same id twice');
  });
}
