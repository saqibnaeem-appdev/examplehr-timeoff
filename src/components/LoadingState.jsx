export function LoadingState({ label = "Loading…" }) {
  return (
    <div
      data-testid="loading-state"
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card p-8 text-sm text-muted"
    >
      <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700" />
      <span>{label}</span>
    </div>
  );
}
