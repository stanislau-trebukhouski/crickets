import { useSyncExternalStore } from 'react';
import { localDay } from '../domain/day.ts';

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

/** Today's date. Updates by itself when a tab is left open past midnight. */
export const useToday = () => useSyncExternalStore(subscribe, () => localDay(new Date()));
