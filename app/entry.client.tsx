import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

const shouldMock =
  import.meta.env.VITE_ENABLE_MSW === "true" ||
  (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW !== "false") ||
  // Cloudflare Pages previews have no backend. A missing API origin must never
  // enable mocks on its own: a misconfigured production build would then accept
  // any login.
  window.location.hostname.endsWith(".pages.dev");

async function enableMocking() {
  if (!shouldMock) return;
  try {
    const { keepWorkerAwake, worker } = await import("./mocks/browser");
    await worker.start({ onUnhandledRequest: "bypass" });
    keepWorkerAwake();
  } catch (error) {
    // Render anyway: a browser that blocks service workers would otherwise be
    // left on a blank page.
    console.error("Mock API unavailable; requests will not be mocked.", error);
  }
}

// Start MSW first, then hydrate the app. This ensures that any requests made during hydration are intercepted by MSW.
enableMocking().then(() => {
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <HydratedRouter />
      </StrictMode>
    );
  });
});
