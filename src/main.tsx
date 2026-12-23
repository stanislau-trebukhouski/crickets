import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/bricolage-grotesque';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { localDay } from './domain/day.ts';
import { sampleApplications } from './domain/sample.ts';
import { App } from './features/App.tsx';
import { loadSaved, useApplications } from './store/applications.ts';
import './styles.css';

useApplications.setState({ applications: loadSaved() ?? sampleApplications(localDay(new Date())) });

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
