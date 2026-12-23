import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { addDays, localDay } from '../domain/day.ts';
import { loadSaved, useApplications } from '../store/applications.ts';
import { App } from './App.tsx';

const today = localDay(new Date());

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  useApplications.setState({
    undoStack: [],
    applications: [
      { id: 'q', company: 'Quietco', role: 'Engineer', history: [{ kind: 'applied', on: addDays(today, -30) }] },
      { id: 'f', company: 'Freshco', role: 'Designer', history: [{ kind: 'applied', on: today }] },
    ],
  });
});

it('logs a nudge, remembers it, and takes it back', async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('One company has gone quiet');

  await user.click(screen.getByRole('button', { name: 'Log a nudge to Quietco' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Nobody is keeping you waiting');
  expect(screen.getByRole('status')).toHaveTextContent('Logged a nudge to Quietco');
  expect(loadSaved()?.[0]?.history).toHaveLength(2);

  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('One company has gone quiet');
  expect(loadSaved()?.[0]?.history).toHaveLength(1);
});

it('keeps the filter in the URL', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('radio', { name: /Time to nudge/ }));
  expect(window.location.search).toBe('?show=nudge');
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
});

it('moves an application to the next stage from its details', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Freshco/ }));
  const actions = within(screen.getByRole('group', { name: 'Update Freshco' }));
  await user.click(actions.getByRole('button', { name: 'Move to screening' }));
  expect(actions.getByRole('button', { name: 'Move to interviews' })).toBeVisible();
});
