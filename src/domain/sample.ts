import type { Application, HistoryEvent } from './application.ts';
import { addDays, type Day } from './day.ts';

type Later = Exclude<HistoryEvent, { kind: 'applied' }>;
type Undated<T> = T extends unknown ? Omit<T, 'on'> : never;

/** Invented companies. Dates count back from today, so the demo always looks current. */
export function sampleApplications(today: Day): Application[] {
  const app = (company: string, role: string, appliedAgo: number, ...later: [number, Undated<Later>][]): Application => ({
    id: company.toLowerCase().replaceAll(' ', '-'),
    company,
    role,
    history: [
      { kind: 'applied', on: addDays(today, -appliedAgo) },
      ...later.map(([ago, event]) => ({ ...event, on: addDays(today, -ago) }) as Later),
    ],
  });

  return [
    app('Oatfield', 'Senior Frontend Engineer', 47, [41, { kind: 'moved', to: 'screening' }], [33, { kind: 'reply' }], [20, { kind: 'nudge' }]),
    app('Pelican Freight', 'Product Engineer', 24),
    app('Tidewater Clinics', 'Senior React Developer', 38, [30, { kind: 'moved', to: 'screening' }], [18, { kind: 'moved', to: 'interview' }], [9, { kind: 'reply' }]),
    app('Kitebox', 'Frontend Engineer, Design Systems', 35, [28, { kind: 'moved', to: 'screening' }], [19, { kind: 'moved', to: 'interview' }], [2, { kind: 'moved', to: 'offer' }]),
    app('Marrow Books', 'Senior Software Engineer, Web', 19, [6, { kind: 'nudge' }]),
    app('Halfpenny', 'Frontend Engineer, Payments', 27, [21, { kind: 'moved', to: 'screening' }], [4, { kind: 'moved', to: 'interview' }]),
    app('Small Harbour', 'UI Engineer', 15, [8, { kind: 'moved', to: 'screening' }]),
    app('Fennel and Rye', 'Senior Frontend Engineer', 6),
    app('Quarry Maps', 'Software Engineer, Data Visualisation', 3),
    app('Loomhouse', 'Senior Frontend Engineer', 44, [36, { kind: 'moved', to: 'screening' }], [25, { kind: 'closed', outcome: 'rejected' }]),
    app('Ninepin', 'Full-stack Engineer', 40, [31, { kind: 'moved', to: 'screening' }], [22, { kind: 'moved', to: 'interview' }], [12, { kind: 'closed', outcome: 'declined' }]),
  ];
}
