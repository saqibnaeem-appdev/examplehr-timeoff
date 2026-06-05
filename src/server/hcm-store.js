/**
 * Mock HCM in-memory store.
 *
 * This module simulates the authoritative HCM backend that ExampleHR talks to.
 * It is intentionally kept on the server side (referenced only from route
 * handlers in `app/api/hcm/*`) so the frontend never imports it directly —
 * preserving the trust boundary documented in the TRD.
 *
 * Behaviour highlights:
 *   - Balances are scoped by (employeeId, locationId).
 *   - `request` may succeed, reject, time-out, or "silently fail" (return
 *     success but never apply the change) to simulate real-world HCM flakiness.
 *   - Approval re-validates against the current balance and may conflict if
 *     the cached read was stale.
 */

const EMPLOYEES = [
  { id: "emp-1", name: "Ada Lovelace" },
  { id: "emp-2", name: "Grace Hopper" },
  { id: "emp-3", name: "Alan Turing" },
];

const LOCATIONS = [
  { id: "nyc", name: "New York" },
  { id: "texas", name: "Texas" },
  { id: "california", name: "California" },
];

function freshBalances() {
  return [
    { employeeId: "emp-1", locationId: "nyc", balance: 10 },
    { employeeId: "emp-1", locationId: "texas", balance: 5 },
    { employeeId: "emp-1", locationId: "california", balance: 15 },
    { employeeId: "emp-2", locationId: "nyc", balance: 8 },
    { employeeId: "emp-2", locationId: "texas", balance: 12 },
    { employeeId: "emp-2", locationId: "california", balance: 6 },
    { employeeId: "emp-3", locationId: "nyc", balance: 0 },
    { employeeId: "emp-3", locationId: "texas", balance: 3 },
    { employeeId: "emp-3", locationId: "california", balance: 20 },
  ];
}

// Module-level singleton — survives across route handler invocations in dev.
const globalKey = Symbol.for("examplehr.hcm-store");
const g = globalThis;

if (!g[globalKey]) {
  g[globalKey] = {
    employees: EMPLOYEES,
    locations: LOCATIONS,
    balances: freshBalances(),
    requests: [],
    /**
     * Tunable behaviour for the mock. Tests/Storybook can override via the
     * `?scenario=` query param on requests (see route handlers).
     */
    behaviour: {
      latencyMs: 250,
      slowChance: 0.15,
      slowLatencyMs: 1800,
      rejectChance: 0.08,
      silentFailureChance: 0.07,
    },
    nowOffsetMs: 0,
  };
}

export const hcmStore = g[globalKey];

export function listEmployees() {
  return hcmStore.employees.slice();
}

export function listLocations() {
  return hcmStore.locations.slice();
}

export function listBalances() {
  return hcmStore.balances.map((b) => ({ ...b }));
}

export function findBalance(employeeId, locationId) {
  const row = hcmStore.balances.find(
    (b) => b.employeeId === employeeId && b.locationId === locationId,
  );
  return row ? { ...row } : null;
}

export function setBalance(employeeId, locationId, balance) {
  const row = hcmStore.balances.find(
    (b) => b.employeeId === employeeId && b.locationId === locationId,
  );
  if (row) {
    row.balance = balance;
  } else {
    hcmStore.balances.push({ employeeId, locationId, balance });
  }
}

export function adjustBalance(employeeId, locationId, delta) {
  const row = hcmStore.balances.find(
    (b) => b.employeeId === employeeId && b.locationId === locationId,
  );
  if (!row) return null;
  row.balance += delta;
  return { ...row };
}

export function addRequest(request) {
  hcmStore.requests.push(request);
  return { ...request };
}

export function updateRequest(id, patch) {
  const row = hcmStore.requests.find((r) => r.id === id);
  if (!row) return null;
  Object.assign(row, patch);
  return { ...row };
}

export function findRequest(id) {
  const row = hcmStore.requests.find((r) => r.id === id);
  return row ? { ...row } : null;
}

export function listRequests({ status } = {}) {
  let rows = hcmStore.requests.slice();
  if (status) rows = rows.filter((r) => r.status === status);
  return rows.map((r) => ({ ...r }));
}

export function now() {
  return Date.now() + hcmStore.nowOffsetMs;
}

/**
 * Reset the in-memory store. Only safe to call in tests / dev.
 */
export function resetHcmStore(overrides = {}) {
  hcmStore.employees = EMPLOYEES;
  hcmStore.locations = LOCATIONS;
  hcmStore.balances = freshBalances();
  hcmStore.requests = [];
  hcmStore.behaviour = {
    latencyMs: 250,
    slowChance: 0.15,
    slowLatencyMs: 1800,
    rejectChance: 0.08,
    silentFailureChance: 0.07,
    ...(overrides.behaviour ?? {}),
  };
  hcmStore.nowOffsetMs = 0;
}

/**
 * Simulates HCM realism. The `scenario` flag (driven from clients in dev /
 * Storybook / tests) deterministically forces particular failure modes.
 */
export async function simulateHcmLatency(scenario) {
  const { latencyMs, slowChance, slowLatencyMs } = hcmStore.behaviour;
  if (scenario === "slow") {
    await delay(slowLatencyMs);
    return;
  }
  if (scenario === "fast") {
    await delay(20);
    return;
  }
  const slow = Math.random() < slowChance;
  await delay(slow ? slowLatencyMs : latencyMs);
}

export function shouldReject(scenario) {
  if (scenario === "reject") return true;
  if (scenario === "ok" || scenario === "silent") return false;
  return Math.random() < hcmStore.behaviour.rejectChance;
}

export function shouldSilentlyFail(scenario) {
  if (scenario === "silent") return true;
  if (scenario === "ok" || scenario === "reject") return false;
  return Math.random() < hcmStore.behaviour.silentFailureChance;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
