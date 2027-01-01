// The Claude AI tracker's numbers (Tracker page, #658): an average week, worked out when the site builds. Two accounts, two
// ways of counting: work is a guesstimate (content/claude-tokens/work.json), personal is a data pull of the last 30 days
// of Claude Code on Deo's PC (content/claude-tokens/personal.json, scripts/claude-tokens.mjs) plus a week of his cloud projects
// (content/claude-tokens/cloud.json, typed by hand). See content/claude-tokens/README.md.
import work from '../../content/claude-tokens/work.json';
import personalFile from '../../content/claude-tokens/personal.json';
import cloud from '../../content/claude-tokens/cloud.json';

type Tokens = { input: number; output: number; cacheWrite: number; cacheRead: number };
const personal = personalFile as { pulled: string | null; perWeek: Record<string, Tokens> };

const pcRows = Object.entries(personal.perWeek);
// The cloud panels don't name the models. Opus is what his PC and this project's threads use, so it's priced as Opus.
const cloudRows: [string, Tokens][] = [['opus', cloud.perWeek]];
const rows = [...pcRows, ...cloudRows];
const all = (t: Tokens) => t.input + t.output + t.cacheWrite + t.cacheRead;
const sum = (list: [string, Tokens][]) => list.reduce((n, [, t]) => n + all(t), 0);
const personalTotal = sum(rows);
const personalWritten = rows.reduce((n, [, t]) => n + t.output, 0);
const total = work.perWeek.total + personalTotal;

// Electricity: nobody publishes energy per token. Zeke Hausfather worked out about 170 kWh (70 to 330) for 3.2 billion tokens
// of his own Claude Code use, theclimatebrink.com/p/the-real-energy-use-of-agentic-ai (2026-08-05).
const kwh = (per: number) => (total / 3.2e9) * per;
// An average US home bought 10,791 kWh in 2022 (EIA).
const HOME_DAY = 10_791 / 365;

// Average dev: Anthropic says companies pay about $13 per developer per active day (code.claude.com/docs/en/costs). To compare,
// roughly what these tokens cost at API list price, on the low side: what Claude wrote at the output price, and everything else at the
// cheapest rate there is, a cache read. $ per million tokens, December 2026; a model not listed counts as free. The work account is all Opus.
const PRICES: [RegExp, { out: number; read: number }][] = [
  [/fable/, { out: 40, read: 0.2 }],
  [/opus/, { out: 20, read: 0.2 }],
  [/sonnet/, { out: 10, read: 0.1 }],
  [/haiku/, { out: 0.5, read: 0.01 }],
];
const price = (model: string, tokens: number, out: number) => {
  const p = PRICES.find(([re]) => re.test(model))?.[1];
  return p ? (out * p.out + (tokens - out) * p.read) / 1e6 : 0;
};
const DEV_WEEK = 13 * 5;
const dollars =
  price('opus', work.perWeek.total, work.perWeek.output) +
  rows.reduce((n, [model, t]) => n + price(model, all(t), t.output), 0);

export const claudeTokens = {
  total,
  written: work.perWeek.output + personalWritten,
  work: { total: work.perWeek.total, written: work.perWeek.output, proof: work.proof },
  personal: { pc: sum(pcRows), cloud: sum(cloudRows), written: personalWritten },
  kwh: { mid: kwh(170), low: kwh(70), high: kwh(330) },
  homeDays: kwh(170) / HOME_DAY,
  devs: Math.round(dollars / DEV_WEEK),
};
