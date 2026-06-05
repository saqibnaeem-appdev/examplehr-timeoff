import { NextResponse } from "next/server";
import { resetHcmStore } from "@/src/server/hcm-store";

/**
 * POST /api/hcm/_reset — dev/test helper to reset the mock HCM state.
 * Not part of the public API surface; called from the demo UI and tests.
 */
export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  resetHcmStore(body);
  return NextResponse.json({ ok: true });
}
