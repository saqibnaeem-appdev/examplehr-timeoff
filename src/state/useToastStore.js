"use client";

import { create } from "zustand";

/**
 * Application-wide toast store.
 *
 * Toasts are ephemeral feedback for user actions. They are deliberately
 * separate from `usePendingRequestsStore` (which is durable optimistic
 * state owned by a workflow) — a toast is just a transient "this
 * happened" hint.
 */
let nextId = 1;

export const useToastStore = create((set, get) => ({
  toasts: [],

  /**
   * Add a toast. `type` is one of: "info" | "success" | "warning" | "error".
   * Returns the toast id so callers can dismiss it manually.
   */
  add({ type = "info", title, description, durationMs = 4500 }) {
    const id = `t-${nextId++}`;
    const toast = { id, type, title, description, createdAt: Date.now() };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    if (durationMs > 0) {
      setTimeout(() => get().dismiss(id), durationMs);
    }
    return id;
  },

  dismiss(id) {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  reset() {
    set({ toasts: [] });
  },
}));

export const toast = {
  info: (title, description, opts) =>
    useToastStore.getState().add({ type: "info", title, description, ...opts }),
  success: (title, description, opts) =>
    useToastStore
      .getState()
      .add({ type: "success", title, description, ...opts }),
  warning: (title, description, opts) =>
    useToastStore
      .getState()
      .add({ type: "warning", title, description, ...opts }),
  error: (title, description, opts) =>
    useToastStore
      .getState()
      .add({ type: "error", title, description, ...opts }),
};
