import type { Day } from '../domain/day.ts';
import { useApplications } from '../store/applications.ts';
import { Button } from '../ui/Button.tsx';
import { Dialog } from '../ui/Dialog.tsx';

export function AddDialog({ today, onClose }: { today: Day; onClose: () => void }) {
  const save = (form: FormData) => {
    const text = (name: string) => String(form.get(name) ?? '').trim();
    const company = text('company');
    const role = text('role');
    if (!company || !role) return;
    useApplications.getState().add({ company, role, on: text('on') || today });
    onClose();
  };

  return (
    <Dialog title="Add an application" onClose={onClose}>
      <form action={save} className="form">
        <label>
          Company
          <input name="company" required pattern=".*\S.*" autoComplete="off" />
        </label>
        <label>
          Role
          <input name="role" required pattern=".*\S.*" autoComplete="off" />
        </label>
        <label>
          Day you applied
          <input name="on" type="date" required defaultValue={today} max={today} />
        </label>
        <div className="form-buttons">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="solid">
            Add application
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
