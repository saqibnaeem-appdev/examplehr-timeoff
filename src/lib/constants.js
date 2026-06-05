export const BACKGROUND_REFRESH_INTERVAL_MS = 30_000;

export const REQUEST_STATUS = Object.freeze({
  PENDING: "pending",
  APPROVED: "approved",
  DENIED: "denied",
});

export const OPTIMISTIC_STATE = Object.freeze({
  IDLE: "idle",
  PENDING: "pending",
  CONFIRMED: "confirmed",
  ROLLED_BACK: "rolled_back",
  REJECTED: "rejected",
  SILENT_FAILURE: "silent_failure",
  CONFLICT: "conflict",
  NETWORK_ERROR: "network_error",
  // Terminal manager decisions, observed via background polling.
  APPROVED_BY_MANAGER: "approved_by_manager",
  DENIED_BY_MANAGER: "denied_by_manager",
});

export const BALANCE_FRESHNESS = Object.freeze({
  FRESH: "fresh",
  REFRESHING: "refreshing",
  STALE: "stale",
  PENDING_CONFIRMATION: "pending_confirmation",
});

export const STALE_THRESHOLD_MS = 60_000;

export const APPROVAL_ERROR_CODES = Object.freeze({
  BALANCE_CONFLICT: "BALANCE_CONFLICT",
  HCM_REJECTED: "HCM_REJECTED",
  INVALID_STATE: "INVALID_STATE",
});

export const REQUEST_ERROR_CODES = Object.freeze({
  INSUFFICIENT_BALANCE: "INSUFFICIENT_BALANCE",
  INVALID_EMPLOYEE: "INVALID_EMPLOYEE",
  INVALID_LOCATION: "INVALID_LOCATION",
  UNKNOWN_ENTITY: "UNKNOWN_ENTITY",
  INVALID_DAYS: "INVALID_DAYS",
  HCM_REJECTED: "HCM_REJECTED",
});
