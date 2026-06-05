"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";
import { toast } from "@/src/state/useToastStore";

export function useDenyRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, reason, scenario }) =>
      hcmClient.denyRequest({ requestId, reason }, { scenario }),
    onSuccess: (data) => {
      toast.info(
        "Denied",
        `Request denied${
          data?.denyReason ? ` (reason: ${data.denyReason})` : ""
        }. The held days have been refunded.`,
      );
    },
    onError: (err) => {
      toast.error("Could not deny request", err?.message);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.allRequests() });
      qc.invalidateQueries({ queryKey: queryKeys.balances() });
    },
  });
}
