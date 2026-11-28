// The connector over the real library data built for this site (the pinned
// library commit), when it has been prepared: CI prepares it before the unit
// tests. Over every item, not a sample: no method, skill or role text in any
// list or search answer, and every item fetchable in full with the
// reference-material line first.
import { existsSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetLibrary } from '../../worker/mcp';
import type { Library } from '../../worker/types';
import { callTool, DATA_NOTE, makeEnv, ORIGIN } from '../support/connector';

const FILE = new URL('../../public/data/connector.json', import.meta.url);
const prepared = existsSync(FILE);
const lib: Library = prepared ? JSON.parse(readFileSync(FILE, 'utf8')) : { version: '', built: '', items: [] };
const instruction = lib.items.filter((i) => ['method', 'skill', 'role'].includes(i.kind));
/** A stretch from the middle of an item's text, long enough to be its own. */
const fragment = (text: string) => text.replace(/\s+/g, ' ').slice(Math.floor(text.length / 2), Math.floor(text.length / 2) + 50);

beforeEach(() => resetLibrary());

describe.skipIf(!prepared)('the connector over the prepared library', () => {
  const env = () => makeEnv({}, lib).env;

  it('holds methods, skills and roles to test against', () => {
    expect(instruction.length).toBeGreaterThan(10);
  });

  it('never returns method, skill or role text from list or search', async () => {
    const e = env();
    const answers: string[] = [];
    answers.push((await callTool('list_library', {}, e)).text);
    for (const kind of ['method', 'skill', 'role']) answers.push((await callTool('list_library', { kind }, e)).text);
    for (const item of instruction) {
      const words = item.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3).slice(0, 3);
      if (words.length) answers.push((await callTool('search_library', { query: words.join(' '), limit: 25 }, e)).text);
      for (const w of words) answers.push((await callTool('search_library', { query: w, limit: 25 }, e)).text);
    }
    for (const item of instruction) {
      const piece = fragment(item.text);
      expect(piece.length).toBeGreaterThan(20);
      for (const a of answers) expect(a.replace(/\\n|\s+/g, ' ')).not.toContain(piece);
    }
  });

  it('fetches every item in full, with the reference-material line first and its page link', async () => {
    const e = env();
    for (const item of lib.items) {
      const { result, data } = await callTool('get_item', { id: item.id }, e);
      expect(result.isError, item.id).toBeUndefined();
      expect(result.content![0].text.split('\n')[0]).toBe(DATA_NOTE);
      expect(data.link).toBe(`${ORIGIN}/item/${item.id}/`);
      expect((data.text as string).length, item.id).toBeGreaterThan(40);
      expect(data.text as string, item.id).not.toMatch(/\[note:[a-z]{3}-\d{4}\]/);
    }
  });
});
