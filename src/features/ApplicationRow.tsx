import { useId, useState } from 'react';
import { STAGES, type HistoryEvent } from '../domain/application.ts';
import { formatDay, type Day } from '../domain/day.ts';
import type { Entry } from '../domain/listing.ts';
import { useApplications } from '../store/applications.ts';
import { Button } from '../ui/Button.tsx';
import { Timeline } from '../ui/Timeline.tsx';
import { days, describeEvent, describeStatus, OUTCOME_NAMES, STAGE_NAMES } from './wording.ts';

interface ApplicationRowProps {
  entry: Entry;
  today: Day;
  at: (day: Day) => number;
}

export function ApplicationRow({ entry: { application, status }, today, at }: ApplicationRowProps) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const { record, remove } = useApplications.getState();
  const { id, company, role, history } = application;
  const { stage, outcome, segments, quietDays, needsNudge } = status;
  const nextStage = STAGES[STAGES.indexOf(stage) + 1];

  const log = (event: Exclude<HistoryEvent, { kind: 'applied' }>, label: string) => record(id, event, label);
  const nudge = () => log({ kind: 'nudge', on: today }, `Logged a nudge to ${company}`);

  return (
    <li className="row" data-open={open}>
      <div className="row-main">
        <h2 className="row-title">
          <button type="button" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(!open)}>
            <span className="row-company">{company}</span>
            <span className="row-role">{role}</span>
          </button>
        </h2>
        <Timeline
          description={describeStatus(status)}
          bars={segments.map((segment) => ({
            key: segment.stage + segment.from,
            tone: segment.stage,
            label: `${STAGE_NAMES[segment.stage]}, ${formatDay(segment.from)} to ${formatDay(segment.to)}`,
            from: at(segment.from),
            to: at(segment.to),
          }))}
          silence={outcome ? null : { from: at(status.lastHeard), days: quietDays, overdue: needsNudge }}
          marks={status.nudges.map((day) => ({ at: at(day), label: `You sent a nudge on ${formatDay(day)}` }))}
        />
        <p className="row-quiet">
          {outcome ? (
            OUTCOME_NAMES[outcome]
          ) : (
            <>
              <strong>{quietDays === 0 ? 'Today' : days(quietDays)}</strong>
              <span>{STAGE_NAMES[stage]}</span>
            </>
          )}
        </p>
        <div className="row-action">
          {needsNudge && (
            <Button aria-label={`Log a nudge to ${company}`} onClick={nudge}>
              Log a nudge
            </Button>
          )}
        </div>
      </div>

      <div id={detailsId} className="row-details" hidden={!open}>
        <ol className="history">
          {history.map((event, index) => (
            <li key={index}>
              <time dateTime={event.on}>{formatDay(event.on)}</time> {describeEvent(event)}
            </li>
          ))}
        </ol>
        <div className="row-buttons" role="group" aria-label={`Update ${company}`}>
          {!outcome && (
            <>
              <Button onClick={() => log({ kind: 'reply', on: today }, `Logged a reply from ${company}`)}>They wrote back</Button>
              {nextStage && (
                <Button
                  onClick={() =>
                    log({ kind: 'moved', on: today, to: nextStage }, `Moved ${company} to ${STAGE_NAMES[nextStage].toLowerCase()}`)
                  }
                >
                  Move to {STAGE_NAMES[nextStage].toLowerCase()}
                </Button>
              )}
              {!needsNudge && <Button onClick={nudge}>Log a nudge</Button>}
              {stage === 'offer' && (
                <Button onClick={() => log({ kind: 'closed', on: today, outcome: 'accepted' }, `Accepted the offer from ${company}`)}>
                  Accept the offer
                </Button>
              )}
              <Button onClick={() => log({ kind: 'closed', on: today, outcome: 'rejected' }, `Closed ${company} as rejected`)}>
                They said no
              </Button>
              <Button onClick={() => log({ kind: 'closed', on: today, outcome: 'declined' }, `Closed ${company}, you declined`)}>
                I'm not interested
              </Button>
            </>
          )}
          <Button variant="text" onClick={() => remove(id)}>
            Delete
          </Button>
        </div>
      </div>
    </li>
  );
}
