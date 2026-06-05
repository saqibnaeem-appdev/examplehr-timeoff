"use client";

import { create } from "zustand";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";

/**
 * Client-side optimistic-request store.
 *
 * We deliberately use Zustand for *only* this state because it spans multiple
 * unrelated TanStack Query caches (balances, requests, banners) and lives
 * outside the server data model — TanStack alone would tangle this with the
 * authoritative cache. Everything that the HCM owns stays in React Query.
 *
 * Entries are keyed by a client-generated `clientId`. Once HCM confirms the
 * request, we keep the entry around briefly (status = confirmed/rejected/etc.)
 * so the UI can show banners — then the consumer calls `dismiss(clientId)`.
 */
export const usePendingRequestsStore = create((set, get) => ({
  entries: {},

  add(entry) {
    set((s) => ({
      entries: { ...s.entries, [entry.clientId]: entry },
    }));
  },

  update(clientId, patch) {
    set((s) => {
      const existing = s.entries[clientId];
      if (!existing) return s;
      return {
        entries: {
          ...s.entries,
          [clientId]: { ...existing, ...patch },
        },
      };
    });
  },

  markConfirmed(clientId, serverRequest) {
    get().update(clientId, {
      status: OPTIMISTIC_STATE.CONFIRMED,
      serverRequest,
      confirmedAt: new Date().toISOString(),
    });
  },

  markRolledBack(clientId, reason, status = OPTIMISTIC_STATE.ROLLED_BACK) {
    get().update(clientId, {
      status,
      rollbackReason: reason,
      resolvedAt: new Date().toISOString(),
    });
  },

  dismiss(clientId) {
    set((s) => {
      if (!s.entries[clientId]) return s;
      const next = { ...s.entries };
      delete next[clientId];
      return { entries: next };
    });
  },

  reset() {
    set({ entries: {} });
  },

  getByEmployee(employeeId) {
    const out = Object.values(get().entries).filter(
      (e) => e.employeeId === employeeId,
    );
    return out;
  },
}));

/** Stable selector for the raw entries map. */
export const selectEntriesMap = (state) => state.entries;

/**
 * Returns a sorted array of entries. Call this with `useMemo`/`useShallow`
 * downstream — it is not safe to call directly as a Zustand selector because
 * it returns a new array on every invocation.
 */
export function selectAllEntries(stateOrEntries) {
  const map =
    stateOrEntries && stateOrEntries.entries
      ? stateOrEntries.entries
      : stateOrEntries;
  return Object.values(map ?? {}).sort((a, b) =>
    (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  );
}
