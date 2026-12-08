import { STATUSES, label } from '../constants.js';

export default function IssueCard({ issue, onView, onEdit, onDelete, onStatusChange }) {
  return (
    <li className="card">
      <div className="card-main">
        <h3>{issue.title}</h3>
        <p className="muted clamp">{issue.description}</p>
        <span className={`badge ${issue.priority}`}>{label(issue.priority)} priority</span>
      </div>
      <div className="card-actions">
        <select
          aria-label={`Status of ${issue.title}`}
          value={issue.status}
          onChange={(e) => onStatusChange(issue, e.target.value)}
        >
          {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <button className="secondary" onClick={() => onView(issue)}>View</button>
        <button className="secondary" onClick={() => onEdit(issue)}>Edit</button>
        <button className="danger" onClick={() => onDelete(issue)}>Delete</button>
      </div>
    </li>
  );
}
