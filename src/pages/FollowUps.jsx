import { useMemo, useState } from 'react';
import { OWNERS, PRIORITIES, TASK_TYPES } from '../data.js';
import { addDays, fmtShortDate, relativeDay, startOfToday, toISO, todayISO } from '../utils.js';
import { Avatar, EmptyState, Icon } from '../ui.jsx';

const TYPE_ICON = { Call: 'call', Meeting: 'meeting', Email: 'email', Admin: 'admin' };

function TaskRow({ task, client, onToggle, onOpenClient }) {
  const today = todayISO();
  const state = task.done ? 'done' : task.due < today ? 'overdue' : task.due === today ? 'today' : 'upcoming';
  const id = `task-${task.id}`;
  return (
    <li className={`task task-${state}`}>
      <input id={id} type="checkbox" className="task-check" checked={task.done} onChange={() => onToggle(task.id)} />
      <div className="task-body">
        <label htmlFor={id} className="task-title">
          {task.title}
        </label>
        <div className="task-meta small">
          <button type="button" className="link-btn" onClick={() => onOpenClient(task.clientId)}>
            {client?.name}
          </button>
          <span className="muted">
            <Icon name={TYPE_ICON[task.type]} size={13} /> {task.type}
          </span>
          <span className={`badge prio-${task.priority.toLowerCase()}`}>{task.priority}</span>
        </div>
      </div>
      <div className="task-side">
        <span className={`due due-${state}`}>
          {task.done ? `Done ${task.doneOn ? fmtShortDate(task.doneOn) : ''}` : `${fmtShortDate(task.due)} · ${relativeDay(task.due)}`}
        </span>
        <Avatar ownerId={task.owner} />
      </div>
    </li>
  );
}

function Group({ title, tasks, tone, empty, ...rest }) {
  return (
    <section className={`card task-group tone-${tone}`} aria-labelledby={`grp-${tone}`}>
      <div className="card-head">
        <h2 id={`grp-${tone}`} className="card-title">
          {title} <span className="count">{tasks.length}</span>
        </h2>
      </div>
      {tasks.length === 0 ? (
        <p className="muted small group-empty">{empty}</p>
      ) : (
        <ul className="task-list">
          {tasks.map((t) => (
            <TaskRow key={t.id} task={t} client={rest.clientById[t.clientId]} onToggle={rest.onToggle} onOpenClient={rest.onOpenClient} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function FollowUps({ tasks, clients, clientById, onToggleTask, onAddTask, onClearCompleted, onOpenClient }) {
  const today = todayISO();
  const [owner, setOwner] = useState('all');
  const [type, setType] = useState('all');
  const [showDone, setShowDone] = useState(true);
  const [adding, setAdding] = useState(false);
  const sortedClients = useMemo(() => [...clients].sort((a, b) => a.name.localeCompare(b.name)), [clients]);
  const [form, setForm] = useState({
    title: '',
    clientId: sortedClients[0]?.id || '',
    due: today,
    type: 'Call',
    priority: 'Medium',
  });
  const [error, setError] = useState('');

  const visible = tasks.filter((t) => (owner === 'all' || t.owner === owner) && (type === 'all' || t.type === type));
  const byDue = (a, b) => a.due.localeCompare(b.due) || PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority);
  const overdue = visible.filter((t) => !t.done && t.due < today).sort(byDue);
  const dueToday = visible.filter((t) => !t.done && t.due === today).sort(byDue);
  const upcoming = visible.filter((t) => !t.done && t.due > today).sort(byDue);
  const done = visible.filter((t) => t.done).sort((a, b) => (b.doneOn || '').localeCompare(a.doneOn || ''));
  const nextWeek = toISO(addDays(startOfToday(), 7));
  const total = overdue.length + dueToday.length + upcoming.length + done.length;
  const pct = total ? Math.round((done.length / total) * 100) : 0;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.due) {
      setError('Add a title and a due date.');
      return;
    }
    const client = clientById[form.clientId];
    onAddTask({ ...form, title: form.title.trim(), owner: client?.owner || OWNERS[0].id });
    setForm((f) => ({ ...f, title: '' }));
    setError('');
    setAdding(false);
  };

  const shared = { clientById, onToggle: onToggleTask, onOpenClient };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Tasks</p>
          <h1>Follow-ups</h1>
          <p className="muted">Calls, meetings and admin owed to clients. Tick a task to mark it done.</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAdding((a) => !a)} aria-expanded={adding} aria-controls="add-task">
            <Icon name="plus" size={16} /> {adding ? 'Close' : 'Add follow-up'}
          </button>
        </div>
      </div>

      <div className="summary-bar">
        <div>
          <span className="small muted">Overdue</span>
          <strong className={overdue.length ? 'text-bad' : ''}>{overdue.length}</strong>
        </div>
        <div>
          <span className="small muted">Due today</span>
          <strong>{dueToday.length}</strong>
        </div>
        <div>
          <span className="small muted">Next 7 days</span>
          <strong>{upcoming.filter((t) => t.due <= nextWeek).length}</strong>
        </div>
        <div>
          <span className="small muted">Completed</span>
          <strong>
            {done.length} <span className="small muted">({pct}%)</span>
          </strong>
          <span className="progress" aria-hidden="true">
            <span style={{ width: `${pct}%` }} />
          </span>
        </div>
      </div>

      {adding && (
        <form id="add-task" className="card add-task" onSubmit={submit} noValidate>
          <div className="field grow">
            <label htmlFor="at-title">Follow-up</label>
            <input id="at-title" placeholder="e.g. Send Real Estate brochure" value={form.title} onChange={set('title')} autoFocus />
          </div>
          <div className="field">
            <label htmlFor="at-client">Client</label>
            <select id="at-client" value={form.clientId} onChange={set('clientId')}>
              {sortedClients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="at-type">Type</label>
            <select id="at-type" value={form.type} onChange={set('type')}>
              {TASK_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="at-priority">Priority</label>
            <select id="at-priority" value={form.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="at-due">Due</label>
            <input id="at-due" type="date" value={form.due} onChange={set('due')} />
          </div>
          <button type="submit" className="btn btn-primary">
            Save
          </button>
          {error && (
            <p className="form-error full" role="alert">
              {error}
            </p>
          )}
        </form>
      )}

      <div className="filters">
        <div className="field">
          <label htmlFor="fu-owner" className="sr-only">
            Relationship manager
          </label>
          <select id="fu-owner" value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="all">All relationship managers</option>
            {OWNERS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="fu-type-filter" className="sr-only">
            Task type
          </label>
          <select id="fu-type-filter" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            {TASK_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <label className="check">
          <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} />
          Show completed
        </label>
      </div>

      {total === 0 ? (
        <div className="card">
          <EmptyState title="No follow-ups match these filters" />
        </div>
      ) : (
        <div className="task-groups">
          <Group title="Overdue" tone="overdue" tasks={overdue} empty="Nothing overdue. Nicely done." {...shared} />
          <Group title="Due today" tone="today" tasks={dueToday} empty="Nothing else due today." {...shared} />
          <Group title="Upcoming" tone="upcoming" tasks={upcoming} empty="No upcoming follow-ups." {...shared} />
          {showDone && (
            <section className="card task-group tone-done" aria-labelledby="grp-done">
              <div className="card-head">
                <h2 id="grp-done" className="card-title">
                  Completed <span className="count">{done.length}</span>
                </h2>
                {done.length > 0 && (
                  <button type="button" className="btn btn-small btn-outline" onClick={onClearCompleted}>
                    Clear completed
                  </button>
                )}
              </div>
              {done.length === 0 ? (
                <p className="muted small group-empty">Completed follow-ups will appear here.</p>
              ) : (
                <ul className="task-list">
                  {done.map((t) => (
                    <TaskRow key={t.id} task={t} client={clientById[t.clientId]} onToggle={onToggleTask} onOpenClient={onOpenClient} />
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
