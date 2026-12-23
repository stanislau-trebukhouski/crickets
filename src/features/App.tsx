import { useState } from 'react';
import { PATIENCE, STAGES } from '../domain/application.ts';
import { addDays, formatDay } from '../domain/day.ts';
import { count, list, timeScale, withStatus, type Entry, type Filter } from '../domain/listing.ts';
import { useApplications } from '../store/applications.ts';
import { Button } from '../ui/Button.tsx';
import { FilterGroup } from '../ui/FilterGroup.tsx';
import { AddDialog } from './AddDialog.tsx';
import { ApplicationRow } from './ApplicationRow.tsx';
import { DataControls } from './DataControls.tsx';
import { useToday } from './use-today.ts';
import { useUrlView } from './use-url-view.ts';
import { days, STAGE_NAMES } from './wording.ts';

const FILTER_NAMES: Record<Filter, string> = { open: 'Open', nudge: 'Time to nudge', closed: 'Closed' };

function headline(entries: Entry[]) {
  const quiet = count(entries, 'nudge');
  if (quiet === 0) return 'Nobody is keeping you waiting';
  return quiet === 1 ? 'One company has gone quiet' : `${quiet} companies have gone quiet`;
}

function emptyMessage(search: string, filter: Filter) {
  if (search) return `Nothing here matches “${search}”.`;
  if (filter === 'nudge') return 'Nobody needs a nudge today.';
  return filter === 'closed' ? 'No closed applications yet.' : 'No open applications. Add the first one to start counting.';
}

export function App() {
  const today = useToday();
  const applications = useApplications((state) => state.applications);
  const lastChange = useApplications((state) => state.undoStack.at(-1));
  const undo = useApplications((state) => state.undo);
  const { filter, search, setView } = useUrlView();
  const [adding, setAdding] = useState(false);

  const entries = withStatus(applications, today);
  const visible = list(entries, filter, search);
  const { span, at } = timeScale(entries, today);

  return (
    <>
      <main>
        <header className="top">
          <p className="brand">Crickets</p>
          <h1>{headline(entries)}</h1>
          <Button variant="solid" onClick={() => setAdding(true)}>Add an application</Button>
        </header>

        <div className="controls">
          <FilterGroup
            legend="Show"
            value={filter}
            onChange={(next) => setView({ filter: next })}
            options={(['open', 'nudge', 'closed'] as const).map((value) => ({
              value,
              label: FILTER_NAMES[value],
              count: count(entries, value),
            }))}
          />
          <input
            type="search"
            className="search"
            aria-label="Search company or role"
            placeholder="Search company or role"
            value={search}
            onChange={(event) => setView({ search: event.target.value })}
          />
        </div>

        <section aria-label="Applications">
          <div className="key" aria-hidden="true">
            {STAGES.map((stage) => (
              <span key={stage} className="key-item">
                <span className="key-bar" data-tone={stage} /> {STAGE_NAMES[stage]}
              </span>
            ))}
            <span className="key-item"><span className="key-dots" /> A day without an answer</span>
            <span className="key-item"><span className="key-mark" /> Your nudge</span>
          </div>

          {visible.length > 0 ? (
            <>
              <div className="axis" aria-hidden="true">
                <span>{formatDay(addDays(today, -span))}</span>
                <span>Today</span>
              </div>
              <ul className="rows">
                {visible.map((entry) => (
                  <ApplicationRow key={entry.application.id} entry={entry} today={today} at={at} />
                ))}
              </ul>
            </>
          ) : (
            <p className="empty">{emptyMessage(search, filter)}</p>
          )}
        </section>

        <p className="rule">
          It's time to nudge after {STAGES.map((s) => `${days(PATIENCE[s])} (${STAGE_NAMES[s].toLowerCase()})`).join(', ')}.
        </p>
        <DataControls today={today} />
      </main>

      <div role="status" className="undo">
        {lastChange && (
          <div className="undo-bar">
            {lastChange.label}
            <Button variant="text" onClick={undo}>Undo</Button>
          </div>
        )}
      </div>

      {adding && <AddDialog today={today} onClose={() => setAdding(false)} />}
    </>
  );
}
