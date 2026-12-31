// Every job in the workflows has a time limit, so a stuck one stops after minutes and not after GitHub's 6 hours
// (.claude/rules/workflows.md). Run with `npm test`. From Deovandski-repo-template (tools/test-workflows.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const FOLDER = path.join(import.meta.dirname, '..', '.github', 'workflows');

for (const file of fs.readdirSync(FOLDER).filter((f) => /\.ya?ml$/.test(f))) {
  test(`${file}: every job has a time limit`, () => {
    const text = fs.readFileSync(path.join(FOLDER, file), 'utf8').replaceAll('\r\n', '\n');
    const [, ...jobs] = (text.split(/^jobs:.*\n/m)[1] ?? '').split(/^ {2}(?=[\w-]+:)/m);
    assert.ok(jobs.length, 'no jobs found');
    for (const job of jobs) {
      // A job that runs another workflow can't have one: the jobs over there do.
      assert.match(job, /^ {4}(timeout-minutes|uses): /m, `"${job.split(':')[0]}" has no timeout-minutes`);
    }
  });
}
