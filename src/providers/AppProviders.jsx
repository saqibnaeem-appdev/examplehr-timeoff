"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/src/components/Toaster";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // We treat freshness as a UI concern, not a cache concern — anything
        // older than zero is candidate for re-fetch on focus / reconnect.
        staleTime: 0,
        // 30s background refresh is set per-query (useBalances,
        // useManagerRequests) so other consumers can opt out.
        retry: 2,
        retryDelay: (attempt) => Math.min(2000 * 2 ** attempt, 8000),
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export function AppProviders({ children, client }) {
  const [queryClient] = useState(() => client ?? makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
}
