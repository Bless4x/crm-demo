import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OPEN_STAGES, OWNERS, PRODUCTS, PRODUCT_COLORS, STAGE_BY_ID } from '../data.js';
import { daysFromToday, fmtAxisM, fmtKES, fmtKESCompact, fmtShortDate, relativeDay, sum, todayISO } from '../utils.js';
import { Avatar, Icon, StageBadge } from '../ui.jsx';

const C_VALUE = '#2f5d9e';
const C_WEIGHTED = '#b8892a';

function KpiCard({ label, value, sub, accent }) {
  return (
    <div className={`card kpi ${accent ? 'kpi-accent' : ''}`}>
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      {sub && <p className="kpi-sub">{sub}</p>}
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <p className="chart-tip-title">{payload[0]?.payload?.fullLabel || label}</p>
      {payload.map((p) =>
        p.value == null ? null : (
          <p key={p.dataKey} className="chart-tip-row">
            <span className="swatch" style={{ background: p.color }} aria-hidden="true" />
            <span>{p.name}</span>
            <strong>{fmtKESCompact(p.value)}</strong>
          </p>
        )
      )}
      {payload[0]?.payload?.count != null && <p className="chart-tip-foot">{payload[0].payload.count} deals</p>}
    </div>
  );
}

function ChartCard({ title, subtitle, table, children }) {
  const [showTable, setShowTable] = useState(false);
  return (
    <section className="card chart-card">
      <div className="card-head">
        <div>
          <h2 className="card-title">{title}</h2>
          {subtitle && <p className="muted small">{subtitle}</p>}
        </div>
        <button type="button" className="btn btn-small btn-outline" onClick={() => setShowTable((s) => !s)} aria-pressed={showTable}>
          {showTable ? 'Show chart' : 'Show table'}
        </button>
      </div>
      {showTable ? <div className="table-wrap">{table}</div> : <div className="chart-box">{children}</div>}
    </section>
  );
}

export default function Dashboard({ deals, tasks, clientById, monthly, onNavigate, onOpenClient }) {
  const today = todayISO();
  const monthStart = today.slice(0, 8) + '01';

  const stats = useMemo(() => {
    const open = deals.filter((d) => OPEN_STAGES.includes(d.stage));
    const pipeline = sum(open, (d) => d.value);
    const weighted = sum(open, (d) => d.value * STAGE_BY_ID[d.stage].prob);
    const wonAll = deals.filter((d) => d.stage === 'won');
    const lostAll = deals.filter((d) => d.stage === 'lost');
    const wonMonth = wonAll.filter((d) => d.closedOn && d.closedOn >= monthStart && d.closedOn <= today);
    const conv = wonAll.length + lostAll.length ? wonAll.length / (wonAll.length + lostAll.length) : 0;
    return { open, pipeline, weighted, wonAll, lostAll, wonMonth, wonMonthValue: sum(wonMonth, (d) => d.value), conv };
  }, [deals, monthStart, today]);

  const stageData = OPEN_STAGES.map((id) => {
    const ds = deals.filter((d) => d.stage === id);
    const value = sum(ds, (d) => d.value);
    const s = STAGE_BY_ID[id];
    return { name: s.name, fullLabel: `${s.name} (${Math.round(s.prob * 100)}%)`, value, weighted: value * s.prob, count: ds.length };
  });

  const monthlyData = monthly.map((m) => ({
    ...m,
    name: m.current ? `${m.label} (MTD)` : m.label,
    actual: m.current ? stats.wonMonthValue : m.actual,
  }));

  const closingSoon = stats.open
    .filter((d) => daysFromToday(d.closeDate) <= 30)
    .sort((a, b) => a.closeDate.localeCompare(b.closeDate))
    .slice(0, 6);

  const rmRows = OWNERS.map((o) => {
    const mine = stats.open.filter((d) => d.owner === o.id);
    return {
      ...o,
      pipeline: sum(mine, (d) => d.value),
      weighted: sum(mine, (d) => d.value * STAGE_BY_ID[d.stage].prob),
      won: sum(stats.wonAll.filter((d) => d.owner === o.id), (d) => d.value),
      count: mine.length,
    };
  }).sort((a, b) => b.weighted - a.weighted);
  const maxRm = Math.max(...rmRows.map((r) => r.pipeline), 1);

  const productMix = PRODUCTS.map((p) => ({ name: p, value: sum(stats.open.filter((d) => d.product === p), (d) => d.value) }));
  const maxProduct = Math.max(...productMix.map((p) => p.value), 1);

  const dueToday = tasks.filter((t) => !t.done && t.due === today).length;
  const overdue = tasks.filter((t) => !t.done && t.due < today).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Good day, team</h1>
          <p className="muted">
            Pipeline health for {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('followups')}>
            <Icon name="followups" size={16} /> {dueToday} due today
            {overdue > 0 && <span className="pill pill-danger">{overdue} overdue</span>}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('pipeline')}>
            Open pipeline <Icon name="arrow" size={16} />
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Open pipeline value" value={fmtKESCompact(stats.pipeline)} sub={`${stats.open.length} open deals`} accent />
        <KpiCard
          label="Weighted forecast"
          value={fmtKESCompact(stats.weighted)}
          sub={`${stats.pipeline ? Math.round((stats.weighted / stats.pipeline) * 100) : 0}% of pipeline (value × stage probability)`}
        />
        <KpiCard
          label="Deals won this month"
          value={stats.wonMonth.length}
          sub={`${fmtKESCompact(stats.wonMonthValue)} closed month to date`}
        />
        <KpiCard
          label="Conversion rate"
          value={`${Math.round(stats.conv * 100)}%`}
          sub={`${stats.wonAll.length} won · ${stats.lostAll.length} lost (closed deals)`}
        />
      </div>

      <div className="grid-2">
        <ChartCard
          title="Pipeline by stage"
          subtitle="Total value and probability-weighted value of open deals"
          table={
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Stage</th>
                  <th scope="col">Deals</th>
                  <th scope="col" className="num">Value</th>
                  <th scope="col" className="num">Weighted</th>
                </tr>
              </thead>
              <tbody>
                {stageData.map((s) => (
                  <tr key={s.name}>
                    <td>{s.fullLabel}</td>
                    <td>{s.count}</td>
                    <td className="num">{fmtKES(s.value)}</td>
                    <td className="num">{fmtKES(s.weighted)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stageData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2} barCategoryGap="24%">
              <CartesianGrid vertical={false} stroke="#e8ebf2" />
              <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#d5d9e3' }} tick={{ fill: '#4a5368', fontSize: 12 }} />
              <YAxis tickFormatter={fmtAxisM} tickLine={false} axisLine={false} tick={{ fill: '#4a5368', fontSize: 12 }} width={48} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(15,27,61,0.05)' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#4a5368' }} />
              <Bar dataKey="value" name="Value" fill={C_VALUE} radius={[4, 4, 0, 0]} maxBarSize={34} isAnimationActive={false} />
              <Bar dataKey="weighted" name="Weighted" fill={C_WEIGHTED} radius={[4, 4, 0, 0]} maxBarSize={34} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Forecast vs actual"
          subtitle="Closed-won revenue, last 6 months. This month updates as deals are won."
          table={
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col" className="num">Forecast</th>
                  <th scope="col" className="num">Actual</th>
                  <th scope="col" className="num">Variance</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.map((m) => (
                  <tr key={m.key}>
                    <td>{m.name}</td>
                    <td className="num">{fmtKES(m.forecast)}</td>
                    <td className="num">{fmtKES(m.actual)}</td>
                    <td className={`num ${m.actual >= m.forecast ? 'text-good' : 'text-bad'}`}>
                      {m.actual >= m.forecast ? '+' : ''}
                      {Math.round(((m.actual - m.forecast) / m.forecast) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData} margin={{ top: 8, right: 28, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#e8ebf2" />
              <XAxis dataKey="name" padding={{ left: 16, right: 30 }} tickLine={false} axisLine={{ stroke: '#d5d9e3' }} tick={{ fill: '#4a5368', fontSize: 12 }} />
              <YAxis tickFormatter={fmtAxisM} tickLine={false} axisLine={false} tick={{ fill: '#4a5368', fontSize: 12 }} width={48} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#b9c0cf', strokeWidth: 1 }} />
              <Legend iconType="plainline" wrapperStyle={{ fontSize: 12, color: '#4a5368' }} />
              <Line type="monotone" dataKey="forecast" name="Forecast" stroke={C_WEIGHTED} strokeWidth={2} strokeDasharray="6 4" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5 }} isAnimationActive={false} />
              <Line type="monotone" dataKey="actual" name="Actual" stroke={C_VALUE} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Closing in the next 30 days</h2>
              <p className="muted small">Open deals by expected close date</p>
            </div>
            <button type="button" className="btn btn-small btn-outline" onClick={() => onNavigate('pipeline')}>
              View all
            </button>
          </div>
          {closingSoon.length === 0 ? (
            <p className="muted">No open deals are due to close in the next 30 days.</p>
          ) : (
            <ul className="list">
              {closingSoon.map((d) => {
                const late = d.closeDate < today;
                return (
                  <li key={d.id} className="list-row">
                    <div className="list-main">
                      <button type="button" className="link-btn" onClick={() => onOpenClient(d.clientId)}>
                        {clientById[d.clientId]?.name}
                      </button>
                      <span className="muted small">
                        {d.product} · <StageBadge stage={d.stage} />
                      </span>
                    </div>
                    <div className="list-side">
                      <strong>{fmtKESCompact(d.value)}</strong>
                      <span className={`small ${late ? 'text-bad' : 'muted'}`}>
                        {fmtShortDate(d.closeDate)} · {late ? relativeDay(d.closeDate).replace('overdue', 'late') : relativeDay(d.closeDate)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Relationship managers</h2>
              <p className="muted small">Open pipeline, ranked by weighted forecast</p>
            </div>
          </div>
          <ul className="list">
            {rmRows.map((r) => (
              <li key={r.id} className="rm-row">
                <Avatar ownerId={r.id} size="md" />
                <div className="rm-body">
                  <div className="rm-top">
                    <strong>{r.name}</strong>
                    <span className="small muted">
                      {r.count} open · won {fmtKESCompact(r.won)}
                    </span>
                  </div>
                  <div className="meter" aria-hidden="true">
                    <span className="meter-fill" style={{ width: `${(r.pipeline / maxRm) * 100}%` }} />
                    <span className="meter-fill meter-weighted" style={{ width: `${(r.weighted / maxRm) * 100}%` }} />
                  </div>
                  <div className="rm-bottom small">
                    <span>Pipeline {fmtKESCompact(r.pipeline)}</span>
                    <span>Weighted {fmtKESCompact(r.weighted)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Open pipeline by product</h2>
            <p className="muted small">Where the opportunity sits across the four service lines</p>
          </div>
        </div>
        <div className="product-grid">
          {productMix.map((p) => (
            <div key={p.name} className="product-tile">
              <span className="product-dot" style={{ background: PRODUCT_COLORS[p.name] }} aria-hidden="true" />
              <p className="small muted">{p.name}</p>
              <p className="product-value">{fmtKESCompact(p.value)}</p>
              <div className="meter thin" aria-hidden="true">
                <span className="meter-fill" style={{ width: `${(p.value / maxProduct) * 100}%`, background: PRODUCT_COLORS[p.name] }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
