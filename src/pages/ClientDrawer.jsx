import { useState } from 'react';
import { OPEN_STAGES, OWNERS, OWNER_BY_ID, TASK_TYPES } from '../data.js';
import { addDays, fmtDate, fmtKES, fmtKESCompact, fmtShortDate, relativeDay, startOfToday, sum, toISO, todayISO } from '../utils.js';
import { Avatar, Drawer, Icon, StageBadge } from '../ui.jsx';

const TYPE_LABEL = { call: 'Call', meeting: 'Meeting', email: 'Email', update: 'Pipeline update' };

export default function ClientDrawer({ client, deals, tasks, activities, onClose, onAddActivity, onAddTask, onToggleTask }) {
  const today = todayISO();
  const [actType, setActType] = useState('call');
  const [actNote, setActNote] = useState('');
  const [actError, setActError] = useState('');
  const [fuTitle, setFuTitle] = useState('');
  const [fuDate, setFuDate] = useState(toISO(addDays(startOfToday(), 3)));
  const [fuType, setFuType] = useState('Call');
  const [fuError, setFuError] = useState('');
  const [filter, setFilter] = useState('all');

  const openDeals = deals.filter((d) => OPEN_STAGES.includes(d.stage));
  const wonValue = sum(deals.filter((d) => d.stage === 'won'), (d) => d.value);
  const openTasks = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due));
  const next = openTasks[0];
  const timeline = [...activities]
    .filter((a) => filter === 'all' || a.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date));

  const submitActivity = (e) => {
    e.preventDefault();
    if (!actNote.trim()) {
      setActError('Add a short note about the interaction.');
      return;
    }
    onAddActivity({ clientId: client.id, type: actType, date: today, note: actNote.trim(), by: client.owner });
    setActNote('');
    setActError('');
  };

  const submitFollowUp = (e) => {
    e.preventDefault();
    if (!fuTitle.trim() || !fuDate) {
      setFuError('Add a title and a due date.');
      return;
    }
    onAddTask({ clientId: client.id, title: fuTitle.trim(), due: fuDate, type: fuType, owner: client.owner, priority: 'Medium' });
    setFuTitle('');
    setFuError('');
  };

  return (
    <Drawer labelledBy="drawer-title" onClose={onClose}>
      <div className="drawer-head">
        <div>
          <p className="eyebrow">{client.type} client · {client.segment}</p>
          <h2 id="drawer-title">{client.name}</h2>
          <p className="muted small">
            {client.city} · Client since {fmtDate(client.since)} · <span className={`badge status-${client.status.toLowerCase()}`}>{client.status}</span>
          </p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close client details" data-autofocus>
          <Icon name="close" />
        </button>
      </div>

      <div className="drawer-body">
        <div className="contact-grid">
          <a className="contact" href={`tel:${client.phone.replace(/\s/g, '')}`}>
            <Icon name="call" size={16} /> {client.phone}
          </a>
          <a className="contact" href={`mailto:${client.email}`}>
            <Icon name="email" size={16} /> {client.email}
          </a>
        </div>

        <dl className="facts">
          <div>
            <dt>AUM</dt>
            <dd>{client.aum ? fmtKESCompact(client.aum) : '—'}</dd>
          </div>
          <div>
            <dt>Open pipeline</dt>
            <dd>{fmtKESCompact(sum(openDeals, (d) => d.value))}</dd>
          </div>
          <div>
            <dt>Won to date</dt>
            <dd>{fmtKESCompact(wonValue)}</dd>
          </div>
          <div>
            <dt>Risk profile</dt>
            <dd>{client.risk}</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd>{client.source}</dd>
          </div>
          <div>
            <dt>Relationship manager</dt>
            <dd>
              <Avatar ownerId={client.owner} showName />
            </dd>
          </div>
        </dl>

        <section className="drawer-section next-up">
          <h3>Next follow-up</h3>
          {next ? (
            <div className={`next-card ${next.due < today ? 'is-overdue' : next.due === today ? 'is-today' : ''}`}>
              <label className="check">
                <input type="checkbox" checked={false} onChange={() => onToggleTask(next.id)} />
                <span>
                  <strong>{next.title}</strong>
                  <span className="block small">
                    {next.type} · {fmtShortDate(next.due)} · {relativeDay(next.due)}
                  </span>
                </span>
              </label>
            </div>
          ) : (
            <p className="muted">No follow-up scheduled.</p>
          )}
          {openTasks.length > 1 && (
            <ul className="mini-tasks">
              {openTasks.slice(1).map((t) => (
                <li key={t.id}>
                  <label className="check">
                    <input type="checkbox" checked={false} onChange={() => onToggleTask(t.id)} />
                    <span>
                      {t.title} <span className="muted small">· {fmtShortDate(t.due)}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          <form className="inline-form" onSubmit={submitFollowUp} noValidate>
            <div className="field grow">
              <label htmlFor="fu-title">Schedule a follow-up</label>
              <input id="fu-title" placeholder="e.g. Call to confirm site visit" value={fuTitle} onChange={(e) => setFuTitle(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="fu-type">Type</label>
              <select id="fu-type" value={fuType} onChange={(e) => setFuType(e.target.value)}>
                {TASK_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="fu-date">Due</label>
              <input id="fu-date" type="date" value={fuDate} onChange={(e) => setFuDate(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">
              Schedule
            </button>
            {fuError && (
              <p className="form-error full" role="alert">
                {fuError}
              </p>
            )}
          </form>
        </section>

        <section className="drawer-section">
          <h3>Deals ({deals.length})</h3>
          {deals.length === 0 ? (
            <p className="muted">No deals yet for this client.</p>
          ) : (
            <ul className="list">
              {[...deals]
                .sort((a, b) => b.value - a.value)
                .map((d) => (
                  <li key={d.id} className="list-row">
                    <div className="list-main">
                      <strong>{d.product}</strong>
                      <span className="small muted">
                        <StageBadge stage={d.stage} /> · {OPEN_STAGES.includes(d.stage) ? 'closes' : 'closed'} {fmtShortDate(d.closeDate)}
                      </span>
                    </div>
                    <div className="list-side">
                      <strong>{fmtKES(d.value)}</strong>
                      <span className="small muted">{OWNER_BY_ID[d.owner]?.name}</span>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="drawer-section">
          <div className="section-head">
            <h3>Activity timeline</h3>
            <div className="seg-control" role="group" aria-label="Filter activity">
              {['all', 'call', 'meeting', 'email'].map((f) => (
                <button key={f} type="button" className={filter === f ? 'on' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f === 'all' ? 'All' : TYPE_LABEL[f] + 's'}
                </button>
              ))}
            </div>
          </div>

          <form className="log-form" onSubmit={submitActivity} noValidate>
            <div className="field">
              <label htmlFor="act-type">Log activity</label>
              <select id="act-type" value={actType} onChange={(e) => setActType(e.target.value)}>
                <option value="call">Call</option>
                <option value="meeting">Meeting</option>
                <option value="email">Email</option>
              </select>
            </div>
            <div className="field grow">
              <label htmlFor="act-note">Note</label>
              <textarea id="act-note" rows={2} placeholder="What was discussed? Any next steps?" value={actNote} onChange={(e) => setActNote(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">
              Log
            </button>
            {actError && (
              <p className="form-error full" role="alert">
                {actError}
              </p>
            )}
          </form>

          {timeline.length === 0 ? (
            <p className="muted">No activity of this type yet.</p>
          ) : (
            <ol className="timeline">
              {timeline.map((a) => (
                <li key={a.id} className={`tl-item tl-${a.type}`}>
                  <span className="tl-icon" aria-hidden="true">
                    <Icon name={a.type} size={14} />
                  </span>
                  <div className="tl-body">
                    <p className="tl-head">
                      <strong>{TYPE_LABEL[a.type]}</strong>
                      <span className="muted small">
                        {fmtDate(a.date)} · {OWNER_BY_ID[a.by]?.name || OWNERS[0].name}
                      </span>
                    </p>
                    <p className="tl-note">{a.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </Drawer>
  );
}
