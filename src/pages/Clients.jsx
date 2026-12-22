import { useMemo, useState } from 'react';
import { OPEN_STAGES, OWNERS, SEGMENTS, STATUSES } from '../data.js';
import { fmtKESCompact, fmtShortDate, relativeDay, sum, todayISO } from '../utils.js';
import { Avatar, EmptyState, Icon } from '../ui.jsx';

const COLUMNS = [
  { key: 'name', label: 'Client' },
  { key: 'segment', label: 'Segment' },
  { key: 'city', label: 'City' },
  { key: 'owner', label: 'Relationship manager' },
  { key: 'aum', label: 'AUM', num: true },
  { key: 'pipeline', label: 'Open pipeline', num: true },
  { key: 'lastActivity', label: 'Last activity' },
  { key: 'nextFollowUp', label: 'Next follow-up' },
  { key: 'status', label: 'Status' },
];

export default function Clients({ clients, deals, tasks, activities, onOpenClient }) {
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState('all');
  const [owner, setOwner] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState({ key: 'pipeline', dir: 'desc' });
  const today = todayISO();

  const rows = useMemo(() => {
    return clients.map((c) => {
      const open = deals.filter((d) => d.clientId === c.id && OPEN_STAGES.includes(d.stage));
      const acts = activities.filter((a) => a.clientId === c.id && a.type !== 'update');
      const lastActivity = acts.reduce((m, a) => (a.date > m ? a.date : m), '');
      const nextTask = tasks
        .filter((t) => t.clientId === c.id && !t.done)
        .sort((a, b) => a.due.localeCompare(b.due))[0];
      return {
        ...c,
        pipeline: sum(open, (d) => d.value),
        openDeals: open.length,
        lastActivity,
        nextFollowUp: nextTask?.due || '',
        nextTitle: nextTask?.title || '',
      };
    });
  }, [clients, deals, tasks, activities]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (segment === 'all' || r.segment === segment) &&
        (owner === 'all' || r.owner === owner) &&
        (status === 'all' || r.status === status) &&
        (!q || [r.name, r.email, r.phone, r.city].some((v) => v.toLowerCase().includes(q)))
    );
    const dir = sort.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      let av = a[sort.key];
      let bv = b[sort.key];
      if (sort.key === 'owner') {
        av = OWNERS.find((o) => o.id === av)?.name;
        bv = OWNERS.find((o) => o.id === bv)?.name;
      }
      if (sort.key === 'nextFollowUp') {
        av = av || '9999';
        bv = bv || '9999';
      }
      if (typeof av === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [rows, query, segment, owner, status, sort]);

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: COLUMNS.find((c) => c.key === key)?.num ? 'desc' : 'asc' }));

  const totalAum = sum(filtered, (r) => r.aum);
  const totalPipeline = sum(filtered, (r) => r.pipeline);
  const filtersActive = query || segment !== 'all' || owner !== 'all' || status !== 'all';

  const exportCsv = () => {
    const header = ['Client', 'Type', 'Segment', 'City', 'Relationship manager', 'AUM (KES)', 'Open pipeline (KES)', 'Status', 'Phone', 'Email', 'Next follow-up'];
    const lines = filtered.map((r) =>
      [r.name, r.type, r.segment, r.city, OWNERS.find((o) => o.id === r.owner)?.name, r.aum, r.pipeline, r.status, r.phone, r.email, r.nextFollowUp]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'savanna-wealth-clients-sample.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Relationships</p>
          <h1>Clients</h1>
          <p className="muted">Search and filter the book. Select a client to see their timeline, deals and follow-ups.</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-outline" onClick={exportCsv}>
            Export CSV
          </button>
        </div>
      </div>

      <div className="summary-bar">
        <div>
          <span className="small muted">Clients shown</span>
          <strong>
            {filtered.length} of {clients.length}
          </strong>
        </div>
        <div>
          <span className="small muted">Assets under management</span>
          <strong>{fmtKESCompact(totalAum)}</strong>
        </div>
        <div>
          <span className="small muted">Open pipeline</span>
          <strong>{fmtKESCompact(totalPipeline)}</strong>
        </div>
        <div>
          <span className="small muted">Follow-ups overdue</span>
          <strong>{filtered.filter((r) => r.nextFollowUp && r.nextFollowUp < today).length}</strong>
        </div>
      </div>

      <div className="filters">
        <div className="field search-field">
          <label htmlFor="cl-search" className="sr-only">
            Search clients
          </label>
          <Icon name="search" size={16} className="search-icon" />
          <input id="cl-search" type="search" placeholder="Search name, email, phone or city" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cl-segment" className="sr-only">
            Segment
          </label>
          <select id="cl-segment" value={segment} onChange={(e) => setSegment(e.target.value)}>
            <option value="all">All segments</option>
            {SEGMENTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cl-owner" className="sr-only">
            Relationship manager
          </label>
          <select id="cl-owner" value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="all">All relationship managers</option>
            {OWNERS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cl-status" className="sr-only">
            Status
          </label>
          <select id="cl-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {filtersActive && (
          <button
            type="button"
            className="btn btn-small btn-ghost"
            onClick={() => {
              setQuery('');
              setSegment('all');
              setOwner('all');
              setStatus('all');
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="card table-card">
        {filtered.length === 0 ? (
          <EmptyState title="No clients match these filters">Try a different search or clear the filters.</EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table table-clients">
              <thead>
                <tr>
                  {COLUMNS.map((c) => {
                    const active = sort.key === c.key;
                    return (
                      <th
                        key={c.key}
                        scope="col"
                        className={c.num ? 'num' : ''}
                        aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      >
                        <button type="button" className="sort-btn" onClick={() => toggleSort(c.key)}>
                          {c.label}
                          <span className={`sort-ind ${active ? 'on' : ''}`} aria-hidden="true">
                            {active ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="clickable" onClick={() => onOpenClient(r.id)}>
                    <td>
                      <button
                        type="button"
                        className="link-btn strong"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenClient(r.id);
                        }}
                      >
                        {r.name}
                      </button>
                      <span className="block small muted">{r.type}</span>
                    </td>
                    <td>
                      <span className={`badge seg-${r.segment.split(' ')[0].toLowerCase()}`}>{r.segment}</span>
                    </td>
                    <td>{r.city}</td>
                    <td>
                      <Avatar ownerId={r.owner} showName />
                    </td>
                    <td className="num">{r.aum ? fmtKESCompact(r.aum) : '—'}</td>
                    <td className="num">
                      {r.pipeline ? fmtKESCompact(r.pipeline) : '—'}
                      {r.openDeals > 0 && <span className="block small muted">{r.openDeals} open</span>}
                    </td>
                    <td>{r.lastActivity ? fmtShortDate(r.lastActivity) : '—'}</td>
                    <td>
                      {r.nextFollowUp ? (
                        <span className={r.nextFollowUp < today ? 'text-bad' : r.nextFollowUp === today ? 'text-warn' : ''}>
                          {fmtShortDate(r.nextFollowUp)}
                          <span className="block small muted">{relativeDay(r.nextFollowUp)}</span>
                        </span>
                      ) : (
                        <span className="muted">None scheduled</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge status-${r.status.toLowerCase()}`}>{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
