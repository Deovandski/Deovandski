// Claude tokens (Tracker page, Claude AI card, #658): a data pull, like Steam and Google Takeout. Run it by hand on the PC
// where Claude Code uses Deo's personal account: it adds up the last 30 days of tokens in Claude Code's own session files and
// writes them, as an average week, to content/claude-tokens/personal.json, which is committed. The work account isn't pulled:
// it's a guesstimate in content/claude-tokens/work.json. Cloud sessions aren't on the PC: they're in cloud.json, by hand. The steps are in content/claude-tokens/README.md.
//
//   npm run claude-tokens                  reads ~/.claude/projects (or $CLAUDE_CONFIG_DIR/projects)
//   npm run claude-tokens -- <folder>      reads another folder of session files (.jsonl)
//   npm run claude-tokens -- --dry-run     prints the numbers and writes nothing
//
// What it keeps: an average week's tokens per model and type, and the day of the pull. Never prompts, answers, project names,
// paths, session ids or single days. Nothing is sent anywhere.
//
// Each answer counts once: Claude Code writes an answer on several lines, each repeating its usage, so lines are matched by
// the message's id and the fullest one wins.
import { createReadStream, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const OUT = resolve('content/claude-tokens/personal.json');
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const folder = resolve(args.find((a) => !a.startsWith('--')) ?? join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects'));
const DAYS = 30; // Claude Code keeps 30 days of session files by default
const since = Date.now() - DAYS * 86_400_000;
const TYPES = ['input', 'output', 'cacheWrite', 'cacheRead'];
const sum = (t) => TYPES.reduce((n, k) => n + t[k], 0);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
const nf = new Intl.NumberFormat('en-US');

if (!existsSync(folder)) {
  console.error(`claude-tokens: no session files at ${folder}. Nothing written.`);
  process.exit(1);
}

const files = readdirSync(folder, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.jsonl'))
  .map((e) => join(e.parentPath, e.name));

const answers = new Map(); // message id → { model, tokens }
for (const file of files) {
  for await (const line of createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity })) {
    if (!line.includes('"usage"')) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      continue; // a line cut short by a crash
    }
    const m = row.message;
    if (row.type !== 'assistant' || !m?.usage || !m.id || !row.timestamp || m.model === '<synthetic>') continue;
    if (!(Date.parse(row.timestamp) >= since)) continue;
    const u = m.usage;
    const tokens = {
      input: u.input_tokens || 0,
      output: u.output_tokens || 0,
      cacheWrite: u.cache_creation_input_tokens || 0,
      cacheRead: u.cache_read_input_tokens || 0,
    };
    const before = answers.get(m.id);
    if (before && sum(before.tokens) >= sum(tokens)) continue;
    answers.set(m.id, { model: m.model || 'unknown', tokens });
  }
}
if (!answers.size) {
  console.error(`claude-tokens: ${files.length} session files at ${folder}, but no token counts from the last ${DAYS} days in them. Nothing written.`);
  process.exit(1);
}

const totals = {};
for (const { model, tokens } of answers.values()) {
  const t = (totals[model] ??= { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 });
  for (const k of TYPES) t[k] += tokens[k];
}
const week = (n) => Math.round((n / DAYS) * 7);
const perWeek = Object.fromEntries(
  Object.keys(totals).sort().map((model) => [model, Object.fromEntries(TYPES.map((k) => [k, week(totals[model][k])]))]),
);

const total = Object.values(totals).reduce((n, t) => n + sum(t), 0);
const written = Object.values(totals).reduce((n, t) => n + t.output, 0);
console.log(`claude-tokens: the last ${DAYS} days, ${nf.format(answers.size)} answers from ${nf.format(files.length)} session files.`);
for (const [model, t] of Object.entries(totals)) console.log(`  ${model}: ${nf.format(sum(t))} tokens`);
console.log(`  All: ${nf.format(total)} tokens, ${nf.format(written)} of them written by Claude.`);
console.log(`  An average week: ${nf.format(week(total))} tokens, ${nf.format(week(written))} written.`);

if (dry) console.log('Dry run: nothing written.');
else {
  const { _about } = JSON.parse(readFileSync(OUT, 'utf8'));
  writeFileSync(OUT, `${JSON.stringify({ _about, pulled: today, days: DAYS, perWeek }, null, 1)}\n`);
  console.log(`Wrote ${OUT}. Look it over, then commit it.`);
}
