import { NextResponse } from "next/server";
import {
  findBalance,
  findRequest,
  hcmStore,
  simulateHcmLatency,
  updateRequest,
} from "@/src/server/hcm-store";

/**
 * POST /api/hcm/revise
 *
 * Lets the manager change a previously-made decision (approved <-> denied)
 * or edit the deny reason. Handles balance side-effects:
 *
 *   pending  → approved: balance unchanged (days were already soft-held)
 *   pending  → denied:   refund days
 *   approved → denied:   refund days
 *   approved → approved: no balance change (reason edit only)
 *   denied   → approved: re-deduct days (fails with INSUFFICIENT_BALANCE if low)
 *   denied   → denied:   no balance change (reason edit only)
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const url = new URL(request.url);
  const scenario = url.searchParams.get("scenario") ?? body?.scenario;
  await simulateHcmLatency(scenario);

  const { requestId, action, reason, expectedBalance } = body ?? {};
  if (!requestId || !["approve", "deny"].includes(action)) {
    return NextResponse.json(
      { error: "requestId and action ('approve' | 'deny') are required" },
      { status: 400 },
    );
  }
  const existing = findRequest(requestId);
  if (!existing) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  const targetStatus = action === "approve" ? "approved" : "denied";
  const liveBalance = findBalance(existing.employeeId, existing.locationId);
  if (!liveBalance) {
    return NextResponse.json({ error: "Balance not found" }, { status: 404 });
  }

  if (
    typeof expectedBalance === "number" &&
    expectedBalance !== liveBalance.balance
  ) {
    return NextResponse.json(
      {
        error: "Balance changed since revision started",
        code: "BALANCE_CONFLICT",
        expectedBalance,
        currentBalance: liveBalance.balance,
      },
      { status: 409 },
    );
  }

  const currentStatus = existing.status;
  const balanceRow = hcmStore.balances.find(
    (b) =>
      b.employeeId === existing.employeeId &&
      b.locationId === existing.locationId,
  );

  // Refund logic
  if (
    (currentStatus === "pending" || currentStatus === "approved") &&
    targetStatus === "denied"
  ) {
    balanceRow.balance += existing.days;
  }
  // Re-debit logic
  if (currentStatus === "denied" && targetStatus === "approved") {
    if (balanceRow.balance < existing.days) {
      return NextResponse.json(
        {
          error: "Insufficient balance for revision",
          code: "INSUFFICIENT_BALANCE",
          currentBalance: balanceRow.balance,
        },
        { status: 409 },
      );
    }
    balanceRow.balance -= existing.days;
  }

  const patch = {
    status: targetStatus,
    decidedAt: new Date().toISOString(),
    revisedAt: new Date().toISOString(),
  };
  if (targetStatus === "denied") {
    patch.denyReason = reason ?? existing.denyReason ?? "";
  } else {
    patch.denyReason = "";
  }

  const updated = updateRequest(requestId, patch);
  return NextResponse.json(updated);
}
