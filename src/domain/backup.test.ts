import { describe, expect, it } from 'vitest';
import { parse, serialize } from './backup.ts';
import { sampleApplications } from './sample.ts';

const sample = sampleApplications('2026-06-30');
const withHistory = (history: unknown) =>
  JSON.stringify({ version: 1, applications: [{ id: 'a', company: 'A', role: 'B', history }] });

describe('parse', () => {
  it('reads back what serialize wrote', () => {
    expect(parse(serialize(sample))).toEqual(sample);
    expect(parse(serialize([]))).toEqual([]);
  });

  it.each([
    ['broken JSON', '{'],
    ['another format', '[]'],
    ['a newer version', '{"version":2,"applications":[]}'],
    ['an empty history', withHistory([])],
    ['a history that starts in the middle', withHistory([{ kind: 'reply', on: '2026-06-01' }])],
    ['an unknown stage', withHistory([{ kind: 'applied', on: '2026-06-01' }, { kind: 'moved', on: '2026-06-02', to: 'moon' }])],
    ['days that go backwards', withHistory([{ kind: 'applied', on: '2026-06-02' }, { kind: 'reply', on: '2026-06-01' }])],
    ['events after closing', withHistory([{ kind: 'applied', on: '2026-06-01' }, { kind: 'closed', on: '2026-06-02', outcome: 'rejected' }, { kind: 'reply', on: '2026-06-03' }])],
  ])('refuses %s', (_, json) => {
    expect(parse(json)).toBeNull();
  });

  it('refuses two applications with the same id', () => {
    const [first] = sample;
    expect(first && parse(serialize([first, first]))).toBeNull();
  });
});
