import { useMemo, useState } from 'react';
import { OPEN_STAGES, OWNERS, PRODUCTS, PRODUCT_COLORS, STAGES, STAGE_BY_ID } from '../data.js';
import { addDays, fmtKES, fmtKESCompact, fmtShortDate, startOfToday, sum, toISO, todayISO } from '../utils.js';
import { Avatar, Icon, Modal } from '../ui.jsx';

function DealCard({ deal, client, onMove, onOpenClient, onDragStart, onDragEnd, dragging }) {
  const today = todayISO();
  const isOpen = OPEN_STAGES.includes(deal.stage);
  const late = isOpen && deal.closeDate < today;
  const selectId = `move-${deal.id}`;
  return (
    <article
      className={`deal-card ${dragging ? 'is-dragging' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, deal.id)}
      onDragEnd={onDragEnd}
      aria-label={`${client?.name}, ${deal.product}, ${fmtKES(deal.value)}`}
    >
      <div className="deal-top">
        <button type="button" className="link-btn deal-client" onClick={() => onOpenClient(deal.clientId)}>
          {client?.name}
        </button>
        <Icon name="grip" size={16} className="grip" />
      </div>
      <span className="product-tag" style={{ '--tag': PRODUCT_COLORS[deal.product] }}>
        {deal.product}
      </span>
      <p className="deal-value">{fmtKES(deal.value)}</p>
      <div className="deal-meta">
        <Avatar ownerId={deal.owner} showName />
        <span className={`small ${late ? 'text-bad' : 'muted'}`} title={isOpen ? 'Expected close date' : 'Closed on'}>
          <Icon name="calendar" size={14} /> {fmtShortDate(deal.closeDate)}
          {late && ' · late'}
        </span>
      </div>
      <div className="deal-move">
        <label htmlFor={selectId} className="small muted">
          Move to
        </label>
        <select id={selectId} value={deal.stage} onChange={(e) => onMove(deal.id, e.target.value)}>
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({Math.round(s.prob * 100)}%)
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}

function NewDealModal({ clients, onClose, onSave }) {
  const [form, setForm] = useState({
    clientId: clients[0]?.id || '',
    product: PRODUCTS[0],
    value: '',
    stage: 'lead',
    owner: clients[0]?.owner || OWNERS[0].id,
    closeDate: toISO(addDays(startOfToday(), 45)),
  });
  const [error, setError] = useState('');
  const set = (k) => (e) => {
    const v = e.target.value;
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === 'clientId') next.owner = clients.find((c) => c.id === v)?.owner || f.owner;
      return next;
    });
  };
  const submit = (e) => {
    e.preventDefault();
    const value = Number(String(form.value).replace(/[^\d.]/g, ''));
    if (!value || value <= 0) {
      setError('Enter a deal value in KES greater than zero.');
      return;
    }
    if (!form.closeDate) {
      setError('Choose an expected close date.');
      return;
    }
    onSave({ ...form, value: Math.round(value) });
    onClose();
  };
  return (
    <Modal
      title="New deal"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="new-deal-form" className="btn btn-primary">
            Add deal
          </button>
        </>
      }
    >
      <form id="new-deal-form" className="form-grid" onSubmit={submit} noValidate>
        <div className="field span-2">
          <label htmlFor="nd-client">Client</label>
          <select id="nd-client" value={form.clientId} onChange={set('clientId')} data-autofocus>
            {[...clients].sort((a, b) => a.name.localeCompare(b.name)).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="nd-product">Product</label>
          <select id="nd-product" value={form.product} onChange={set('product')}>
            {PRODUCTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="nd-value">Value (KES)</label>
          <input
            id="nd-value"
            inputMode="numeric"
            placeholder="e.g. 12,500,000"
            value={form.value}
            onChange={set('value')}
            aria-invalid={!!error && !form.value}
            aria-describedby={error ? 'nd-error' : undefined}
          />
        </div>
        <div className="field">
          <label htmlFor="nd-stage">Stage</label>
          <select id="nd-stage" value={form.stage} onChange={set('stage')}>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({Math.round(s.prob * 100)}%)
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="nd-owner">Relationship manager</label>
          <select id="nd-owner" value={form.owner} onChange={set('owner')}>
            {OWNERS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field span-2">
          <label htmlFor="nd-close">Expected close date</label>
          <input id="nd-close" type="date" value={form.closeDate} onChange={set('closeDate')} />
        </div>
        {error && (
          <p id="nd-error" className="form-error span-2" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

export default function Pipeline({ deals, clients, clientById, onMoveDeal, onAddDeal, onOpenClient }) {
  const [query, setQuery] = useState('');
  const [owner, setOwner] = useState('all');
  const [product, setProduct] = useState('all');
  const [showClosed, setShowClosed] = useState(true);
  const [dragId, setDragId] = useState(null);
  const [overStage, setOverStage] = useState(null);
  const [modal, setModal] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter(
      (d) =>
        (owner === 'all' || d.owner === owner) &&
        (product === 'all' || d.product === product) &&
        (!q || clientById[d.clientId]?.name.toLowerCase().includes(q) || d.product.toLowerCase().includes(q))
    );
  }, [deals, owner, product, query, clientById]);

  const visibleStages = showClosed ? STAGES : STAGES.filter((s) => OPEN_STAGES.includes(s.id));
  const open = filtered.filter((d) => OPEN_STAGES.includes(d.stage));
  const openTotal = sum(open, (d) => d.value);
  const weighted = sum(open, (d) => d.value * STAGE_BY_ID[d.stage].prob);
  const wonTotal = sum(filtered.filter((d) => d.stage === 'won'), (d) => d.value);

  const handleDragStart = (e, id) => {
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
    setDragId(id);
  };
  const handleDragEnd = () => {
    setDragId(null);
    setOverStage(null);
  };
  const handleDrop = (e, stageId) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || dragId;
    if (id) onMoveDeal(id, stageId);
    setDragId(null);
    setOverStage(null);
  };

  const filtersActive = query || owner !== 'all' || product !== 'all';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Sales</p>
          <h1>Deal pipeline</h1>
          <p className="muted">Drag cards between stages, or use “Move to” on each card. Totals update live.</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-primary" onClick={() => setModal(true)}>
            <Icon name="plus" size={16} /> New deal
          </button>
        </div>
      </div>

      <div className="summary-bar">
        <div>
          <span className="small muted">Open pipeline</span>
          <strong>{fmtKESCompact(openTotal)}</strong>
        </div>
        <div>
          <span className="small muted">Weighted forecast</span>
          <strong>{fmtKESCompact(weighted)}</strong>
        </div>
        <div>
          <span className="small muted">Won (all time)</span>
          <strong>{fmtKESCompact(wonTotal)}</strong>
        </div>
        <div>
          <span className="small muted">Deals shown</span>
          <strong>
            {filtered.length} of {deals.length}
          </strong>
        </div>
      </div>

      <div className="filters">
        <div className="field search-field">
          <label htmlFor="pl-search" className="sr-only">
            Search deals
          </label>
          <Icon name="search" size={16} className="search-icon" />
          <input id="pl-search" type="search" placeholder="Search client or product" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="pl-owner" className="sr-only">
            Relationship manager
          </label>
          <select id="pl-owner" value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="all">All relationship managers</option>
            {OWNERS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pl-product" className="sr-only">
            Product
          </label>
          <select id="pl-product" value={product} onChange={(e) => setProduct(e.target.value)}>
            <option value="all">All products</option>
            {PRODUCTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <label className="check">
          <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} />
          Show Won &amp; Lost
        </label>
        {filtersActive && (
          <button
            type="button"
            className="btn btn-small btn-ghost"
            onClick={() => {
              setQuery('');
              setOwner('all');
              setProduct('all');
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="board" role="list" aria-label="Pipeline stages">
        {visibleStages.map((s) => {
          const cards = filtered
            .filter((d) => d.stage === s.id)
            .sort((a, b) => (OPEN_STAGES.includes(s.id) ? a.closeDate.localeCompare(b.closeDate) : b.closeDate.localeCompare(a.closeDate)));
          const total = sum(cards, (d) => d.value);
          return (
            <section
              key={s.id}
              role="listitem"
              className={`column ${overStage === s.id ? 'drop-over' : ''}`}
              aria-labelledby={`col-${s.id}`}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (overStage !== s.id) setOverStage(s.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOverStage((o) => (o === s.id ? null : o));
              }}
              onDrop={(e) => handleDrop(e, s.id)}
            >
              <header className="column-head" style={{ '--stage': s.color }}>
                <div className="column-title">
                  <h2 id={`col-${s.id}`}>{s.name}</h2>
                  <span className="count">{cards.length}</span>
                  <span className="prob">{Math.round(s.prob * 100)}%</span>
                </div>
                <p className="column-total">
                  {fmtKESCompact(total)}
                  {OPEN_STAGES.includes(s.id) && <span className="muted small">Weighted {fmtKESCompact(total * s.prob)}</span>}
                </p>
              </header>
              <div className="column-body">
                {cards.length === 0 ? (
                  <p className="column-empty">Drop a deal here</p>
                ) : (
                  cards.map((d) => (
                    <DealCard
                      key={d.id}
                      deal={d}
                      client={clientById[d.clientId]}
                      onMove={onMoveDeal}
                      onOpenClient={onOpenClient}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                      dragging={dragId === d.id}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>

      {modal && <NewDealModal clients={clients} onClose={() => setModal(false)} onSave={onAddDeal} />}
    </div>
  );
}
