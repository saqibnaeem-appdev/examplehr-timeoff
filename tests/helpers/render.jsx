import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/src/components/Toaster";

export function renderWithQueryClient(ui, { client, ...options } = {}) {
  const qc =
    client ??
    new QueryClient({
      defaultOptions: {
        queries: { retry: false, refetchOnWindowFocus: false, refetchInterval: false },
        mutations: { retry: false },
      },
    });
  return {
    queryClient: qc,
    ...render(
      <QueryClientProvider client={qc}>
        {ui}
        <Toaster />
      </QueryClientProvider>,
      options,
    ),
  };
}
