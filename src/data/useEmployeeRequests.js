"use client";

import { useQuery } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";

/**
 * Polls the requests the active employee has submitted, so the employee
 * dashboard can show when the manager approves or denies them.
 *
 * Frequency: 10 s. Faster than the balances tick because manager
 * decisions are the action the user is waiting on.
 */
export function useEmployeeRequests(employeeId) {
  return useQuery({
    queryKey: queryKeys.employeeRequests(employeeId),
    queryFn: ({ signal }) => hcmClient.fetchRequests({ employeeId, signal }),
    enabled: !!employeeId,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
}
