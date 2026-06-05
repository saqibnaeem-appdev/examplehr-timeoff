/**
 * Verifies the revise-decision flow end-to-end:
 *   - approved → denied refunds the days
 *   - denied → approved re-debits the days (and fails when balance is short)
 *   - editing the deny reason without changing status keeps balance stable
 *   - BALANCE_CONFLICT surfaces if the expected balance is stale
 */
import { describe, it, expect, beforeEach } from "vitest";
import {
  resetHcmStore,
  findBalance,
  hcmStore,
  addRequest,
} from "@/src/server/hcm-store";
import { POST as postRevise } from "@/app/api/hcm/revise/route";

function makeReq(url, init = {}) {
  return new Request(`http://test${url}`, init);
}

async function callRevise(body) {
  const res = await postRevise(
    makeReq("/api/hcm/revise?scenario=fast", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, json: await res.json() };
}

describe("revise flow", () => {
  beforeEach(() => {
    resetHcmStore({ behaviour: { rejectChance: 0, silentFailureChance: 0 } });
  });

  it("approved → denied refunds the days", async () => {
    // Seed an approved request that already debited the balance.
    const balanceBefore = findBalance("emp-1", "nyc").balance; // 10
    hcmStore.balances.find(
      (b) => b.employeeId === "emp-1" && b.locationId === "nyc",
    ).balance -= 3;
    addRequest({
      id: "r1",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "PTO",
      status: "approved",
      submittedAt: new Date().toISOString(),
      decidedAt: new Date().toISOString(),
    });
    const { status, json } = await callRevise({
      requestId: "r1",
      action: "deny",
      reason: "Conflict with launch",
    });
    expect(status).toBe(200);
    expect(json.status).toBe("denied");
    expect(json.denyReason).toBe("Conflict with launch");
    expect(findBalance("emp-1", "nyc").balance).toBe(balanceBefore);
  });

  it("denied → approved re-debits the days", async () => {
    addRequest({
      id: "r2",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 2,
      reason: "Personal",
      status: "denied",
      submittedAt: new Date().toISOString(),
      decidedAt: new Date().toISOString(),
      denyReason: "old reason",
    });
    expect(findBalance("emp-1", "nyc").balance).toBe(10);
    const { status, json } = await callRevise({
      requestId: "r2",
      action: "approve",
    });
    expect(status).toBe(200);
    expect(json.status).toBe("approved");
    expect(findBalance("emp-1", "nyc").balance).toBe(8);
  });

  it("denied → approved fails with INSUFFICIENT_BALANCE when low", async () => {
    addRequest({
      id: "r3",
      employeeId: "emp-3",
      locationId: "nyc",
      days: 10,
      reason: "Sabbatical",
      status: "denied",
      submittedAt: new Date().toISOString(),
      decidedAt: new Date().toISOString(),
    });
    // emp-3 has 0 in NYC.
    const { status, json } = await callRevise({
      requestId: "r3",
      action: "approve",
    });
    expect(status).toBe(409);
    expect(json.code).toBe("INSUFFICIENT_BALANCE");
  });

  it("denied → denied just updates the reason without touching balance", async () => {
    addRequest({
      id: "r4",
      employeeId: "emp-1",
      locationId: "texas",
      days: 1,
      reason: "Errand",
      status: "denied",
      submittedAt: new Date().toISOString(),
      denyReason: "Old reason",
    });
    const balanceBefore = findBalance("emp-1", "texas").balance;
    const { status, json } = await callRevise({
      requestId: "r4",
      action: "deny",
      reason: "Better reason",
    });
    expect(status).toBe(200);
    expect(json.denyReason).toBe("Better reason");
    expect(findBalance("emp-1", "texas").balance).toBe(balanceBefore);
  });

  it("BALANCE_CONFLICT when expectedBalance is stale", async () => {
    addRequest({
      id: "r5",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "PTO",
      status: "approved",
      submittedAt: new Date().toISOString(),
    });
    const { status, json } = await callRevise({
      requestId: "r5",
      action: "deny",
      reason: "x",
      expectedBalance: 999,
    });
    expect(status).toBe(409);
    expect(json.code).toBe("BALANCE_CONFLICT");
  });
});
