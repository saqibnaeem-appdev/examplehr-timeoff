import { NextResponse } from "next/server";
import { listRequests, simulateHcmLatency } from "@/src/server/hcm-store";

/**
 * GET /api/hcm/requests?status=pending
 *
 * Returns the list of requests known to HCM. Used by the Manager dashboard.
 */
export async function GET(request) {
  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? undefined;
  const employeeId = url.searchParams.get("employeeId") ?? undefined;
  const scenario = url.searchParams.get("scenario") ?? undefined;
  await simulateHcmLatency(scenario);

  let rows = listRequests({ status });
  if (employeeId) rows = rows.filter((r) => r.employeeId === employeeId);

  return NextResponse.json({
    fetchedAt: new Date().toISOString(),
    requests: rows,
  });
}
