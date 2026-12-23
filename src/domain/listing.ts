import { statusOf, type Application, type Status } from './application.ts';
import { daysBetween, type Day } from './day.ts';

export const FILTERS = ['open', 'nudge', 'closed'] as const;
export type Filter = (typeof FILTERS)[number];

export interface Entry {
  application: Application;
  status: Status;
}

const matches: Record<Filter, (status: Status) => boolean> = {
  open: (status) => status.outcome === null,
  nudge: (status) => status.needsNudge,
  closed: (status) => status.outcome !== null,
};

export const withStatus = (applications: Application[], today: Day): Entry[] =>
  applications.map((application) => ({ application, status: statusOf(application, today) }));

/** Longest silence first. Closed applications have no silence, so they go by most recently closed. */
export function list(entries: Entry[], filter: Filter, search: string): Entry[] {
  const needle = search.trim().toLowerCase();
  return entries
    .filter(({ status }) => matches[filter](status))
    .filter(({ application: a }) => `${a.company} ${a.role}`.toLowerCase().includes(needle))
    .toSorted(
      (a, b) =>
        b.status.quietDays - a.status.quietDays ||
        b.status.lastHeard.localeCompare(a.status.lastHeard) ||
        a.application.company.localeCompare(b.application.company),
    );
}

export const count = (entries: Entry[], filter: Filter) =>
  entries.filter(({ status }) => matches[filter](status)).length;

/** Maps days to 0–100 along a timeline that every row shares, so rows can be compared by eye. */
export function timeScale(entries: Entry[], today: Day) {
  const start = entries.reduce((min, { application }) => {
    const applied = application.history[0].on;
    return applied < min ? applied : min;
  }, today);
  const span = Math.max(14, daysBetween(start, today));
  return { span, at: (day: Day) => Math.min(100, Math.max(0, 100 - (daysBetween(day, today) / span) * 100)) };
}
