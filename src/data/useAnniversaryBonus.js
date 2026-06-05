"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";
import { toast } from "@/src/state/useToastStore";

/**
 * Trigger the "Anniversary Bonus" mock — adds +days to a random
 * (employee, location). Used to demonstrate balance changing outside of
 * user actions; the next background poll picks it up.
 */
export function useAnniversaryBonus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars = {}) => hcmClient.triggerAnniversaryBonus(vars),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.balances() });
      const employeeName = lookupName(
        qc.getQueryData(queryKeys.balances())?.employees,
        data.employeeId,
      );
      const locationName = lookupName(
        qc.getQueryData(queryKeys.balances())?.locations,
        data.locationId,
      );
      toast.success(
        "HCM credited an employee",
        `${employeeName} · ${locationName} got +${data.delta} days from HCM (new balance: ${data.newBalance}). The UI reconciled automatically.`,
      );
    },
    onError: (err) => {
      toast.error("Could not trigger anniversary bonus", err?.message);
    },
  });
}

function lookupName(list, id) {
  return list?.find((x) => x.id === id)?.name ?? id;
}
