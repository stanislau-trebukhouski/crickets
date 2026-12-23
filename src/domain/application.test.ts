import { describe, expect, it } from 'vitest';
import { record, statusOf, type Application } from './application.ts';

const TODAY = '2026-06-30';
const app = (...later: Application['history'][number][]): Application => ({
  id: 'a',
  company: 'Oatfield',
  role: 'Frontend Engineer',
  history: [{ kind: 'applied', on: '2026-06-01' }, ...later],
});

describe('statusOf', () => {
  it('counts silence from the day you applied when nobody has answered', () => {
    expect(statusOf(app(), TODAY)).toMatchObject({ stage: 'applied', quietDays: 29, needsNudge: true });
  });

  it('restarts the count when they write back', () => {
    const status = statusOf(app({ kind: 'reply', on: '2026-06-28' }), TODAY);
    expect(status).toMatchObject({ lastHeard: '2026-06-28', quietDays: 2, needsNudge: false });
  });

  it('keeps counting silence after a nudge, but gives them time to answer it', () => {
    const status = statusOf(app({ kind: 'nudge', on: '2026-06-25' }), TODAY);
    expect(status).toMatchObject({ quietDays: 29, needsNudge: false, nudges: ['2026-06-25'] });
  });

  it('asks for a nudge exactly when patience runs out', () => {
    const interview = app({ kind: 'moved', on: '2026-06-20', to: 'interview' });
    expect(statusOf(interview, '2026-06-24').needsNudge).toBe(false);
    expect(statusOf(interview, '2026-06-25').needsNudge).toBe(true);
  });

  it('joins stages end to end and stops at the last word from the company', () => {
    const status = statusOf(
      app({ kind: 'moved', on: '2026-06-08', to: 'screening' }, { kind: 'reply', on: '2026-06-12' }, { kind: 'nudge', on: '2026-06-20' }),
      TODAY,
    );
    expect(status.segments).toEqual([
      { stage: 'applied', from: '2026-06-01', to: '2026-06-08' },
      { stage: 'screening', from: '2026-06-08', to: '2026-06-12' },
    ]);
  });

  it('has no silence once closed', () => {
    const status = statusOf(app({ kind: 'closed', on: '2026-06-05', outcome: 'rejected' }), TODAY);
    expect(status).toMatchObject({ outcome: 'rejected', quietDays: 0, needsNudge: false });
  });
});

describe('record', () => {
  it('returns a new application and leaves the original alone', () => {
    const before = app();
    const after = record(before, { kind: 'reply', on: '2026-06-02' });
    expect(before.history).toHaveLength(1);
    expect(after.history).toHaveLength(2);
  });

  it('refuses events after closing or out of order', () => {
    const closed = app({ kind: 'closed', on: '2026-06-05', outcome: 'declined' });
    expect(() => record(closed, { kind: 'reply', on: '2026-06-06' })).toThrow('already closed');
    expect(() => record(app(), { kind: 'reply', on: '2026-05-31' })).toThrow('before the previous one');
  });
});
