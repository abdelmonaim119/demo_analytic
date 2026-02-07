# Project Decisions

- **Stack**: Next.js + Tailwind CSS.
  - *Why*: Standard, efficient, meets user requirements for a "shippable app".
- **State Management**: React `useState` / `useMemo`.
  - *Why*: App is read-only and scope is small; no need for Redux/Context complexity.
- **Data Fetching**: Client-side fetch on load (or Server Component with revalidation).
  - *Decision*: Client-side fetch for v1 to ensure live data on refresh and simplicity with the "dashboard" nature.
- **Charts**: `recharts`.
  - *Why*: Reliable, easy to use with React/Tailwind.
- **Components**: Radix UI (via `shadcn/ui` logic if needed for complex interactives like DatePicker) or plain Tailwind components to keep dependencies low as per rules.
  - *Constraint*: "Must avoid external npm packages unless required". Will try to build simple components first, but a DatePicker might require a library (`date-fns` + simple UI) or a lightweight dependency.
