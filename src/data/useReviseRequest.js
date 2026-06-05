"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";
import { useAuthoritativeBalanceFetcher } from "@/src/data/useAuthoritativeBalance";
import { toast } from "@/src/state/useToastStore";

/**
 * Revise a previously-decided request. Always re-reads the authoritative
 * balance first and forwards it as `expectedBalance` so HCM can reject with
 * BALANCE_CONFLICT if anything moved in between.
 */
export function useReviseRequest() {
  const qc = useQueryClient();
  const fetchAuthoritative = useAuthoritativeBalanceFetcher();

  return useMutation({
    mutationFn: async ({ requestId, employeeId, locationId, action, reason }) => {
      const live = await fetchAuthoritative({ employeeId, locationId });
      return hcmClient.reviseRequest({
        requestId,
        action,
        reason,
        expectedBalance: live.balance,
      });
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.allRequests() });
      qc.invalidateQueries({ queryKey: queryKeys.balances() });
      const label = data.status === "approved" ? "Approved" : "Denied";
      toast.success(
        `Decision revised to ${label}`,
        data.denyReason
          ? `Reason updated: ${data.denyReason}`
          : "The employee will see the new decision.",
      );
    },
    onError: (err) => {
      qc.invalidateQueries({ queryKey: queryKeys.allRequests() });
      qc.invalidateQueries({ queryKey: queryKeys.balances() });
      if (err?.code === "BALANCE_CONFLICT") {
        toast.warning(
          "Balance conflict",
          "HCM reports a different balance — refreshed for you.",
        );
      } else if (err?.code === "INSUFFICIENT_BALANCE") {
        toast.warning(
          "Not enough balance",
          "Cannot re-approve — the employee no longer has enough days.",
        );
      } else {
        toast.error("Could not revise decision", err?.message);
      }
    },
  });
}
