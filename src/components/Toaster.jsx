"use client";

import clsx from "clsx";
import { useToastStore } from "@/src/state/useToastStore";

const TONE = {
  info: "border-blue-300 bg-blue-50 text-blue-900",
  success: "border-emerald-300 bg-emerald-50 text-emerald-900",
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  error: "border-red-300 bg-red-50 text-red-900",
};

const ICON = {
  info: "ⓘ",
  success: "✓",
  warning: "!",
  error: "✕",
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div
      data-testid="toaster"
      role="region"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 top-16 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          data-testid={`toast-${t.type}`}
          data-toast-id={t.id}
          className={clsx(
            "pointer-events-auto flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm shadow-lg ring-1 ring-black/5 backdrop-blur",
            TONE[t.type] ?? TONE.info,
          )}
        >
          <span
            aria-hidden="true"
            className={clsx(
              "mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full text-xs font-semibold",
              t.type === "success" && "bg-emerald-600 text-white",
              t.type === "info" && "bg-blue-600 text-white",
              t.type === "warning" && "bg-amber-500 text-white",
              t.type === "error" && "bg-red-600 text-white",
            )}
          >
            {ICON[t.type] ?? "ⓘ"}
          </span>
          <div className="flex-1">
            <p className="font-semibold leading-tight">{t.title}</p>
            {t.description ? (
              <p className="mt-0.5 text-xs leading-snug opacity-90">
                {t.description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            className="text-xs opacity-60 transition hover:opacity-100"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
