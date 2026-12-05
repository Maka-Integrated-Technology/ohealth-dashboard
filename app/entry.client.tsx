import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

async function enableMocking() {
  // Only runs in the browser, never on the server
  // Preview builds have no backend deployment. Keep the browser flow usable
  // there when no API origin is configured, while production builds with an
  // explicit API origin continue to use the real service.
  const shouldMock =
    import.meta.env.DEV ||
    import.meta.env.VITE_ENABLE_MSW === "true" ||
    !import.meta.env.VITE_API_BASE_URL ||
    (typeof window !== "undefined" &&
      window.location.hostname.endsWith(".pages.dev"));
  if (shouldMock) {
    const { worker } = await import("./mocks/browser");
    await worker.start({ onUnhandledRequest: "bypass" });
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
