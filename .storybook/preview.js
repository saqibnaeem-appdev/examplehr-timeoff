import "../app/globals.css";
import { AppProviders } from "../src/providers/AppProviders";
import { QueryClient } from "@tanstack/react-query";

/** @type {import('@storybook/react').Preview} */
const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: "app",
      values: [
        { name: "app", value: "#fafafa" },
        { name: "dark", value: "#09090b" },
      ],
    },
  },
  decorators: [
    (Story, ctx) => {
      // A fresh QueryClient per story keeps isolation tight.
      const client = new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchInterval: false, staleTime: Infinity },
          mutations: { retry: false },
        },
      });
      // Seed cache when stories request it via parameters.queryCache.
      const seed = ctx.parameters?.queryCache;
      if (seed) {
        Object.entries(seed).forEach(([key, value]) => {
          client.setQueryData(JSON.parse(key), value);
        });
      }
      return (
        <AppProviders client={client}>
          <div className="bg-background text-foreground p-6">
            <Story />
          </div>
        </AppProviders>
      );
    },
  ],
};

export default preview;
