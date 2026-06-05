"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";
import { usePendingRequestsStore } from "@/src/state/usePendingRequestsStore";
import { OPTIMISTIC_STATE } from "@/src/lib/constants";
import { toast } from "@/src/state/useToastStore";

/**
 * Submit a time-off request with optimistic UI + post-write reconciliation.
 *
 * Flow:
 *   1. `onMutate`: create a Zustand pending entry (status=PENDING) and
 *      optimistically reduce the cached balance.
 *   2. POST /api/hcm/request.
 *   3. On *200 ok*: read the authoritative single-balance from HCM.
 *        - If the live value matches our optimistic value (X - days),
 *          mark CONFIRMED.
 *        - Otherwise mark SILENT_FAILURE or CONFLICT and roll the cache back
 *          to the authoritative value.
 *   4. On *4xx*: map the response code to REJECTED/CONFLICT, roll the cache
 *      back to the previous value, surface the error to the form.
 *   5. On network failure: NETWORK_ERROR, roll back.
 *
 * The Zustand entry stays around so the UI can show banners — the consumer
 * calls `pending.dismiss(clientId)` once acknowledged.
 */
export function useSubmitRequest() {
  const qc = useQueryClient();
  const pending = usePendingRequestsStore();

  return useMutation({
    mutationFn: async ({ employeeId, locationId, days, reason, scenario }) => {
      const res = await hcmClient.submitRequest(
        { employeeId, locationId, days, reason },
        { scenario },
      );
      return res;
    },

    onMutate: async (vars) => {
      const clientId = `cli-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;

      // Capture snapshot for rollback.
      await qc.cancelQueries({ queryKey: queryKeys.balances() });
      const previous = qc.getQueryData(queryKeys.balances());

      const baseline =
        previous?.balances.find(
          (b) =>
            b.employeeId === vars.employeeId &&
            b.locationId === vars.locationId,
        )?.balance ?? 0;

      pending.add({
        clientId,
        employeeId: vars.employeeId,
        locationId: vars.locationId,
        days: Number(vars.days),
        reason: vars.reason ?? "",
        status: OPTIMISTIC_STATE.PENDING,
        baselineBalance: baseline,
        optimisticBalance: baseline - Number(vars.days),
        createdAt: new Date().toISOString(),
      });
      toast.info(
        "Request submitted",
        `Holding ${Number(vars.days)} day${Number(vars.days) === 1 ? "" : "s"}. Waiting for HCM to confirm…`,
      );

      // Optimistically reduce the cached balance.
      qc.setQueryData(queryKeys.balances(), (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          balances: prev.balances.map((b) =>
            b.employeeId === vars.employeeId &&
            b.locationId === vars.locationId
              ? { ...b, balance: b.balance - Number(vars.days) }
              : b,
          ),
        };
      });

      return { clientId, previous, baseline };
    },

    onError: (error, _vars, context) => {
      if (!context) return;
      // Roll back the balance cache.
      if (context.previous) {
        qc.setQueryData(queryKeys.balances(), context.previous);
      }
      const code = error?.code;
      const isConflict =
        code === "INSUFFICIENT_BALANCE" ||
        code === "BALANCE_CONFLICT" ||
        code === "HCM_REJECTED";
      const isNetwork = code === "NETWORK_ERROR";
      const status = isNetwork
        ? OPTIMISTIC_STATE.NETWORK_ERROR
        : isConflict
          ? OPTIMISTIC_STATE.REJECTED
          : OPTIMISTIC_STATE.ROLLED_BACK;
      pending.markRolledBack(context.clientId, error?.message ?? "HCM error", status);
      const labels = {
        [OPTIMISTIC_STATE.REJECTED]: "HCM rejected the request",
        [OPTIMISTIC_STATE.NETWORK_ERROR]: "Network failure",
        [OPTIMISTIC_STATE.ROLLED_BACK]: "Request rolled back",
      };
      toast.error(labels[status] ?? "Request failed", error?.message);
    },

    onSuccess: async (serverRequest, vars, context) => {
      // Reconcile by reading the authoritative balance.
      let authoritative;
      try {
        authoritative = await hcmClient.fetchBalance({
          employeeId: vars.employeeId,
          locationId: vars.locationId,
        });
      } catch (err) {
        // If reconciliation read fails, leave the optimistic state until the
        // next background poll. Surface a banner.
        pending.update(context.clientId, {
          status: OPTIMISTIC_STATE.NETWORK_ERROR,
          rollbackReason: `Unable to confirm with HCM: ${err?.message ?? err}`,
          serverRequest,
        });
        return;
      }

      const expected = context.baseline - Number(vars.days);
      const actual = authoritative.balance;

      // Merge authoritative into balances cache.
      qc.setQueryData(queryKeys.balances(), (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          balances: prev.balances.map((b) =>
            b.employeeId === vars.employeeId &&
            b.locationId === vars.locationId
              ? { ...b, balance: actual }
              : b,
          ),
          fetchedAt: authoritative.fetchedAt,
        };
      });

      if (actual === expected) {
        pending.markConfirmed(context.clientId, serverRequest);
        toast.success(
          "Request confirmed by HCM",
          `Your ${Number(vars.days)}-day hold is now waiting for a manager.`,
        );
      } else if (actual > expected) {
        // HCM said ok but did not actually apply the change — silent failure.
        pending.markRolledBack(
          context.clientId,
          "HCM returned success but never recorded the request.",
          OPTIMISTIC_STATE.SILENT_FAILURE,
        );
        toast.warning(
          "Could not confirm with HCM",
          "HCM acknowledged the request but no balance change was applied. We rolled back.",
        );
      } else {
        // HCM applied a different amount — conflict (e.g. concurrent change).
        pending.markRolledBack(
          context.clientId,
          `HCM applied a different change. Authoritative balance: ${actual} (expected ${expected}).`,
          OPTIMISTIC_STATE.CONFLICT,
        );
        toast.warning(
          "Balance conflict detected",
          `HCM reports ${actual} days, expected ${expected}. Cache reconciled.`,
        );
      }

      // Invalidate the requests cache for the manager dashboard.
      qc.invalidateQueries({ queryKey: queryKeys.allRequests() });
    },
  });
}
