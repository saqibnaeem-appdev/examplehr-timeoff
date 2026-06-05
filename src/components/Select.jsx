"use client";

import clsx from "clsx";
import { forwardRef } from "react";

/**
 * Native-`<select>` wrapper that hides the OS chevron and renders our own,
 * so the affordance is consistent across browsers and respects the design.
 */
export const Select = forwardRef(function Select(
  { className, children, required, ...rest },
  ref,
) {
  return (
    <div className="relative inline-flex w-full items-center">
      <select
        ref={ref}
        required={required}
        className={clsx(
          "block w-full appearance-none rounded-md border border-border bg-card px-3 py-2 pr-9 text-sm text-foreground transition",
          "focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-foreground/10",
          "invalid:border-red-300",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
      >
        <path
          d="M4 6l4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
});
