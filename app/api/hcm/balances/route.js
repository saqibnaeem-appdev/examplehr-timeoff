import { NextResponse } from "next/server";
import {
  listBalances,
  listEmployees,
  listLocations,
  simulateHcmLatency,
} from "@/src/server/hcm-store";

/**
 * GET /api/hcm/balances
 *
 * Returns the full balance corpus together with the employee/location
 * directories. Used by the client for initial hydration and the 30s
 * background reconciliation pass.
 */
export async function GET(request) {
  const url = new URL(request.url);
  const scenario = url.searchParams.get("scenario") ?? undefined;
  await simulateHcmLatency(scenario);

  return NextResponse.json({
    fetchedAt: new Date().toISOString(),
    employees: listEmployees(),
    locations: listLocations(),
    balances: listBalances(),
  });
}
