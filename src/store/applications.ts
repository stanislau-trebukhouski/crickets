import { create } from 'zustand';
import { record, type Application, type HistoryEvent } from '../domain/application.ts';
import { parse, serialize } from '../domain/backup.ts';
import type { Day } from '../domain/day.ts';

const STORAGE_KEY = 'crickets';
const UNDO_LIMIT = 50;

interface Change {
  /** What the change did, in the words shown next to the Undo button. */
  label: string;
  before: Application[];
}

interface ApplicationsState {
  applications: Application[];
  undoStack: Change[];
  add: (details: { company: string; role: string; on: Day }) => void;
  record: (id: string, event: Exclude<HistoryEvent, { kind: 'applied' }>, label: string) => void;
  remove: (id: string) => void;
  replaceAll: (applications: Application[], label: string) => void;
  undo: () => void;
}

function save(applications: Application[]) {
  try {
    localStorage.setItem(STORAGE_KEY, serialize(applications));
  } catch {
    // Storage can be full or blocked. The app keeps working, it just won't remember.
  }
}

export function loadSaved(): Application[] | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? null : parse(saved);
  } catch {
    return null;
  }
}

export const useApplications = create<ApplicationsState>()((set, get) => {
  const change = (label: string, applications: Application[]) => {
    const before = get().applications;
    set({ applications, undoStack: [...get().undoStack, { label, before }].slice(-UNDO_LIMIT) });
    save(applications);
  };

  return {
    applications: [],
    undoStack: [],
    add: ({ company, role, on }) =>
      change(`Added ${company}`, [
        ...get().applications,
        { id: crypto.randomUUID(), company, role, history: [{ kind: 'applied', on }] },
      ]),
    record: (id, event, label) =>
      change(label, get().applications.map((a) => (a.id === id ? record(a, event) : a))),
    remove: (id) => {
      const target = get().applications.find((a) => a.id === id);
      if (target) change(`Deleted ${target.company}`, get().applications.filter((a) => a.id !== id));
    },
    replaceAll: (applications, label) => change(label, applications),
    undo: () => {
      const last = get().undoStack.at(-1);
      if (!last) return;
      set({ applications: last.before, undoStack: get().undoStack.slice(0, -1) });
      save(last.before);
    },
  };
});
