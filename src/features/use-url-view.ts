import { useSyncExternalStore } from 'react';
import { FILTERS, type Filter } from '../domain/listing.ts';

const CHANGED = 'crickets:view';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The filter and search live in the URL, so a view survives a reload and can be bookmarked. */
export function useUrlView() {
  const query = useSyncExternalStore(subscribe, () => window.location.search);
  const params = new URLSearchParams(query);
  const show = params.get('show');

  const setView = (next: { filter?: Filter; search?: string }) => {
    const updated = new URLSearchParams(window.location.search);
    if (next.filter !== undefined) updated.set('show', next.filter);
    if (next.search !== undefined) updated.set('q', next.search);
    if (updated.get('show') === 'open') updated.delete('show');
    if (!updated.get('q')) updated.delete('q');
    const search = updated.toString();
    window.history.replaceState(null, '', search ? `?${search}` : window.location.pathname);
    window.dispatchEvent(new Event(CHANGED));
  };

  return {
    filter: FILTERS.find((filter) => filter === show) ?? 'open',
    search: params.get('q') ?? '',
    setView,
  };
}
