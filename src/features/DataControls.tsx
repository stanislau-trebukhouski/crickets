import { useRef, useState } from 'react';
import { parse, serialize } from '../domain/backup.ts';
import type { Day } from '../domain/day.ts';
import { sampleApplications } from '../domain/sample.ts';
import { useApplications } from '../store/applications.ts';
import { Button } from '../ui/Button.tsx';

export function DataControls({ today }: { today: Day }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const { replaceAll } = useApplications.getState();

  const download = () => {
    const url = URL.createObjectURL(new Blob([serialize(useApplications.getState().applications)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `crickets-${today}.json` }).click();
    URL.revokeObjectURL(url);
  };

  const restore = async (file: File) => {
    const applications = parse(await file.text());
    if (applications) replaceAll(applications, `Restored ${file.name}`);
    setError(applications ? '' : `${file.name} isn't a Crickets backup, so nothing was changed.`);
  };

  return (
    <footer className="data">
      <p>Everything stays in this browser. The companies you see at first are made up.</p>
      <div className="data-buttons">
        <Button variant="text" onClick={() => replaceAll([], 'Cleared the list')}>Start with an empty list</Button>
        <Button variant="text" onClick={() => replaceAll(sampleApplications(today), 'Loaded the sample data')}>Load the sample data</Button>
        <Button variant="text" onClick={download}>Download a backup</Button>
        <Button variant="text" onClick={() => fileInput.current?.click()}>Restore a backup</Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json"
          hidden
          aria-label="Backup file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void restore(file);
          }}
        />
      </div>
      {error && <p role="alert" className="data-error">{error}</p>}
    </footer>
  );
}
