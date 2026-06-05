import { NextResponse } from "next/server";
import {
  addRequest,
  findBalance,
  hcmStore,
  shouldReject,
  shouldSilentlyFail,
  simulateHcmLatency,
} from "@/src/server/hcm-store";

/**
 * POST /api/hcm/request
 *
 * Submit a time-off request. HCM applies a "soft hold" on the balance
 * (debiting it immediately) and returns the new pending request.
 *
 * Outcomes:
 *   - 200 ok: request created, balance reserved.
 *   - 200 ok BUT silently failed: response says ok, request is recorded as
 *     pending, but no balance was actually held. Detected by the client's
 *     post-write authoritative read.
 *   - 4xx rejected: invalid input, insufficient balance, or random rejection.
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

  const { employeeId, locationId, days, reason } = body ?? {};

  if (!employeeId) {
    return NextResponse.json(
      { error: "Invalid employee", code: "INVALID_EMPLOYEE" },
      { status: 400 },
    );
  }
  if (!locationId) {
    return NextResponse.json(
      { error: "Invalid location", code: "INVALID_LOCATION" },
      { status: 400 },
    );
  }

  const known =
    hcmStore.employees.some((e) => e.id === employeeId) &&
    hcmStore.locations.some((l) => l.id === locationId);
  if (!known) {
    return NextResponse.json(
      { error: "Unknown employee or location", code: "UNKNOWN_ENTITY" },
      { status: 400 },
    );
  }

  const parsedDays = Number(days);
  if (!Number.isFinite(parsedDays) || parsedDays <= 0) {
    return NextResponse.json(
      { error: "Days must be a positive number", code: "INVALID_DAYS" },
      { status: 400 },
    );
  }

  const current = findBalance(employeeId, locationId);
  if (!current || current.balance < parsedDays) {
    return NextResponse.json(
      {
        error: "Insufficient balance",
        code: "INSUFFICIENT_BALANCE",
        currentBalance: current ? current.balance : 0,
      },
      { status: 409 },
    );
  }

  if (shouldReject(scenario)) {
    return NextResponse.json(
      {
        error: "HCM rejected the request",
        code: "HCM_REJECTED",
        currentBalance: current.balance,
      },
      { status: 409 },
    );
  }

  const id = `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // Decide whether HCM will silently fail: respond ok but never apply changes.
  const silent = shouldSilentlyFail(scenario);

  if (!silent) {
    // Apply the soft hold by debiting the balance immediately.
    const row = hcmStore.balances.find(
      (b) => b.employeeId === employeeId && b.locationId === locationId,
    );
    row.balance -= parsedDays;

    addRequest({
      id,
      employeeId,
      locationId,
      days: parsedDays,
      reason: reason ?? "",
      status: "pending",
      submittedAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    id,
    employeeId,
    locationId,
    days: parsedDays,
    reason: reason ?? "",
    status: "pending",
    submittedAt: new Date().toISOString(),
    // NOTE: we never advertise the silent flag to the client — they must
    // discover it via the authoritative read.
  });
}
