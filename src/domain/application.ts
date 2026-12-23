import { daysBetween, type Day } from './day.ts';

export const STAGES = ['applied', 'screening', 'interview', 'offer'] as const;
export type Stage = (typeof STAGES)[number];

export const OUTCOMES = ['accepted', 'declined', 'rejected'] as const;
export type Outcome = (typeof OUTCOMES)[number];

/**
 * Everything on screen is derived from what happened and when. Nothing derived is stored,
 * so the stage, the silence and the timeline can't disagree with each other.
 */
export type HistoryEvent =
  | { kind: 'applied'; on: Day }
  | { kind: 'moved'; on: Day; to: Stage }
  | { kind: 'reply'; on: Day }
  | { kind: 'nudge'; on: Day }
  | { kind: 'closed'; on: Day; outcome: Outcome };

export interface Application {
  id: string;
  company: string;
  role: string;
  history: [Extract<HistoryEvent, { kind: 'applied' }>, ...HistoryEvent[]];
}

export interface Segment {
  stage: Stage;
  from: Day;
  to: Day;
}

export interface Status {
  stage: Stage;
  outcome: Outcome | null;
  /** Stages up to the last time the company was heard from. */
  segments: Segment[];
  lastHeard: Day;
  /** Days without a word from the company. 0 once closed. */
  quietDays: number;
  nudges: Day[];
  /** True when it is your turn to write: nobody has said anything for longer than the stage allows. */
  needsNudge: boolean;
}

/** How long silence is normal. The further along you are, the sooner it means something. */
export const PATIENCE: Record<Stage, number> = { applied: 10, screening: 7, interview: 5, offer: 3 };

export function statusOf(application: Application, today: Day): Status {
  const [first, ...rest] = application.history;
  const segments: Segment[] = [{ stage: 'applied', from: first.on, to: first.on }];
  const nudges: Day[] = [];
  let outcome: Outcome | null = null;
  let lastHeard = first.on;
  let lastContact = first.on;

  for (const event of rest) {
    lastContact = event.on;
    if (event.kind === 'nudge') {
      nudges.push(event.on);
      continue;
    }
    lastHeard = event.on;
    const current = segments.at(-1);
    if (current) current.to = event.on;
    if (event.kind === 'moved') segments.push({ stage: event.to, from: event.on, to: event.on });
    if (event.kind === 'closed') outcome = event.outcome;
  }

  const stage = segments.at(-1)?.stage ?? 'applied';
  return {
    stage,
    outcome,
    segments,
    lastHeard,
    quietDays: outcome ? 0 : Math.max(0, daysBetween(lastHeard, today)),
    nudges,
    needsNudge: !outcome && daysBetween(lastContact, today) >= PATIENCE[stage],
  };
}

/** Adds an event, or explains why it can't be added. */
export function record(application: Application, event: Exclude<HistoryEvent, { kind: 'applied' }>): Application {
  const last = application.history.at(-1);
  if (last?.kind === 'closed') throw new Error(`${application.company} is already closed.`);
  if (last && event.on < last.on) throw new Error('An event cannot happen before the previous one.');
  return { ...application, history: [...application.history, event] };
}
