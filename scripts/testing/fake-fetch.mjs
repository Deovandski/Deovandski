// For the tests only: loaded before a script that workshop.mjs runs. `fetch` answers from a list instead of the internet,
// and waiting takes no time.
//
// The list is { "<part of the address>": answer }. The longest part that fits wins. An answer is what the page says (text, or
// anything else as JSON), or { status, body, headers }. { turns: [ … ] } is one answer per time it is asked; the last stays.
import fs from 'node:fs';

const answers = JSON.parse(fs.readFileSync(process.env.FAKE_ANSWERS, 'utf8'));
const times = new Map();
globalThis.fetch = async (address) => {
  const url = String(address);
  fs.appendFileSync(process.env.FAKE_ASKED, `${url}\n`);
  const [part] = Object.keys(answers)
    .filter((p) => url.includes(p))
    .sort((a, b) => b.length - a.length);
  if (part === undefined) throw new Error(`the tests have no answer for ${url}`);
  const time = times.get(part) ?? 0;
  times.set(part, time + 1);
  const answer = Array.isArray(answers[part]?.turns)
    ? answers[part].turns[Math.min(time, answers[part].turns.length - 1)]
    : answers[part];
  const { status = 200, body = '', headers } = answer?.status ? answer : { body: answer };
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const reply = new Response(status === 204 ? null : text, { status, headers });
  Object.defineProperty(reply, 'url', { value: url });
  return reply;
};
const wait = globalThis.setTimeout;
globalThis.setTimeout = (what, ms, ...rest) => wait(what, Math.min(ms, 1), ...rest);
