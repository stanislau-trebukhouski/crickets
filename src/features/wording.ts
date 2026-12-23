import type { HistoryEvent, Outcome, Stage, Status } from '../domain/application.ts';
import { formatDay } from '../domain/day.ts';

export const STAGE_NAMES: Record<Stage, string> = {
  applied: 'Applied',
  screening: 'Screening',
  interview: 'Interviews',
  offer: 'Offer',
};

export const OUTCOME_NAMES: Record<Outcome, string> = {
  accepted: 'Accepted',
  declined: 'You declined',
  rejected: 'Rejected',
};

export const days = (n: number) => (n === 1 ? '1 day' : `${n} days`);

export function describeEvent(event: HistoryEvent): string {
  switch (event.kind) {
    case 'applied':
      return 'You applied';
    case 'moved':
      return `Moved to ${STAGE_NAMES[event.to].toLowerCase()}`;
    case 'reply':
      return 'They wrote back';
    case 'nudge':
      return 'You sent a nudge';
    case 'closed':
      return OUTCOME_NAMES[event.outcome];
  }
}

export function describeStatus({ segments, outcome, quietDays, lastHeard }: Status): string {
  const stages = segments.map((s) => `${STAGE_NAMES[s.stage]} from ${formatDay(s.from)}`).join(', ');
  if (outcome) return `${stages}. ${OUTCOME_NAMES[outcome]} on ${formatDay(lastHeard)}.`;
  return `${stages}. ${quietDays === 0 ? 'Heard from them today.' : `Quiet for ${days(quietDays)}.`}`;
}
