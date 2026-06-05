# ExampleHR — Time Off

Production-grade frontend for **ExampleHR**, an HR product that lets employees
request time off and managers approve it. ExampleHR is a **cache and a UI**.
The authoritative system of record — balances, requests, approvals — lives
in **HCM**, an external system that can mutate state independently of the
user. The interesting work in this codebase is the reconciliation
machinery that keeps the two consistent.

## Stack

| Concern              | Choice                                |
| -------------------- | ------------------------------------- |
| Framework            | **Next.js 16** (App Router, JS)       |
| UI                   | **React 19**, Tailwind v4             |
| Data layer           | **TanStack Query v5**                 |
| Client state         | **Zustand v5** (optimistic entries)   |
| Mock HCM             | **Next.js Route Handlers**            |
| Stories              | **Storybook 10** (`nextjs-vite`)      |
| Tests                | **Vitest 4** + **React Testing Lib**  |

> The full architecture, trade-offs, and reconciliation strategy live in
> [**TRD.md**](./TRD.md). This README is just the operating manual.

---

## Setup

```bash
npm install
```

> Node ≥ 20.9 is required by Next.js 16.

### Run the app

```bash
npm run dev
```

Open <http://localhost:3000>. From the landing page you can jump into the
**Employee** or **Manager** dashboard.

### Run Storybook

```bash
npm run storybook
```

Storybook ships with stories for every required UI state (see
[TRD §10](./TRD.md#10-storybook-coverage-matrix)).

### Run tests

```bash
npm test          # one-shot
npm run test:watch
```

49 tests across 11 files — component tests, mock-HCM integration tests,
optimistic / reconciliation / silent-failure / conflict flow tests, and
anniversary-bonus flow tests.

### Build

```bash
npm run build           # Next.js production build
npm run build-storybook # static Storybook
```

---

## Layout

```
app/
├── api/hcm/
│   ├── balances/          GET   full corpus (hydration + 30s reconcile)
│   ├── balance/           GET   single authoritative read
│   ├── request/           POST  submit (may reject / silently fail / slow)
│   ├── approve/           POST  manager approval (conflict-checked)
│   ├── deny/              POST  manager deny + refund
│   ├── anniversary-bonus/ POST  simulate external HCM mutation
│   ├── requests/          GET   manager queue
│   └── reset/             POST  test / dev helper
├── employee/page.jsx      → src/dashboards/EmployeeDashboard
├── manager/page.jsx       → src/dashboards/ManagerDashboard
├── page.jsx               landing page
└── layout.jsx             root layout with <AppProviders>
src/
├── api/hcm-client.js      thin fetch wrapper (single boundary to HCM)
├── data/                  TanStack Query hooks (one file per concern)
├── state/                 Zustand store (optimistic entries only)
├── components/            small composable UI building blocks + stories
├── dashboards/            screen-level orchestrators
├── providers/             QueryClient provider
├── server/hcm-store.js    in-memory mock HCM (server-only)
└── lib/                   constants + formatters
tests/
├── setup.js
├── helpers/               testing utilities
├── unit/                  pure component tests
└── integration/           hook + route-handler + dashboard tests
```

---

## Architecture in one diagram

```
┌────────────────────────── Browser (ExampleHR) ──────────────────────────┐
│                                                                         │
│   ┌─────────────────┐    optimistic    ┌─────────────────────────┐      │
│   │  Components     │ ───────────────► │ Zustand                 │      │
│   │  (BalanceCard,  │ ◄─────────────── │ usePendingRequestsStore │      │
│   │   Form, …)      │   status banner   └─────────────────────────┘     │
│   │                 │                                                   │
│   │                 │   useBalances / useSubmitRequest / useApprove     │
│   │                 │ ────────────────────────────┐                     │
│   └─────────────────┘                             ▼                     │
│                                ┌────────────────────────────────────┐   │
│                                │ TanStack Query cache               │   │
│                                │  ['hcm','balances']                │   │
│                                │  ['hcm','balance',emp,loc]         │   │
│                                │  ['hcm','requests',{status}]       │   │
│                                └────────────────────────────────────┘   │
│                                              │                          │
│                                              ▼ fetch                    │
│                                ┌────────────────────────────────────┐   │
│                                │ src/api/hcm-client.js              │   │
│                                │  (only place that knows HCM URLs)  │   │
│                                └────────────────────────────────────┘   │
└─────────────────────────────────│───────────────────────────────────────┘
                                  │
                                  ▼
┌──────────────────── Mock HCM (Next.js Route Handlers) ──────────────────┐
│  app/api/hcm/*  →  src/server/hcm-store.js (in-memory, authoritative)   │
│  scenarios: ok / slow / reject / silent / fast                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Demonstrating each behaviour

| Behaviour                  | How to trigger it                                                |
| -------------------------- | ---------------------------------------------------------------- |
| Optimistic pending         | Submit any request — balance card pulses + striked-through old value |
| Optimistic → confirmed     | Wait ~250ms; banner flips to "confirmed".                        |
| Silent failure             | Append `?scenario=silent` to a fetch via DevTools, or randomly happens (~7%). |
| HCM rejected               | Use the form with > available days, or `?scenario=reject`.       |
| Slow response              | Random 15% chance, or `?scenario=slow` (1.8s).                   |
| Stale balance              | Leave the tab idle for > 60s.                                    |
| External update (anniv.)   | Click **Trigger anniversary bonus** on the Employee dashboard.   |
| Manager conflict           | Trigger anniversary bonus while a manager has a request open and click Approve. |

---

## Assumptions

- Single-tenant, single-user-at-a-time. No auth / RBAC / multi-employee role switching beyond the demo picker.
- HCM is reachable through the same origin; the client never directly fetches a cross-origin URL.
- Tailwind v4 is fine for production; the dark-mode palette is included.
- Tests run in **jsdom**. We do not exercise the real Next.js runtime in unit tests — route handlers are imported as plain functions and invoked with a `Request`.
- The 30 s background-refresh cadence is configurable per query (`useBalances({ refetchInterval })`) — set to 0 / false in stories to keep snapshots deterministic.

---

## Design decisions (short version — full reasoning in TRD)

- **HCM is authoritative**. The client never trusts an unsolicited 200 from HCM — every write is followed by a single-balance authoritative read.
- **Cache-first reads, write-then-reconcile mutations**. Optimistic UI lives in Zustand (because it spans queries and isn't owned by HCM). Authoritative balances live in TanStack Query.
- **Background refresh never blows away in-flight optimistic state**. Balance display is computed via `useMemo` over both sources.
- **Approval reads the live balance immediately before the write**, and forwards it as `expectedBalance` so HCM can reject with `BALANCE_CONFLICT` if the snapshot is stale.
- **Storybook is treated as living documentation** of every state machine the UI can be in (loading, empty, fresh, stale, all six optimistic outcomes, conflict, silent failure, slow HCM, manager approval pending/success/conflict, error, network).
