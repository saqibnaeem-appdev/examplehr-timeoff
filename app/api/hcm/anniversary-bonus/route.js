import { NextResponse } from "next/server";
import {
  adjustBalance,
  hcmStore,
  simulateHcmLatency,
} from "@/src/server/hcm-store";

/**
 * POST /api/hcm/anniversary-bonus
 *
 * Simulates an external HCM mutation: a random employee + location gets +N
 * days credited. The frontend must reconcile against this within the next
 * background refresh.
 */
export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const url = new URL(request.url);
  const scenario = url.searchParams.get("scenario") ?? body?.scenario;
  await simulateHcmLatency(scenario);

  const { employeeId, locationId, days } = body ?? {};
  const employees = hcmStore.employees;
  const locations = hcmStore.locations;

  const empId =
    employeeId ?? employees[Math.floor(Math.random() * employees.length)].id;
  const locId =
    locationId ?? locations[Math.floor(Math.random() * locations.length)].id;
  const bonus = Number.isFinite(Number(days)) ? Number(days) : 5;

  const updated = adjustBalance(empId, locId, bonus);
  if (!updated) {
    return NextResponse.json(
      { error: "Could not apply anniversary bonus" },
      { status: 400 },
    );
  }
  return NextResponse.json({
    employeeId: empId,
    locationId: locId,
    delta: bonus,
    newBalance: updated.balance,
    appliedAt: new Date().toISOString(),
  });
}
