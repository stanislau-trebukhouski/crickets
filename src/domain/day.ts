/** A calendar day as YYYY-MM-DD. No time and no time zone, so day maths can't drift across DST. */
export type Day = string;

const MS_PER_DAY = 86_400_000;
const toUtc = (day: Day) => Date.parse(`${day}T00:00:00Z`);

export function isDay(value: unknown): value is Day {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = toUtc(value);
  // Rejects 2026-02-31, which Date would otherwise roll over to March.
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export const daysBetween = (from: Day, to: Day) => Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);

export const addDays = (day: Day, days: number): Day =>
  new Date(toUtc(day) + days * MS_PER_DAY).toISOString().slice(0, 10);

/** The day it is for the person at the screen, not in UTC. */
export function localDay(date: Date): Day {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const formatDay = (day: Day) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(toUtc(day));
