import { expect, it } from 'vitest';
import { count, list, timeScale, withStatus } from './listing.ts';
import { sampleApplications } from './sample.ts';

const TODAY = '2026-06-30';
const entries = withStatus(sampleApplications(TODAY), TODAY);
const companies = (...args: Parameters<typeof list>) => list(...args).map((entry) => entry.application.company);

it('puts the longest silence first', () => {
  const quiet = list(entries, 'open', '').map((entry) => entry.status.quietDays);
  expect(quiet).toEqual(quiet.toSorted((a, b) => b - a));
  expect(companies(entries, 'open', '')[0]).toBe('Oatfield');
});

it('puts every application in either open or closed', () => {
  expect(count(entries, 'open') + count(entries, 'closed')).toBe(entries.length);
});

it('searches company and role, ignoring case and spaces around the words', () => {
  expect(companies(entries, 'open', '  PAYMENTS ')).toEqual(['Halfpenny']);
  expect(companies(entries, 'open', 'kitebox')).toEqual(['Kitebox']);
});

it('ends the shared timeline today and covers at least two weeks', () => {
  expect(timeScale(entries, TODAY).at(TODAY)).toBe(100);
  expect(timeScale(entries, TODAY).at('2026-05-14')).toBe(0);
  expect(timeScale([], TODAY).span).toBe(14);
});
