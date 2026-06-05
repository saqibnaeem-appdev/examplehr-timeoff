/**
 * Anniversary-bonus flow: HCM mutates a balance outside user actions. The
 * frontend reconciles via the background refresh — and the test simulates
 * that by invalidating the balances query.
 */
import { describe, it, expect, beforeEach } from "vitest";
import {
  resetHcmStore,
  hcmStore,
  findBalance,
} from "@/src/server/hcm-store";
import { POST as postBonus } from "@/app/api/hcm/anniversary-bonus/route";
import { GET as getBalances } from "@/app/api/hcm/balances/route";

function makeReq(url, init = {}) {
  return new Request(`http://test${url}`, init);
}

describe("anniversary bonus flow", () => {
  beforeEach(() => resetHcmStore());

  it("increments balance for the selected employee+location", async () => {
    const before = findBalance("emp-1", "nyc").balance;
    const res = await postBonus(
      makeReq("/api/hcm/anniversary-bonus?scenario=fast", {
        method: "POST",
        body: JSON.stringify({ employeeId: "emp-1", locationId: "nyc", days: 5 }),
      }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.delta).toBe(5);
    expect(findBalance("emp-1", "nyc").balance).toBe(before + 5);
  });

  it("background refresh observes the new value", async () => {
    await postBonus(
      makeReq("/api/hcm/anniversary-bonus?scenario=fast", {
        method: "POST",
        body: JSON.stringify({ employeeId: "emp-1", locationId: "nyc", days: 5 }),
      }),
    );
    const res = await getBalances(makeReq("/api/hcm/balances?scenario=fast"));
    const json = await res.json();
    const row = json.balances.find(
      (b) => b.employeeId === "emp-1" && b.locationId === "nyc",
    );
    expect(row.balance).toBe(15);
  });

  it("supports a default-random target when no employeeId/locationId provided", async () => {
    const sumBefore = hcmStore.balances.reduce((acc, b) => acc + b.balance, 0);
    const res = await postBonus(
      makeReq("/api/hcm/anniversary-bonus?scenario=fast", {
        method: "POST",
        body: JSON.stringify({ days: 5 }),
      }),
    );
    expect(res.status).toBe(200);
    const sumAfter = hcmStore.balances.reduce((acc, b) => acc + b.balance, 0);
    expect(sumAfter).toBe(sumBefore + 5);
  });
});
