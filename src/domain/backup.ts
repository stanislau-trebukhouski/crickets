import { OUTCOMES, STAGES, type Application, type HistoryEvent } from './application.ts';
import { isDay } from './day.ts';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';
const isOneOf = <T extends string>(options: readonly T[], value: unknown): value is T =>
  options.some((option) => option === value);

function isEvent(value: unknown): value is HistoryEvent {
  if (!isRecord(value) || !isDay(value.on)) return false;
  switch (value.kind) {
    case 'applied':
    case 'reply':
    case 'nudge':
      return true;
    case 'moved':
      return isOneOf(STAGES, value.to);
    case 'closed':
      return isOneOf(OUTCOMES, value.outcome);
    default:
      return false;
  }
}

function isApplication(value: unknown): value is Application {
  if (!isRecord(value) || !isText(value.id) || !isText(value.company) || !isText(value.role)) return false;
  const { history } = value;
  if (!Array.isArray(history) || !history.every(isEvent)) return false;
  return history.every((event, i) => {
    const previous = history[i - 1];
    // "applied" comes first and only once, "closed" ends the history, days never go backwards.
    return (event.kind === 'applied') === (i === 0) && previous?.kind !== 'closed' && (!previous || previous.on <= event.on);
  }) && history.length > 0;
}

export const serialize = (applications: Application[]) => JSON.stringify({ version: 1, applications }, null, 2);

/** Reads data from outside the app: a chosen file or the browser's storage. Returns null if any of it is wrong. */
export function parse(json: string): Application[] | null {
  try {
    const data: unknown = JSON.parse(json);
    if (!isRecord(data) || data.version !== 1 || !Array.isArray(data.applications)) return null;
    if (!data.applications.every(isApplication)) return null;
    const ids = new Set(data.applications.map((application) => application.id));
    return ids.size === data.applications.length ? data.applications : null;
  } catch {
    return null;
  }
}
