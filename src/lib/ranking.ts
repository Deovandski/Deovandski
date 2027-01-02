import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type RankedItem = { rank: number; name: string; value: number | null; tag?: string; description?: string };

/**
 * Reads a numbered Markdown list: "1. Title" followed by description lines,
 * e.g. content/anime/top39.md.
 * If valueLabel is given (e.g. "Hours"), a "Hours: 1,234" line under a title sets its number.
 */
export function loadRankedList(file: string, valueLabel?: string): RankedItem[] {
  const lines = readFileSync(resolve(file), 'utf8').split(/\r?\n/);
  const items: RankedItem[] = [];
  const errors: string[] = [];
  let current: RankedItem | null = null;
  let desc: string[] = [];
  const flush = () => {
    if (current) {
      current.description = desc.join(' ').trim() || undefined;
      items.push(current);
    }
    desc = [];
  };
  for (const line of lines) {
    const m = line.match(/^(\d+)\.\s+(.+)$/);
    if (m) {
      flush();
      current = { rank: Number(m[1]), name: m[2].trim(), value: null };
    } else if (current && line.trim()) {
      const v = valueLabel && line.trim().match(new RegExp(`^${valueLabel}:\\s*(.*)$`, 'i'));
      if (v) {
        const n = Number(v[1].replace(/[,_\s]/g, ''));
        if (!Number.isFinite(n) || n < 0)
          errors.push(`"${current.name}": ${valueLabel.toLowerCase()} "${v[1]}" must be a number.`);
        else current.value = Math.round(n);
      } else desc.push(line.trim());
    }
  }
  flush();
  if (!items.length) errors.push('no entries found. Expected lines like "1. Title".');
  const seen = new Set<number>();
  for (const it of items) {
    if (seen.has(it.rank)) errors.push(`rank ${it.rank} is used more than once.`);
    seen.add(it.rank);
  }
  if (errors.length) throw new Error(`${file} has problems:\n- ${errors.join('\n- ')}`);
  return items.sort((a, b) => a.rank - b.rank);
}
