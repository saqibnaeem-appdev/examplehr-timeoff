import { NextResponse } from "next/server";
import {
  findBalance,
  findRequest,
  shouldReject,
  simulateHcmLatency,
  updateRequest,
} from "@/src/server/hcm-store";

/**
 * POST /api/hcm/approve
 *
 * Approves a pending request. Conflict detection:
 *   - The manager must include `expectedBalance` — the authoritative balance
 *     they read just before clicking Approve.
 *   - If the *current* authoritative balance no longer matches that value,
 *     something external changed (e.g. anniversary bonus, another admin) and
 *     we reject with BALANCE_CONFLICT, forcing the frontend to re-read.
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

  const { requestId, expectedBalance } = body ?? {};
  if (!requestId) {
    return NextResponse.json({ error: "requestId is required" }, { status: 400 });
  }
  const existing = findRequest(requestId);
  if (!existing) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }
  if (existing.status !== "pending") {
    return NextResponse.json(
      {
        error: `Request is already ${existing.status}`,
        code: "INVALID_STATE",
        status: existing.status,
      },
      { status: 409 },
    );
  }

  const liveBalance = findBalance(existing.employeeId, existing.locationId);
  const liveValue = liveBalance ? liveBalance.balance : 0;

  if (typeof expectedBalance === "number" && expectedBalance !== liveValue) {
    return NextResponse.json(
      {
        error: "Balance changed since approval was started",
        code: "BALANCE_CONFLICT",
        expectedBalance,
        currentBalance: liveValue,
      },
      { status: 409 },
    );
  }

  if (shouldReject(scenario)) {
    return NextResponse.json(
      { error: "HCM rejected the approval", code: "HCM_REJECTED" },
      { status: 409 },
    );
  }

  const approved = updateRequest(requestId, {
    status: "approved",
    decidedAt: new Date().toISOString(),
  });

  return NextResponse.json(approved);
}
