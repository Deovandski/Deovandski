// For the tests only: a made-up folder to run one of the site's scripts in, as if it were the repo.
//
//   const shop = workshop();
//   shop.write('content/x.json', { … });
//   const { code, said } = shop.run('x.mjs', ['--check']);
//
// The script is the real one, run on its own as people run it, so its exit code and what it prints count too. It never
// gets to the internet (fake-fetch.mjs answers instead, from `answers`), nor to this computer's own settings: no tokens,
// and the home folder is the made-up one.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after } from 'node:test';
import { pathToFileURL } from 'node:url';

const SCRIPTS = path.join(import.meta.dirname, '..');
const ROOT = path.join(SCRIPTS, '..');
const FAKE = pathToFileURL(path.join(import.meta.dirname, 'fake-fetch.mjs')).href;

/** `copies`: files of the repo to copy in, for a script that looks beside itself instead of in the current folder. */
export function workshop({ copies = [] } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'workshop-')));
  const at = (...file) => path.join(dir, ...file);
  for (const file of copies) {
    fs.mkdirSync(path.dirname(at(file)), { recursive: true });
    fs.cpSync(path.join(ROOT, file), at(file), { recursive: true });
  }
  if (copies.length) fs.symlinkSync(path.join(ROOT, 'node_modules'), at('node_modules'), 'junction');
  // The coverage report reads the copies at the very end, so they stay then. A temp folder is emptied by the computer.
  if (!copies.length || !process.env.NODE_V8_COVERAGE)
    after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));

  return {
    dir,
    at,
    /** Writes a file: text, bytes, or anything else as JSON. Gives back where it is. */
    write(file, content) {
      fs.mkdirSync(path.dirname(at(file)), { recursive: true });
      const plain = typeof content === 'string' || Buffer.isBuffer(content);
      fs.writeFileSync(at(file), plain ? content : JSON.stringify(content));
      return at(file);
    },
    read: (file) => fs.readFileSync(at(file), 'utf8'),
    json: (file) => JSON.parse(fs.readFileSync(at(file), 'utf8')),
    has: (file) => fs.existsSync(at(file)),
    /** Runs a script. Gives back its exit code, all it said, and the web addresses it asked. */
    run(script, args = [], { env = {}, answers = {} } = {}) {
      const asked = at('.asked');
      fs.writeFileSync(at('.answers.json'), JSON.stringify(answers));
      fs.writeFileSync(asked, '');
      const { PATH, SystemRoot, NODE_V8_COVERAGE } = process.env;
      const own = copies.includes(`scripts/${script}`);
      const r = spawnSync(process.execPath, [own ? at('scripts', script) : path.join(SCRIPTS, script), ...args], {
        cwd: dir,
        encoding: 'utf8',
        env: {
          PATH,
          ...(SystemRoot && { SystemRoot }),
          ...(NODE_V8_COVERAGE && { NODE_V8_COVERAGE }),
          HOME: dir,
          USERPROFILE: dir,
          NODE_OPTIONS: `--import=${FAKE}`,
          NODE_NO_WARNINGS: '1',
          FAKE_ANSWERS: at('.answers.json'),
          FAKE_ASKED: asked,
          ...env,
        },
      });
      const urls = fs.readFileSync(asked, 'utf8').split('\n').filter(Boolean);
      return { code: r.status, out: r.stdout, said: r.stdout + r.stderr, asked: urls };
    },
  };
}
