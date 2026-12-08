import { useState } from 'react';
import Modal from './Modal.jsx';

export default function ConfirmDialog({ issue, onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Delete issue?" onClose={onCancel}>
      <p>“{issue.title}” will be permanently deleted. This cannot be undone.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="secondary" onClick={onCancel} disabled={busy} autoFocus>Cancel</button>
        <button className="danger" onClick={handleDelete} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>
      </div>
    </Modal>
  );
}
