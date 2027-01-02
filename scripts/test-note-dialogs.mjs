// A word in the text that opens a note (NoteDialog) is plain HTML in Markdown, so nothing else notices when the note it
// names is gone or renamed: the button would just do nothing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const read = (folder, ext) =>
  fs
    .readdirSync(folder, { recursive: true })
    .filter((f) => f.endsWith(ext))
    .map((f) => [f, fs.readFileSync(`${folder}/${f}`, 'utf8')]);

test('every button in the text opens a note that is on the site', () => {
  const site = read('src', '.astro')
    .map(([, text]) => text)
    .join('\n');
  const buttons = read('content', '.md').flatMap(([file, text]) => [...text.matchAll(/popovertarget="([^"]+)"/g)].map((m) => [file, m[1]]));
  assert.ok(buttons.length > 0, 'no buttons found: did the attribute change?');
  for (const [file, id] of buttons) assert.match(site, new RegExp(`<(NoteDialog|DrinkNote) id="${id}"`), `content/${file} opens "${id}", which isn't there`);
});
