import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/index.css";
import App from "@/App";
// Shared navigation is loaded after route styles.
import "@/guideSystem.css";
import "@/components/unifiedNavigation.css";
import "@/glassSurfaces.css";
import "@/visualContrast.css";
import "@/designRules.css";
import "@/glassMaterials.css";
import "@/glassComponents.css";
import "@/liquidGlassUI.css";
import "@/cinematicRebuild.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
