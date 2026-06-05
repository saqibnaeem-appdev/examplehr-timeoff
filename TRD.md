# Technical Requirements Document — ExampleHR Time Off

Author: Senior Frontend Architect
Status: Approved for implementation
Last update: 2026-06-03

---

## 1. Problem statement

ExampleHR is the frontend that employees and managers see for time-off
balances and requests. **HCM** — the external Human Capital Management
system — is the system of record. Balances live in HCM, decisions are
validated in HCM, and HCM can mutate state without the user (e.g. an
anniversary bonus issued automatically).

The product surface is small: two screens, a few mutations. The
engineering problem is **eventual consistency**. The frontend has to give
users *instant feedback* (optimistic), while never falsely promising a
state HCM hasn't confirmed, and while remaining correct in the face of:

- Slow HCM responses
- HCM rejecting a write
- HCM responding `200 OK` but never applying the change (silent failure)
- HCM mutating balances between read and write (conflict)
- The network failing entirely

The deliverable is a production-quality SPA-style web app with:
- Strong separation between **UI / data layer / API layer / mock HCM /
  reconciliation**.
- A Storybook covering every visual state the system can be in.
- A Vitest suite that proves the optimistic / rollback / silent-failure /
  conflict / approval flows behave correctly.

## 2. Constraints

| Constraint                | Source             | Implication                                   |
| ------------------------- | ------------------ | --------------------------------------------- |
| Next.js App Router        | Requirement        | Route Handlers used for mock HCM endpoints   |
| JavaScript (not TS)       | Requirement        | `jsconfig.json`, JSDoc where helpful          |
| TanStack Query            | Requirement        | All server data goes through it               |
| Zustand only "when needed"| Requirement        | Used only for optimistic entries              |
| Storybook                 | Requirement        | Storybook 10 + nextjs-vite (Next 16 support)  |
| Vitest + RTL              | Requirement        | jsdom environment, with helpers in `tests/`   |
| MSW or route handlers     | Requirement        | Route handlers + scripted fetch in tests      |
| Production quality        | Requirement        | No TODOs, no dead code, no fake/stub flows    |

## 3. Architecture overview

```
                ┌──────────────────────────────────────────────────────────┐
                │                       Browser                            │
                │                                                          │
                │  ┌──────────────────────────────────────────────────┐    │
                │  │              Dashboards (UI)                     │    │
                │  │  EmployeeDashboard.jsx     ManagerDashboard.jsx  │    │
                │  └────────────────────┬─────────────────────────────┘    │
                │                       │                                  │
                │   ┌───────────────────┼───────────────────┐              │
                │   ▼                   ▼                   ▼              │
                │  Components       Hooks (TanStack)   Zustand store       │
                │   <BalanceCard>    useBalances        usePending…Store   │
                │   <Form>           useSubmitRequest                      │
                │   <Banner>         useApproveRequest                     │
                │   …                useAuthoritativeBalance               │
                │                     useAnniversaryBonus                  │
                │                                                          │
                │            │                                             │
                │            ▼                                             │
                │     src/api/hcm-client.js   (the ONLY HCM caller)        │
                └────────────┬─────────────────────────────────────────────┘
                             │ fetch
                             ▼
                ┌──────────────────────────────────────────────────────────┐
                │   Next.js Route Handlers  (app/api/hcm/*)                │
                │      │                                                   │
                │      ▼                                                   │
                │   src/server/hcm-store.js  (in-memory authoritative)     │
                └──────────────────────────────────────────────────────────┘
```

### 3.1 Trust boundary

The HCM mock is a **server-side singleton**. The frontend only ever sees
HCM via `src/api/hcm-client.js`, which talks to the route handlers. The
in-memory store (`src/server/hcm-store.js`) lives behind that boundary
and is never imported by client code — Next.js will tree-shake server
modules but we also enforce this by convention (server modules live in
`src/server/`).

### 3.2 Module boundaries

| Layer            | Lives in                  | Allowed deps                    | Forbidden               |
| ---------------- | ------------------------- | ------------------------------- | ----------------------- |
| Mock HCM         | `src/server/`             | none                            | React, TanStack Query   |
| Route Handlers   | `app/api/hcm/*/route.js`  | `src/server/*`                  | components, hooks       |
| API client       | `src/api/hcm-client.js`   | `fetch`, runtime only           | Route Handlers (direct) |
| Data layer       | `src/data/*`              | `src/api`, `src/state`, `tanstack` | UI components        |
| Optimistic state | `src/state/*`             | `zustand`                       | TanStack Query          |
| Components       | `src/components/*`        | React, Tailwind, `src/lib`      | TanStack, Zustand       |
| Dashboards       | `src/dashboards/*`        | data + state + components       | route handlers, server  |

Dashboards are the **only** place where data hooks and UI components are
glued together. Components are intentionally "dumb" — they accept props
and emit events. This is what makes Storybook a useful regression net:
stories cover every visual state of every component without needing to
run the data layer.

## 4. Component tree

```
RootLayout (app/layout.jsx)
└── AppProviders (QueryClientProvider)
    ├── HomePage (app/page.jsx)
    │   └── DashboardLink × 2
    ├── EmployeeRoute (app/employee/page.jsx)
    │   └── EmployeeDashboard
    │       ├── BalanceList
    │       │   ├── LoadingState | EmptyState | ErrorState
    │       │   └── BalanceCard × N
    │       │       └── StaleBadge, OptimisticIndicator
    │       ├── PendingRequestCard × N
    │       ├── TimeOffRequestForm
    │       └── RequestStatusBanner × N
    │           └── ConflictBanner (presentational)
    └── ManagerRoute (app/manager/page.jsx)
        └── ManagerDashboard
            ├── ManagerRequestTable
            └── ManagerApprovalPanel
                ├── LoadingState
                └── ConflictBanner
```

## 5. State management decisions

We use **three** distinct state stores, and the choice between them is
deliberate.

| Source of truth          | Stored in           | Why                                          |
| ------------------------ | ------------------- | -------------------------------------------- |
| HCM-owned data (balances, requests) | TanStack Query cache  | Server cache, refetching, optimistic patches |
| In-flight optimistic submissions    | Zustand              | Not server-owned, multi-cache, has its own lifecycle (pending → confirmed/rejected/silent/conflict/network/rolled_back) |
| Local UI (selected request, form fields) | `useState`     | Trivial, ephemeral, scoped                   |

### 5.1 Why Zustand for optimistic entries

The simplest implementation would put optimistic entries inside the
TanStack Query mutation cache. We rejected that because:

1. Optimistic entries are **cross-cutting** — they affect both the
   `balances` query (deducting from balance) and the `requests` query
   (showing as pending), plus a banner stream. TanStack mutations are
   scoped to a single mutation function.
2. Their lifecycle outlives the mutation — after the HCM response we
   still want to show the entry until the user acknowledges
   (`Dismiss`).
3. Zustand gives us a tiny store with `useSyncExternalStore`
   semantics, no provider boilerplate, and easy selectors.

`useState` would not work because the entries need to be readable from
both the form area (where they were created) and the balance list
(where they are visualised). They're not local to any single component.

## 6. TanStack Query strategy

Query keys are centralised in `src/data/queryKeys.js`:

```
['hcm', 'balances']                       — full corpus, 30s refetch
['hcm', 'balance', employeeId, locationId] — authoritative single read
['hcm', 'requests', { status }]            — manager queue
```

### 6.1 `useBalances`

- `refetchInterval: 30_000` — background reconciliation
- `refetchIntervalInBackground: false` — don't spam the API in hidden tabs
- `refetchOnWindowFocus: true`, `refetchOnReconnect: true` — catch up
  after tab-switch / network flap
- `staleTime: 0` — freshness is a UI concern, not a cache concern; we
  surface freshness in a `<StaleBadge>` instead of relying on TanStack's
  internal stale flag

### 6.2 `useSubmitRequest` (optimistic + reconciliation)

The mutation's lifecycle:

```
onMutate
  ├── cancelQueries(['hcm','balances'])
  ├── snapshot previous balances cache
  ├── push entry { status: PENDING } into Zustand
  └── optimistically debit the balance cache
  
mutationFn
  └── POST /api/hcm/request

onError
  ├── restore previous balances cache (rollback)
  └── update Zustand entry → REJECTED | ROLLED_BACK | NETWORK_ERROR

onSuccess
  ├── GET /api/hcm/balance (authoritative re-read)
  ├── compare authoritative vs optimistic expected
  │     │
  │     ├── equal → CONFIRMED
  │     ├── higher than expected → SILENT_FAILURE (HCM never applied)
  │     └── otherwise → CONFLICT
  ├── overwrite balances cache with the authoritative value
  └── invalidate requests query
```

### 6.3 `useApproveRequest` (pessimistic + conflict-checked)

Approval is the only place in the app where we deliberately do **not**
trust the cache. The mutation function:

1. Reads the authoritative single balance.
2. Sends `POST /approve` with `expectedBalance = liveValue`.
3. If HCM returns `BALANCE_CONFLICT`, the dashboard re-reads and surfaces
   a banner.

## 7. Optimistic vs pessimistic

| Operation     | Strategy     | Why                                                  |
| ------------- | ------------ | ---------------------------------------------------- |
| Submit request| Optimistic   | High user-perceived latency cost. Risk is bounded — worst case is a rollback banner; HCM data is reconciled within ~250 ms of the response. |
| Approve       | **Pessimistic** | Authoritative decision; the cost of a wrong "approved" claim is much higher than the cost of a 500ms wait. Always re-reads first. |
| Deny          | Pessimistic  | Cheap and reversible, but no good reason to optimistically reduce/refund the cache before the round trip. |
| Anniversary bonus | Background | Triggered by a button but represents an HCM-side mutation. Invalidate balances and let the next read pick it up. |

## 8. Reconciliation strategy

The system has three reconciliation surfaces:

1. **Post-write reconciliation** — every successful mutation triggers an
   authoritative single-balance read. The result is compared to the
   value the optimistic update *expected*. Three possible outcomes:
   `confirmed`, `silent_failure`, `conflict`.

2. **Background reconciliation** — `useBalances` polls `/balances` every
   30 s. The merge step in `EmployeeDashboard` always combines the
   authoritative balance (cache) with the in-flight optimistic deltas
   (Zustand). The poll never wipes pending UI — pending entries live in
   a separate store.

3. **Imperative reconciliation** — on Manager dashboard selection, we
   re-read the live balance immediately, *and again* inside the approve
   mutation function. Two reads close the read-decide-write race
   window as much as possible without server-side locking.

### 8.1 Silent failure detection

HCM is modelled with a `~7%` chance of responding `200 OK` while
internally dropping the change. The frontend detects this purely by
comparing what HCM reports *after* the write with what we expected:

```
expected  = baseline - days     (i.e. what HCM would have if it applied)
actual    = GET /balance        (authoritative)
delta     = actual - expected

delta == 0  → CONFIRMED
delta > 0   → SILENT_FAILURE
delta < 0   → CONFLICT (something else mutated downward)
```

This is the *only* place that needs to call the single-balance endpoint
for an Employee write; everywhere else, `/balances` is enough.

### 8.2 Conflict resolution

When HCM reports `BALANCE_CONFLICT` on approval, the Manager dashboard:

1. Surfaces the conflict banner with HCM's reported current balance.
2. Re-reads authoritative balance so the panel shows truth.
3. Leaves the request selected — the manager decides whether to retry
   with the new value.

We **do not** auto-retry. The whole point of the conflict response is
that *something the manager cares about* changed — retrying silently
would defeat the purpose.

## 9. Cache invalidation strategy

| Trigger                 | Invalidates                              |
| ----------------------- | ---------------------------------------- |
| Submit request success  | `requests` (added one)                   |
| Submit request silent failure | `balances` (already overwritten manually) |
| Approve / deny          | `requests`, `balances`                   |
| Anniversary bonus       | `balances`                               |
| Background tick         | nothing (the refetch IS the invalidation) |

We use `qc.setQueryData` (write through) wherever we have an
authoritative value, and `qc.invalidateQueries` only when we know the
remote changed but don't have the new value handy.

## 10. Storybook coverage matrix

Every required state has at least one story.

| #   | State                       | Story location                                              |
| --- | --------------------------- | ----------------------------------------------------------- |
| 1   | Loading                     | `BalanceList/Loading`, `LoadingState/Default`                |
| 2   | Empty                       | `BalanceList/Empty`, `ManagerRequestTable/Empty`, `EmptyState/Default`, `ManagerApprovalPanel/Empty (no selection)` |
| 3   | Loaded                      | `BalanceList/Loaded`, `ManagerRequestTable/Loaded`           |
| 4   | Fresh balance               | `BalanceCard/FreshBalance`, `StaleBadge/Fresh`               |
| 5   | Stale balance               | `BalanceCard/StaleBalance`, `BalanceList/StaleAcrossList`    |
| 6   | Optimistic pending          | `BalanceCard/OptimisticPending`, `PendingRequestCard/OptimisticPending`, `RequestStatusBanner/OptimisticPending` |
| 7   | Optimistic confirmed        | `PendingRequestCard/OptimisticConfirmed`, `RequestStatusBanner/OptimisticConfirmed` |
| 8   | Optimistic rolled back      | `PendingRequestCard/RolledBack`, `RequestStatusBanner/RolledBack` |
| 9   | HCM rejected                | `PendingRequestCard/HcmRejected`, `RequestStatusBanner/HcmRejected`, `ConflictBanner/Rejected` |
| 10  | HCM silent failure          | `PendingRequestCard/SilentFailure`, `RequestStatusBanner/SilentFailure`, `ConflictBanner/Silent` |
| 11  | Conflict detected           | `RequestStatusBanner/Conflict`, `ConflictBanner/Conflict`    |
| 12  | Balance updated externally  | `ConflictBanner/ExternalUpdate`                              |
| 13  | Manager approval pending    | `ManagerApprovalPanel/ApprovalPending`, `LoadingState/ManagerApprovalPending` |
| 14  | Manager approval success    | `ManagerApprovalPanel/ApprovalSuccess`                       |
| 15  | Manager approval conflict   | `ManagerApprovalPanel/ApprovalConflict`                      |
| 16  | Error state                 | `ErrorState/Default`, `BalanceList/ErrorLoading`             |
| 17  | Network failure             | `ErrorState/NetworkFailure`, `RequestStatusBanner/NetworkError`, `PendingRequestCard/NetworkFailure` |
| 18  | Slow HCM response           | `LoadingState/SlowHcm`, `ManagerApprovalPanel/SlowHcm`       |

The interaction story `TimeOffRequestForm/FillAndSubmit` uses
`storybook/test` to drive the form and assert on submission.

## 11. Background refresh strategy

A `30s refetchInterval` on `['hcm','balances']` and `['hcm','requests']`
provides the heartbeat. We do **not** poll the single-balance endpoint
in the background — it's reserved for post-write reconciliation, where
its cost is justified.

Background polling is paused when the tab is hidden
(`refetchIntervalInBackground: false`). On tab focus and on network
reconnect, TanStack Query refetches automatically — this is the
escape hatch when a user has been idle for hours.

## 12. Conflict resolution policy

Conflicts surface to the user with **enough context to act**, never as a
silent retry. The principle: HCM's authority is paramount, but the
*user* is the one who decides what to do with that authority.

- **Optimistic conflict** (employee write): rollback the cache, mark the
  entry CONFLICT with HCM's current balance, leave the form intact so
  the user can resubmit with full knowledge.
- **Approval conflict** (manager write): roll back the optimistic
  approval (there isn't one — approval is pessimistic), refresh the
  authoritative balance, leave the request selected so the manager sees
  the change in context.

## 13. Silent failure handling

When HCM returns success but the balance never changed:

1. The optimistic balance cache is rolled back to HCM's authoritative
   value (the read we just did).
2. The Zustand entry transitions to `SILENT_FAILURE`.
3. The user sees a `<RequestStatusBanner tone="silent">` with explicit
   copy: *"Request could not be confirmed by HCM."*
4. The entry stays around until dismissed — we never silently disappear
   a request we said was submitted.

## 14. Anniversary bonus handling

The button on the Employee dashboard sends `POST /anniversary-bonus`.
HCM applies +N days (default 5) to a random (or specified) (employee,
location). The frontend then:

1. Invalidates the balances query so the next refetch picks up the
   change.
2. The next background tick (or the immediate invalidation refetch)
   surfaces the new value with a `Refreshing` badge.

We deliberately do **not** show a `Balance Updated Externally` banner
automatically — the requirement is that the *frontend reconciles
correctly*, not that it interrupts the user every time a 3rd party
mutates state. The `ConflictBanner/ExternalUpdate` story exists so that
the banner is available if product wants to add this later.

## 15. Security considerations

### 15.1 Trust boundaries

```
   Browser  ──────────►   Route Handlers   ──────────►   HCM Mock
  (UNTRUSTED)            (NEXTJS SERVER)            (AUTHORITATIVE)
```

- Anything coming **from the browser** is untrusted. Route handlers
  validate payloads (employee/location existence, day counts) before
  touching the store.
- Anything coming **from HCM** is trusted by definition — it is the
  authority.
- The frontend **never short-circuits** the authority: even when it
  knows the cached balance, every approval re-reads.

### 15.2 Defensive client behaviour

- All numeric inputs are sanitised before being sent to HCM (`Number()` +
  positivity check in `TimeOffRequestForm`).
- The HCM client wraps every `fetch` in a try/catch and converts errors
  into a structured `HcmError` with a `code`. The UI maps codes to
  banners; it never `JSON.parse(...) catch(e) { throw }` blindly.
- `usePendingRequestsStore` is keyed by a client-generated `clientId`,
  not by HCM's ID — so a malicious HCM ID swap can't trample state we
  already trust.
- We do **not** trust HCM's "200 ok" without a follow-up authoritative
  read — silent-failure is treated as a real, expected failure mode.

### 15.3 Stale data risks

| Risk                                | Mitigation                                  |
| ----------------------------------- | ------------------------------------------- |
| Approving on stale balance          | Authoritative re-read inside `mutationFn`   |
| Optimistic balance shown to other users | Per-request session — no cross-user UI cross-talk |
| Silent failure leaving phantom request | Post-write authoritative read + Zustand SILENT_FAILURE banner |
| Background tick wiping pending UI   | Optimistic state lives in a separate store; the merge selector reconciles |

### 15.4 Things deliberately out of scope

- Auth / RBAC. ExampleHR would normally check the manager is allowed to
  approve a specific employee's request. The brief is silent on this.
- CSRF. Same-origin POSTs without cookie auth; no relevant risk.
- Encryption / PII. Mock store, no real data, no production handling.
- Rate limiting. The mock HCM does not rate-limit and the client does
  not coordinate concurrency; in production we'd add throttling at the
  client side and `Retry-After` handling.

## 16. Alternatives considered

### 16.1 SWR instead of TanStack Query

SWR is lighter but the optimistic / `useMutation` ergonomics are
weaker. TanStack's `onMutate`/`onSuccess`/`onError` lifecycle maps
1:1 to the reconciliation phases we need. SWR would have forced us to
re-implement that with imperative cache writes.

### 16.2 Server actions instead of route handlers

Server actions would couple the optimistic UI to React's `useTransition`
+ form actions. We rejected this because the requirement mandates
TanStack Query, which is fundamentally orthogonal to server actions.
Route handlers also map cleanly onto a "real" HCM that would be a
separate service.

### 16.3 Zustand vs Jotai vs Redux for optimistic state

Jotai works but its atom-per-entry model is overkill for a tiny
dictionary. Redux is too heavy. Zustand strikes the right balance:
imperative store, selector hooks, no provider boilerplate.

### 16.4 React Context for optimistic entries

A context-based store re-renders every consumer whenever any entry
changes. Zustand's selector-based subscriptions let us scope re-renders
to the consumers that care about a specific employee.

### 16.5 Pessimistic submission

We could send the request and *wait* for HCM before showing anything.
This satisfies the "never falsely tell user it's approved" rule
trivially. We rejected it because the brief explicitly asks for
optimistic feedback with reconciliation — and that's the more
interesting engineering problem.

## 17. Trade-offs

| Decision                              | Win                                  | Cost                                                   |
| ------------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| Optimistic + reconcile                | Instant feedback                     | More state to manage; silent-failure detection needed  |
| Authoritative read after every write  | Catches silent failures              | One extra round-trip per mutation                      |
| Zustand for optimistic state          | Survives query invalidation          | Two state stores to learn                              |
| 30 s background refresh               | Catches external mutations           | API load (low for a single user; configurable)         |
| Pessimistic approval                  | Hard correctness guarantee           | A small visible delay                                  |
| Mock HCM with built-in failure modes  | Realistic dev / Storybook scenarios  | Tests need scenario hooks; ~30 lines of mock code      |

## 18. Testing strategy

Three concentric rings.

### 18.1 Component tests (`tests/unit/`)

Pure-render tests that drive a component with props and assert on the
DOM. No queries, no fetches. Examples:

- `BalanceCard` renders the right days / strike-through when optimistic
- `RequestStatusBanner` renders the right banner per status
- `TimeOffRequestForm` validates input and emits canonical values
- `ManagerApprovalPanel` disables Approve while pending

### 18.2 Integration tests (`tests/integration/`)

Drive the **real** hook against the **real** mock HCM, scripted via
`vi.stubGlobal("fetch", mockFetch)`. Examples:

- Optimistic flow: PENDING → CONFIRMED, SILENT_FAILURE, REJECTED,
  NETWORK_ERROR, CONFLICT — five separate assertions, one per outcome.
- Approval flow: confirms the authoritative re-read happens, asserts
  `expectedBalance` is forwarded, surfaces BALANCE_CONFLICT.
- Background-freshness hook: validates the FRESH / REFRESHING / STALE /
  PENDING_CONFIRMATION derivation.
- Anniversary bonus: confirms the mock applies the delta and that the
  full-balances read returns the new value.
- Employee dashboard: full render → submit form → optimistic strike-through → confirmation, all in one test.

### 18.3 Storybook interaction tests

A single interaction story (`TimeOffRequestForm/FillAndSubmit`) uses
`storybook/test` (`userEvent`, `expect`) to fill the form, click
Submit, and assert on the `onSubmit` callback. This is the seed for a
larger CI flow that can be expanded later with `test-runner`.

### 18.4 What we don't test

- The mock HCM's *randomness* — `Math.random` paths are exercised via
  scenarios (`?scenario=silent|reject|slow|fast`), not by retry loops.
- Visual regression — out of scope for the brief, but the Storybook
  stories are wired for it.

## 19. Future improvements

- **Server-side reconciliation worker** — instead of polling, subscribe
  to HCM events via SSE or webhooks; push updates into the cache.
- **Per-request approval lock** — surface a UI affordance that prevents
  two managers from approving the same request concurrently.
- **Real auth / RBAC** — log in as an employee or manager rather than
  switching via a picker.
- **Persisted Zustand entries** — survive page reloads for in-flight
  optimistic state, with a stale-window cleanup pass.
- **i18n** — strings are inlined; in production they would live in a
  `messages/` JSON tree.
- **Telemetry** — emit metrics for each lifecycle event
  (`request_submitted`, `silent_failure_detected`,
  `approval_conflict`) so the on-call team can see HCM degradation
  before users do.
- **Test runner (Playwright + storybook test-runner)** — run the
  interaction stories as part of CI.
