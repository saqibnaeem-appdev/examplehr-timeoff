/**
 * Unit-tests the mock HCM store directly. These verify the *server-side*
 * trust model: even if the client misbehaves, HCM never approves on stale
 * data, the soft-hold debit is real, and silent failure / rejection paths
 * have the documented effects.
 */
import { describe, it, expect, beforeEach } from "vitest";
import {
  findBalance,
  listBalances,
  resetHcmStore,
  hcmStore,
} from "@/src/server/hcm-store";

// Route handlers tested by invoking them as plain functions with a Request.
import { GET as getBalances } from "@/app/api/hcm/balances/route";
import { GET as getBalance } from "@/app/api/hcm/balance/route";
import { POST as postRequest } from "@/app/api/hcm/request/route";
import { POST as postApprove } from "@/app/api/hcm/approve/route";
import { POST as postDeny } from "@/app/api/hcm/deny/route";
import { POST as postBonus } from "@/app/api/hcm/anniversary-bonus/route";

function makeReq(url, init = {}) {
  return new Request(`http://test${url}`, init);
}

describe("mock HCM store", () => {
  beforeEach(() => {
    resetHcmStore();
  });

  it("returns balances and directory through GET /balances", async () => {
    const res = await getBalances(makeReq("/api/hcm/balances?scenario=fast"));
    const json = await res.json();
    expect(json.balances.length).toBeGreaterThan(0);
    expect(json.employees.length).toBeGreaterThan(0);
    expect(json.locations.length).toBeGreaterThan(0);
  });

  it("returns authoritative single-balance via GET /balance", async () => {
    const res = await getBalance(
      makeReq(
        "/api/hcm/balance?employeeId=emp-1&locationId=nyc&scenario=fast",
      ),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.balance).toBe(10);
  });

  it("debits the balance on a successful request submission", async () => {
    const res = await postRequest(
      makeReq("/api/hcm/request?scenario=ok", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp-1",
          locationId: "nyc",
          days: 3,
          reason: "PTO",
        }),
      }),
    );
    expect(res.status).toBe(200);
    const before = findBalance("emp-1", "nyc");
    expect(before.balance).toBe(7);
  });

  it("rejects insufficient balance", async () => {
    const res = await postRequest(
      makeReq("/api/hcm/request?scenario=ok", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp-3",
          locationId: "nyc",
          days: 5, // emp-3 has 0 in NYC
        }),
      }),
    );
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.code).toBe("INSUFFICIENT_BALANCE");
  });

  it("simulates silent failure (response success but no state change)", async () => {
    const before = findBalance("emp-1", "nyc").balance;
    const res = await postRequest(
      makeReq("/api/hcm/request?scenario=silent", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp-1",
          locationId: "nyc",
          days: 2,
        }),
      }),
    );
    expect(res.status).toBe(200);
    const after = findBalance("emp-1", "nyc").balance;
    expect(after).toBe(before);
    // No request recorded in HCM either.
    expect(hcmStore.requests).toHaveLength(0);
  });

  it("explicit reject path returns 409 HCM_REJECTED", async () => {
    const res = await postRequest(
      makeReq("/api/hcm/request?scenario=reject", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp-1",
          locationId: "nyc",
          days: 1,
        }),
      }),
    );
    expect(res.status).toBe(409);
    expect((await res.json()).code).toBe("HCM_REJECTED");
  });

  it("approves a pending request when expectedBalance matches", async () => {
    await postRequest(
      makeReq("/api/hcm/request?scenario=ok", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp-1",
          locationId: "nyc",
          days: 3,
        }),
      }),
    );
    const reqId = hcmStore.requests[0].id;
    const balance = findBalance("emp-1", "nyc").balance; // 7
    const res = await postApprove(
      makeReq("/api/hcm/approve?scenario=ok", {
        method: "POST",
        body: JSON.stringify({ requestId: reqId, expectedBalance: balance }),
      }),
    );
    expect(res.status).toBe(200);
    const approved = await res.json();
    expect(approved.status).toBe("approved");
  });

  it("rejects approval with BALANCE_CONFLICT when expectedBalance is stale", async () => {
    await postRequest(
      makeReq("/api/hcm/request?scenario=ok", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp-1",
          locationId: "nyc",
          days: 3,
        }),
      }),
    );
    const reqId = hcmStore.requests[0].id;
    // Simulate an external mutation between read & approve.
    await postBonus(
      makeReq("/api/hcm/anniversary-bonus?scenario=fast", {
        method: "POST",
        body: JSON.stringify({ employeeId: "emp-1", locationId: "nyc", days: 4 }),
      }),
    );
    const staleSnapshot = 7; // what the manager *thought* they saw.
    const res = await postApprove(
      makeReq("/api/hcm/approve?scenario=ok", {
        method: "POST",
        body: JSON.stringify({ requestId: reqId, expectedBalance: staleSnapshot }),
      }),
    );
    expect(res.status).toBe(409);
    expect((await res.json()).code).toBe("BALANCE_CONFLICT");
  });

  it("denies a request and refunds the held days", async () => {
    await postRequest(
      makeReq("/api/hcm/request?scenario=ok", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp-1",
          locationId: "nyc",
          days: 3,
        }),
      }),
    );
    expect(findBalance("emp-1", "nyc").balance).toBe(7);
    const reqId = hcmStore.requests[0].id;
    const res = await postDeny(
      makeReq("/api/hcm/deny?scenario=ok", {
        method: "POST",
        body: JSON.stringify({ requestId: reqId, reason: "no" }),
      }),
    );
    expect(res.status).toBe(200);
    expect(findBalance("emp-1", "nyc").balance).toBe(10);
  });

  it("anniversary bonus increases balance", async () => {
    const before = listBalances().find((b) => b.employeeId === "emp-1" && b.locationId === "nyc").balance;
    const res = await postBonus(
      makeReq("/api/hcm/anniversary-bonus?scenario=fast", {
        method: "POST",
        body: JSON.stringify({ employeeId: "emp-1", locationId: "nyc", days: 5 }),
      }),
    );
    expect(res.status).toBe(200);
    expect(findBalance("emp-1", "nyc").balance).toBe(before + 5);
  });
});
