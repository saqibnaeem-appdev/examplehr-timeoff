export function EmptyState({
  title = "Nothing here yet",
  description = "Once data exists it will appear here.",
  action,
}) {
  return (
    <div
      data-testid="empty-state"
      className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card p-10 text-center"
    >
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="max-w-xs text-xs text-muted">{description}</p>
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}
