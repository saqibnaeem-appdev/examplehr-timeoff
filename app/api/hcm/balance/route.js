import { NextResponse } from "next/server";
import { findBalance, simulateHcmLatency } from "@/src/server/hcm-store";

/**
 * GET /api/hcm/balance?employeeId=...&locationId=...
 *
 * Authoritative single-balance read. Called after writes to detect
 * silent failures and balance conflicts.
 */
export async function GET(request) {
  const url = new URL(request.url);
  const employeeId = url.searchParams.get("employeeId");
  const locationId = url.searchParams.get("locationId");
  const scenario = url.searchParams.get("scenario") ?? undefined;

  if (!employeeId || !locationId) {
    return NextResponse.json(
      { error: "employeeId and locationId are required" },
      { status: 400 },
    );
  }

  await simulateHcmLatency(scenario);

  const row = findBalance(employeeId, locationId);
  if (!row) {
    return NextResponse.json(
      { error: "Balance not found for the given employee + location" },
      { status: 404 },
    );
  }

  return NextResponse.json({
    fetchedAt: new Date().toISOString(),
    ...row,
  });
}
