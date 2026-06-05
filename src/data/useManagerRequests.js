"use client";

import { useQuery } from "@tanstack/react-query";
import { hcmClient } from "@/src/api/hcm-client";
import { queryKeys } from "@/src/data/queryKeys";
import { BACKGROUND_REFRESH_INTERVAL_MS } from "@/src/lib/constants";

export function useManagerRequests({ status = "pending", scenario } = {}) {
  return useQuery({
    queryKey: queryKeys.requests({ status }),
    queryFn: ({ signal }) => hcmClient.fetchRequests({ status, scenario, signal }),
    refetchInterval: BACKGROUND_REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0,
  });
}
