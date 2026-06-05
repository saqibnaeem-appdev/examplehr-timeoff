export function ErrorState({ title = "Something went wrong", description, onRetry }) {
  return (
    <div
      data-testid="error-state"
      role="alert"
      className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-900"
    >
      <div>
        <h3 className="font-semibold">{title}</h3>
        {description ? (
          <p className="mt-1 text-red-800/80">{description}</p>
        ) : null}
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-900 transition hover:bg-red-100"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}
