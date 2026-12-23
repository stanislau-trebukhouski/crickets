import type { CSSProperties } from 'react';

export interface TimelineBar {
  key: string;
  tone: string;
  label: string;
  /** Positions from 0 to 100 along the track. */
  from: number;
  to: number;
}

interface TimelineProps {
  description: string;
  bars: TimelineBar[];
  silence: { from: number; days: number; overdue: boolean } | null;
  marks: { at: number; label: string }[];
}

const span = (from: number, to: number): CSSProperties => ({ left: `${from}%`, width: `${to - from}%` });

/** Bars for what happened, then one dot for every day without an answer. */
export function Timeline({ description, bars, silence, marks }: TimelineProps) {
  return (
    <div className="timeline" role="img" aria-label={description}>
      {silence && silence.days > 0 && (
        <span
          className="timeline-silence"
          data-overdue={silence.overdue}
          style={{ ...span(silence.from, 100), '--days': silence.days } as CSSProperties}
        />
      )}
      {bars.map((bar) => (
        <span key={bar.key} className="timeline-bar" data-tone={bar.tone} title={bar.label} style={span(bar.from, bar.to)} />
      ))}
      {marks.map((mark) => (
        <span key={mark.label} className="timeline-mark" title={mark.label} style={{ left: `${mark.at}%` }} />
      ))}
    </div>
  );
}
