import { useCallback, useEffect, useState } from 'react';
import { issueApi } from '../api/client.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import IssueCard from '../components/IssueCard.jsx';
import IssueDetails from '../components/IssueDetails.jsx';
import IssueForm from '../components/IssueForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { PRIORITIES, STATUSES, label } from '../constants.js';

const NO_FILTERS = { title: '', status: '', priority: '' };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [issues, setIssues] = useState([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState(null); // { type: 'create' | 'edit' | 'view' | 'delete', issue }
  const [version, setVersion] = useState(0); // bump to reload the list

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    // short delay so typing does not send a request per keystroke
    const timer = setTimeout(async () => {
      try {
        const data = await issueApi.list(filters, controller.signal);
        setIssues(data.issues);
        setError('');
        setLoading(false);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort(); // ignore responses from older searches
    };
  }, [filters, version]);

  const close = () => setDialog(null);
  const setFilter = (name) => (e) => setFilters({ ...filters, [name]: e.target.value });

  // runs an action and shows any failure at the top of the page
  async function run(action) {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  async function save(form) {
    if (dialog.type === 'edit') await issueApi.update(dialog.issue._id, form);
    else await issueApi.create(form);
    close();
    reload();
  }

  async function remove() {
    await issueApi.remove(dialog.issue._id);
    close();
    reload();
  }

  const changeStatus = (issue, status) =>
    run(async () => {
      await issueApi.update(issue._id, { status });
      reload();
    });

  const view = (issue) =>
    run(async () => {
      const data = await issueApi.get(issue._id);
      setDialog({ type: 'view', issue: data.issue });
    });

  const filtering = Object.values(filters).some(Boolean);

  return (
    <>
      <header>
        <strong>Mini Issue Tracker</strong>
        <div>
          <span className="muted">{user.name}</span>
          <button className="secondary" onClick={() => run(logout)}>Log out</button>
        </div>
      </header>

      <main>
        <div className="title-row">
          <h1>My issues</h1>
          <button onClick={() => setDialog({ type: 'create' })}>New issue</button>
        </div>

        <div className="filters" role="search">
          <input type="search" aria-label="Search by title" placeholder="Search by title" maxLength={120}
            value={filters.title} onChange={setFilter('title')} />
          <select aria-label="Filter by status" value={filters.status} onChange={setFilter('status')}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
          <select aria-label="Filter by priority" value={filters.priority} onChange={setFilter('priority')}>
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{label(p)}</option>)}
          </select>
          {filtering && <button className="secondary" onClick={() => setFilters(NO_FILTERS)}>Clear</button>}
        </div>

        {error && <p className="error" role="alert">{error}</p>}

        {loading ? (
          <p className="center">Loading issues…</p>
        ) : issues.length === 0 ? (
          <p className="center muted">
            {filtering ? 'No issues match your search.' : 'No issues yet. Create your first one.'}
          </p>
        ) : (
          <ul className="issues">
            {issues.map((issue) => (
              <IssueCard key={issue._id} issue={issue}
                onView={view}
                onEdit={(i) => setDialog({ type: 'edit', issue: i })}
                onDelete={(i) => setDialog({ type: 'delete', issue: i })}
                onStatusChange={changeStatus} />
            ))}
          </ul>
        )}
      </main>

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <IssueForm issue={dialog.issue} onSave={save} onClose={close} />
      )}
      {dialog?.type === 'view' && (
        <IssueDetails issue={dialog.issue} onClose={close}
          onEdit={() => setDialog({ type: 'edit', issue: dialog.issue })} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog issue={dialog.issue} onConfirm={remove} onCancel={close} />
      )}
    </>
  );
}
