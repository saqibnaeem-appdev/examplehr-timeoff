export const queryKeys = {
  all: ["hcm"],
  balances: () => [...queryKeys.all, "balances"],
  balance: (employeeId, locationId) => [
    ...queryKeys.all,
    "balance",
    employeeId,
    locationId,
  ],
  requests: (filter = {}) => [...queryKeys.all, "requests", filter],
  employeeRequests: (employeeId) => [
    ...queryKeys.all,
    "requests",
    "employee",
    employeeId,
  ],
  /** Prefix that matches every request query, regardless of filter. */
  allRequests: () => [...queryKeys.all, "requests"],
};
