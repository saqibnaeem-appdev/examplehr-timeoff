import { NextResponse } from "next/server";
import {
  findRequest,
  hcmStore,
  simulateHcmLatency,
  updateRequest,
} from "@/src/server/hcm-store";

/**
 * POST /api/hcm/deny
 *
 * Denies a pending request and refunds the held balance.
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

  const { requestId, reason } = body ?? {};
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

  // Refund the held days.
  const row = hcmStore.balances.find(
    (b) =>
      b.employeeId === existing.employeeId &&
      b.locationId === existing.locationId,
  );
  if (row) row.balance += existing.days;

  const denied = updateRequest(requestId, {
    status: "denied",
    decidedAt: new Date().toISOString(),
    denyReason: reason ?? "",
  });
  return NextResponse.json(denied);
}
