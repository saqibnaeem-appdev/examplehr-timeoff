"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";
import { useAuthoritativeBalanceFetcher } from "@/src/data/useAuthoritativeBalance";
import { toast } from "@/src/state/useToastStore";

/**
 * Approve a pending request, but only after we have re-read the
 * authoritative balance — this is the central invariant on the manager flow.
 *
 * Returns a mutation whose `mutateAsync` performs:
 *   1. authoritative GET /balance for that (employee, location)
 *   2. POST /approve with `expectedBalance` set to that fresh value
 *   3. If HCM rejects with BALANCE_CONFLICT, refresh and surface to UI
 */
export function useApproveRequest() {
  const qc = useQueryClient();
  const fetchAuthoritative = useAuthoritativeBalanceFetcher();

  return useMutation({
    mutationFn: async ({ requestId, employeeId, locationId, scenario }) => {
      // Step 1 — re-read authoritative balance just before approving.
      const live = await fetchAuthoritative({ employeeId, locationId });
      // Step 2 — submit approval with the freshly-read value.
      return hcmClient.approveRequest(
        { requestId, expectedBalance: live.balance },
        { scenario },
      );
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.allRequests() });
      qc.invalidateQueries({ queryKey: queryKeys.balances() });
      toast.success(
        "Approved",
        `Request for ${data?.days ?? "the requested"} day${data?.days === 1 ? "" : "s"} is now approved.`,
      );
    },
    onError: (err) => {
      // On conflict, force a refresh so the manager sees current truth.
      qc.invalidateQueries({ queryKey: queryKeys.balances() });
      qc.invalidateQueries({ queryKey: queryKeys.allRequests() });
      if (err?.code === "BALANCE_CONFLICT") {
        toast.warning(
          "Balance conflict",
          "HCM reports a different balance than the one used. Please review.",
        );
      } else {
        toast.error("Approval failed", err?.message);
      }
    },
  });
}
