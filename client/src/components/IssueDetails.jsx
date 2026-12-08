import Modal from './Modal.jsx';
import { label } from '../constants.js';

export default function IssueDetails({ issue, onClose, onEdit }) {
  const date = (value) => new Date(value).toLocaleString();
  return (
    <Modal title={issue.title} onClose={onClose}>
      <p>
        <span className={`badge ${issue.priority}`}>{label(issue.priority)} priority</span>{' '}
        <span className="badge">{label(issue.status)}</span>
      </p>
      <p className="description">{issue.description}</p>
      <p className="muted">Created {date(issue.createdAt)}<br />Updated {date(issue.updatedAt)}</p>
      <div className="actions">
        <button className="secondary" onClick={onClose}>Close</button>
        <button onClick={onEdit}>Edit</button>
      </div>
    </Modal>
  );
}
