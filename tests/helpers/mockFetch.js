import { vi } from "vitest";

/**
 * Build a scripted mock `fetch` that returns a deterministic response per URL.
 * The handlers object is keyed by `${method} ${pathname}` (e.g. "GET /api/hcm/balances").
 *
 * Each handler is `(request, parsedQuery) => Response | Promise<Response>`.
 *
 * Unknown routes throw — keeps tests honest.
 */
export function makeMockFetch(handlers) {
  return vi.fn(async (url, init = {}) => {
    const fullUrl =
      typeof url === "string" && url.startsWith("/")
        ? `http://test${url}`
        : url;
    const u = new URL(fullUrl);
    const method = (init.method ?? "GET").toUpperCase();
    const key = `${method} ${u.pathname}`;
    const handler = handlers[key];
    if (!handler) {
      throw new Error(`No mock handler registered for ${key}`);
    }
    const body = init.body ? JSON.parse(init.body) : undefined;
    const result = await handler({ url: u, method, body, query: u.searchParams });
    if (result instanceof Response) return result;
    const { status = 200, json } = result ?? {};
    return new Response(JSON.stringify(json ?? {}), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
}
