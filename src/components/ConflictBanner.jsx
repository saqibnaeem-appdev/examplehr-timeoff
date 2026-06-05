"use client";

import clsx from "clsx";

const TONES = {
  conflict: {
    container: "border-amber-300 bg-amber-50 text-amber-900",
    button: "border-amber-300 bg-white text-amber-900 hover:bg-amber-100",
  },
  silent: {
    container: "border-rose-300 bg-rose-50 text-rose-900",
    button: "border-rose-300 bg-white text-rose-900 hover:bg-rose-100",
  },
  rejected: {
    container: "border-red-300 bg-red-50 text-red-900",
    button: "border-red-300 bg-white text-red-900 hover:bg-red-100",
  },
  external: {
    container: "border-blue-300 bg-blue-50 text-blue-900",
    button: "border-blue-300 bg-white text-blue-900 hover:bg-blue-100",
  },
};

export function ConflictBanner({
  tone = "conflict",
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
}) {
  const t = TONES[tone] ?? TONES.conflict;
  return (
    <div
      role="status"
      data-testid="conflict-banner"
      data-tone={tone}
      className={clsx(
        "flex flex-col gap-2 rounded-md border p-4 text-sm",
        t.container,
        className,
      )}
    >
      <div>
        <p className="font-semibold">{title}</p>
        {description ? <p className="mt-1 opacity-90">{description}</p> : null}
      </div>
      {primaryAction || secondaryAction ? (
        <div className="flex gap-2">
          {primaryAction ? (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className={clsx(
                "rounded-md border px-3 py-1.5 text-xs font-medium transition",
                t.button,
              )}
            >
              {primaryAction.label}
            </button>
          ) : null}
          {secondaryAction ? (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="rounded-md px-3 py-1.5 text-xs font-medium underline-offset-2 hover:underline"
            >
              {secondaryAction.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
