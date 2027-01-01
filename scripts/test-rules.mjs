// The rules Claude Code reads (CLAUDE.md, .claude/rules/): every file is in CLAUDE.md's list, is about files that exist,
// and links to something. Run with `npm test`. From Deovandski-repo-template (tools/test-rules.ts).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.join(import.meta.dirname, '..');
const RULES = '.claude/rules';
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const rules = fs.readdirSync(path.join(ROOT, RULES)).filter((f) => f.endsWith('.md'));
const repoFiles = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: ROOT,
  maxBuffer: 1 << 26,
})
  .toString()
  .split('\0')
  .filter((f) => f && fs.existsSync(path.join(ROOT, f)));

test('CLAUDE.md lists every rules file, A to Z', () => {
  const listed = [...read('CLAUDE.md').matchAll(/^\| \[([\w-]+\.md)\]\(\.claude\/rules\/\1\)/gm)].map((m) => m[1]);
  assert.deepEqual(listed, rules.toSorted());
});

test('CLAUDE.md stays short enough to be read every time', () => {
  assert.ok(read('CLAUDE.md').split('\n').length <= 200, 'over 200 lines: move a subject to .claude/rules/');
});

for (const file of rules) {
  test(`${file} is about files that exist`, () => {
    const head = read(`${RULES}/${file}`).match(/^---\npaths:\n((?: {2}- ".+"\n)+)---\n/)?.[1];
    assert.ok(head, 'it starts with the paths it is about');
    for (const [, glob] of head.matchAll(/"(.+)"/g)) {
      assert.ok(
        repoFiles.some((f) => path.matchesGlob(f, glob)),
        `nothing matches ${glob}: fix it, or delete the line if the folder is gone for good`,
      );
    }
  });
}

test('every link to a file in CLAUDE.md, REVIEW.md, SITE.md and the rules works', () => {
  for (const file of ['CLAUDE.md', 'REVIEW.md', 'SITE.md', ...rules.map((f) => `${RULES}/${f}`)]) {
    for (const [, to] of read(file).matchAll(/\]\((?!https?:|#)([^)#\s]+)[^)]*\)/g)) {
      assert.ok(fs.existsSync(path.join(ROOT, path.dirname(file), to)), `${file} links to ${to}`);
    }
  }
});

test('a rule named in the code or the docs exists', () => {
  const text = repoFiles.filter((f) => /^(src|scripts|\.github)\/.*\.(astro|ts|mjs|md|yml)$|^[\w-]+\.(md|json)$/.test(f));
  for (const file of text) {
    for (const [, rule] of read(file).matchAll(/\.claude\/rules\/([\w-]+\.md)/g)) {
      assert.ok(rules.includes(rule), `${file} names .claude/rules/${rule}`);
    }
  }
});
