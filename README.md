# Sales Funnel Dashboard

## What it is
A simple, read-only sales funnel dashboard that visualizes data from a public Google Sheets CSV. It answers the question: "How are leads moving through the sales funnel over time?"

## Who it’s for
Sales managers and teams needing a quick, deterministic view of their funnel performance without complex BI tools.

## Constraints
- **Source**: Public Google Sheet CSV.
- **Tech Stack**: Next.js + Tailwind CSS.
- **No**: Auth, Database, AI inference, Payments, Background jobs.
- **Strict Logic**: Only specific columns (`Date`, `Event`, `Sales Rep`, `Source`, `Total Value`) and Event types (`New Lead`, `Sales Call`, `Contract Won`, `Contract Lost`) are used.

## Definition of “done”
- [ ] Dashboard loads with real data visible on first load.
- [ ] CSV is fetched and parsed correctly.
- [ ] Date range filter works (Default: Last 30 days).
- [ ] Metrics match Event rules exactly.
- [ ] No empty UI states.
- [ ] Sales Rep Performance table is implemented and sortable.
