/**
 * Thin fetch wrapper around the mock HCM endpoints. This is the only
 * place in the app that knows about HCM URLs — all React Query hooks call
 * through here so we can swap transports (MSW, contract tests, real HCM)
 * without touching the rest of the codebase.
 */

const DEFAULT_BASE = "/api/hcm";

export class HcmError extends Error {
  constructor(message, { status, code, body } = {}) {
    super(message);
    this.name = "HcmError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

export function createHcmClient({ baseUrl = DEFAULT_BASE, fetchImpl } = {}) {
  // Lazily resolve fetch on every call so tests can swap `globalThis.fetch`
  // after this module has already been imported (vi.stubGlobal, MSW, etc.).
  const resolveFetch = () => fetchImpl ?? globalThis.fetch;

  async function call(path, { method = "GET", body, scenario, signal } = {}) {
    const qs = scenario ? `?scenario=${encodeURIComponent(scenario)}` : "";
    const headers = body ? { "Content-Type": "application/json" } : undefined;
    let res;
    try {
      res = await resolveFetch()(`${baseUrl}${path}${qs}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal,
      });
    } catch (err) {
      throw new HcmError("Network failure talking to HCM", {
        status: 0,
        code: "NETWORK_ERROR",
        body: { cause: String(err) },
      });
    }
    let parsed = null;
    try {
      parsed = await res.json();
    } catch {
      parsed = null;
    }
    if (!res.ok) {
      throw new HcmError(
        (parsed && parsed.error) || `HCM returned ${res.status}`,
        {
          status: res.status,
          code: parsed?.code,
          body: parsed,
        },
      );
    }
    return parsed;
  }

  return {
    /** Initial hydration + 30s background reconciliation. */
    fetchBalances: (opts) => call("/balances", opts),
    /** Authoritative single-balance read (post-write reconciliation). */
    fetchBalance: ({ employeeId, locationId, scenario, signal } = {}) =>
      call(
        `/balance?employeeId=${encodeURIComponent(
          employeeId,
        )}&locationId=${encodeURIComponent(locationId)}`,
        { scenario, signal },
      ),
    submitRequest: (body, opts) =>
      call("/request", { method: "POST", body, ...opts }),
    approveRequest: (body, opts) =>
      call("/approve", { method: "POST", body, ...opts }),
    denyRequest: (body, opts) =>
      call("/deny", { method: "POST", body, ...opts }),
    triggerAnniversaryBonus: (body = {}, opts) =>
      call("/anniversary-bonus", { method: "POST", body, ...opts }),
    reviseRequest: (body, opts) =>
      call("/revise", { method: "POST", body, ...opts }),
    fetchRequests: ({ status, employeeId, scenario, signal } = {}) => {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (employeeId) params.set("employeeId", employeeId);
      const qs = params.toString();
      return call(`/requests${qs ? `?${qs}` : ""}`, { scenario, signal });
    },
    resetMock: (body = {}) =>
      call("/reset", { method: "POST", body }),
  };
}

export const hcmClient = createHcmClient();
