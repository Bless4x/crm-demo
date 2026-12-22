import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildSeed, FIRM, STAGE_BY_ID } from './data.js';
import { addDays, daysFromToday, parseISO, toISO, todayISO, uid } from './utils.js';
import { Icon } from './ui.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Pipeline from './pages/Pipeline.jsx';
import Clients from './pages/Clients.jsx';
import FollowUps from './pages/FollowUps.jsx';
import ClientDrawer from './pages/ClientDrawer.jsx';

const STORAGE_KEY = 'swp-crm-demo-v1';
const PORTFOLIO = 'https://blessedmasai.inkristdesigns.tech';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'pipeline', label: 'Pipeline', icon: 'pipeline' },
  { id: 'clients', label: 'Clients', icon: 'clients' },
  { id: 'followups', label: 'Follow-ups', icon: 'followups' },
];

function readHash() {
  const h = window.location.hash.replace(/^#\/?/, '');
  return TABS.some((t) => t.id === h) ? h : 'dashboard';
}

// Sample dates are relative to today. Saved changes are shifted by the number of
// days since they were saved, so overdue/today/upcoming stay meaningful on a return visit.
function shiftDates(saved) {
  const offset = saved.savedOn ? -daysFromToday(saved.savedOn) : 0;
  if (!offset) return saved;
  const shift = (iso) => (iso ? toISO(addDays(parseISO(iso), offset)) : iso);
  return {
    deals: saved.deals.map((d) => ({
      ...d,
      closeDate: shift(d.closeDate),
      closedOn: shift(d.closedOn),
      createdOn: shift(d.createdOn),
      expectedClose: shift(d.expectedClose),
    })),
    tasks: saved.tasks.map((t) => ({ ...t, due: shift(t.due), doneOn: shift(t.doneOn) })),
    activities: saved.activities.map((a) => ({ ...a, date: shift(a.date) })),
  };
}

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.deals) && Array.isArray(parsed?.tasks) && Array.isArray(parsed?.activities)) {
      return shiftDates(parsed);
    }
  } catch {
    /* ignore corrupt storage */
  }
  return null;
}

export default function App() {
  const seed = useMemo(() => buildSeed(), []);
  const { clients, monthly } = seed;

  const [data, setData] = useState(
    () => loadSaved() || { deals: seed.deals, tasks: seed.tasks, activities: seed.activities }
  );
  const [tab, setTab] = useState(readHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openClientId, setOpenClientId] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, savedOn: todayISO() }));
    } catch {
      /* storage may be unavailable (private mode) */
    }
  }, [data]);

  useEffect(() => {
    const onHash = () => setTab(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const t = TABS.find((x) => x.id === tab);
    document.title = `${t.label} · ${FIRM} CRM | Demo by Blessed Masai`;
  }, [tab]);

  const navigate = useCallback((id) => {
    window.location.hash = `/${id}`;
    setTab(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const toast = useCallback((message) => {
    const id = uid('toast');
    setToasts((ts) => [...ts, { id, message }]);
    setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 3200);
  }, []);

  const clientById = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c])), [clients]);

  const dataRef = useRef(data);
  dataRef.current = data;

  const moveDeal = useCallback(
    (dealId, stage) => {
      const deal = dataRef.current.deals.find((x) => x.id === dealId);
      if (!deal || deal.stage === stage) return;
      const closed = stage === 'won' || stage === 'lost';
      const today = todayISO();
      const activity = {
        id: uid('a'),
        clientId: deal.clientId,
        type: 'update',
        date: today,
        note: `${deal.product} deal moved from ${STAGE_BY_ID[deal.stage].name} to ${STAGE_BY_ID[stage].name}.`,
        by: deal.owner,
      };
      setData((d) => ({
        ...d,
        deals: d.deals.map((x) =>
          x.id === dealId
            ? {
                ...x,
                stage,
                closedOn: closed ? today : null,
                // Remember the expected close date when a deal is closed, and restore it if reopened.
                expectedClose: closed ? x.expectedClose ?? (x.closedOn ? null : x.closeDate) : null,
                closeDate: closed
                  ? today
                  : x.closedOn
                    ? x.expectedClose && x.expectedClose >= today
                      ? x.expectedClose
                      : toISO(addDays(parseISO(today), 30))
                    : x.closeDate,
              }
            : x
        ),
        activities: [activity, ...d.activities],
      }));
      toast(`${clientById[deal.clientId]?.name}: moved to ${STAGE_BY_ID[stage].name}`);
    },
    [toast, clientById]
  );

  const addDeal = useCallback(
    (deal) => {
      const newDeal = { ...deal, id: uid('d'), createdOn: todayISO(), closedOn: null };
      if (deal.stage === 'won' || deal.stage === 'lost') newDeal.closedOn = todayISO();
      setData((d) => ({ ...d, deals: [newDeal, ...d.deals] }));
      toast(`New deal added for ${clientById[deal.clientId]?.name}`);
    },
    [toast, clientById]
  );

  const toggleTask = useCallback((taskId) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done, doneOn: t.done ? null : todayISO() } : t)),
    }));
  }, []);

  const addTask = useCallback(
    (task) => {
      setData((d) => ({ ...d, tasks: [...d.tasks, { ...task, id: uid('t'), done: false, doneOn: null }] }));
      toast('Follow-up scheduled');
    },
    [toast]
  );

  const deleteCompleted = useCallback(() => {
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => !t.done) }));
    toast('Completed follow-ups cleared');
  }, [toast]);

  const addActivity = useCallback(
    (activity) => {
      setData((d) => ({ ...d, activities: [{ ...activity, id: uid('a') }, ...d.activities] }));
      toast('Activity logged');
    },
    [toast]
  );

  const resetDemo = () => {
    if (!window.confirm('Reset the demo? Your changes will be replaced with the original sample data.')) return;
    setData({ deals: seed.deals, tasks: seed.tasks, activities: seed.activities });
    setOpenClientId(null);
    toast('Demo data reset');
  };

  const overdueCount = data.tasks.filter((t) => !t.done && t.due <= todayISO()).length;

  const shared = {
    clients,
    clientById,
    deals: data.deals,
    tasks: data.tasks,
    activities: data.activities,
    onOpenClient: setOpenClientId,
    onNavigate: navigate,
  };

  return (
    <div className="app">
      <div className="demo-strip">
        Demo with sample data · Built by{' '}
        <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer">
          Blessed Masai
        </a>
      </div>

      <header className="topbar">
        <div className="topbar-inner">
          <a href="#/dashboard" className="brand" onClick={(e) => { e.preventDefault(); navigate('dashboard'); }}>
            <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#c9a54a" />
              <path d="M14 44 L26 28 L34 37 L42 24 L50 44 Z" fill="#0f1b3d" />
              <circle cx="44" cy="17" r="5" fill="#0f1b3d" />
            </svg>
            <span className="brand-text">
              <strong>Savanna Wealth</strong>
              <small>Partners · CRM</small>
            </span>
          </a>

          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>

          <nav id="main-nav" className={`nav ${menuOpen ? 'open' : ''}`} aria-label="Main">
            {TABS.map((t) => (
              <a
                key={t.id}
                href={`#/${t.id}`}
                className={`nav-link ${tab === t.id ? 'active' : ''}`}
                aria-current={tab === t.id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(t.id);
                }}
              >
                <Icon name={t.icon} />
                {t.label}
                {t.id === 'followups' && overdueCount > 0 && (
                  <span className="nav-count" aria-label={`${overdueCount} due or overdue`}>
                    {overdueCount}
                  </span>
                )}
              </a>
            ))}
            <button type="button" className="btn btn-ghost-light reset-btn" onClick={resetDemo}>
              <Icon name="reset" size={16} /> Reset demo
            </button>
          </nav>
        </div>
      </header>

      <main className="main" id="main">
        {tab === 'dashboard' && <Dashboard {...shared} monthly={monthly} />}
        {tab === 'pipeline' && <Pipeline {...shared} onMoveDeal={moveDeal} onAddDeal={addDeal} />}
        {tab === 'clients' && <Clients {...shared} />}
        {tab === 'followups' && (
          <FollowUps {...shared} onToggleTask={toggleTask} onAddTask={addTask} onClearCompleted={deleteCompleted} />
        )}
      </main>

      <footer className="footer">
        <p>
          {FIRM} is a fictional firm. Demo with sample data · Built by{' '}
          <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer">
            Blessed Masai
          </a>
        </p>
        <p className="muted small">Changes are saved in your browser only. Use “Reset demo” to start over.</p>
      </footer>

      {openClientId && clientById[openClientId] && (
        <ClientDrawer
          key={openClientId}
          client={clientById[openClientId]}
          deals={data.deals.filter((d) => d.clientId === openClientId)}
          tasks={data.tasks.filter((t) => t.clientId === openClientId)}
          activities={data.activities.filter((a) => a.clientId === openClientId)}
          onClose={() => setOpenClientId(null)}
          onAddActivity={addActivity}
          onAddTask={addTask}
          onToggleTask={toggleTask}
        />
      )}

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
