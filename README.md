# Savanna Wealth Partners CRM (demo)

A custom CRM for a fictional Nairobi wealth-advisory firm, **Savanna Wealth Partners**. It shows how a relationship-management team can track its pipeline, forecast revenue, keep a full client history and stay on top of follow-ups, all in one place.

> **Demo with sample data.** Every client, deal, phone number and figure is made up and generated in code with a seeded random generator, so the data is identical on every load. There is no backend and no login.

## Features

- **Dashboard**
  - KPI cards: open pipeline value (KES), weighted forecast (deal value × stage probability), deals won this month, and conversion rate (won ÷ closed).
  - Pipeline-by-stage bar chart (total vs. weighted value).
  - Forecast vs. actual line chart for the last 6 months; the current month updates live as deals are won.
  - Every chart has a "Show table" toggle for an accessible tabular view.
  - Deals closing in the next 30 days, a relationship-manager leaderboard and open pipeline by product.
- **Pipeline (Kanban)**
  - Stages: Lead (10%), Qualified (25%), Proposal (50%), Negotiation (75%), Won (100%), Lost (0%).
  - Drag and drop cards between stages (HTML5 drag and drop), or use the "Move to" select on each card (works on phones and with a keyboard).
  - Column totals, weighted totals and the summary bar update live.
  - Filter by relationship manager, product or search; hide or show closed deals.
  - Add a new deal through a validated form.
- **Clients**
  - Searchable, filterable (segment, relationship manager, status) and sortable table of 30 clients.
  - Export the filtered list to CSV.
  - Detail drawer with contact details, AUM, deals, next follow-up, and an activity timeline (calls, meetings, emails and pipeline updates) that can be filtered.
  - Log a new call, meeting or email, and schedule follow-ups straight from the drawer.
- **Follow-ups**
  - Tasks grouped into Overdue, Due today, Upcoming and Completed.
  - Tick tasks off (and undo), add new follow-ups, filter by relationship manager or type, and clear completed tasks.
- Changes are saved in your browser (localStorage). "Reset demo" restores the original sample data.
- Responsive down to 360px wide, with a collapsible navigation menu and horizontally scrolling tables and board.

## Tech stack

Vite 5, React 18 (JavaScript), Recharts and plain CSS.

## Run it locally

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build in dist/
npm run preview  # preview the production build
```

## Credits

Built by [Blessed Masai](https://blessedmasai.inkristdesigns.tech).
