import { useState } from 'react';
import Field from './Field.jsx';
import Modal from './Modal.jsx';
import { PRIORITIES, STATUSES, label } from '../constants.js';

export default function IssueForm({ issue, onSave, onClose }) {
  const [form, setForm] = useState({
    title: issue?.title ?? '',
    description: issue?.description ?? '',
    priority: issue?.priority ?? 'medium',
    status: issue?.status ?? 'open',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    if (!form.title.trim()) found.title = 'Title is required';
    if (!form.description.trim()) found.description = 'Description is required';
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await onSave(form);
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={issue ? 'Edit issue' : 'New issue'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        {message && <p className="error" role="alert">{message}</p>}
        <Field label="Title" maxLength={120} autoFocus {...bind('title')} />
        <Field label="Description" as="textarea" rows={5} maxLength={2000} {...bind('description')} />
        <div className="row">
          <Field label="Priority" as="select" {...bind('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{label(p)}</option>)}
          </Field>
          <Field label="Status" as="select" {...bind('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </Field>
        </div>
        <div className="actions">
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
          <button disabled={busy}>{busy ? 'Saving…' : 'Save issue'}</button>
        </div>
      </form>
    </Modal>
  );
}
