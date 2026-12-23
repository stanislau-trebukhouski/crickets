import { expect, it } from 'vitest';
import { addDays, daysBetween, isDay, localDay } from './day.ts';

it('counts whole days across a clock change and a leap day', () => {
  expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
  expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
});

it('rejects days that do not exist', () => {
  expect(isDay('2026-02-31')).toBe(false);
  expect(isDay('2026-2-3')).toBe(false);
  expect(isDay(20260203)).toBe(false);
  expect(isDay('2026-02-03')).toBe(true);
});

it('uses the local calendar just before midnight', () => {
  expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});
