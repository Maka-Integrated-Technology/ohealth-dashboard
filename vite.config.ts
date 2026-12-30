import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";

const SECURE_COOKIE = "__Host-ohealth_refresh";
const LOCAL_COOKIE = "ohealth_refresh_dev";

/**
 * Forwards /api to the API. Browsers refuse `__Host-` cookies on
 * http://localhost, so the session cookie is renamed here, in dev only.
 */
function apiProxy(target: string): ProxyOptions {
  return {
    target,
    changeOrigin: true,
    configure: (proxy) => {
      if (!target.startsWith("https:")) return;
      proxy.on("proxyReq", (request, { headers }) => {
        if (headers.cookie)
          request.setHeader(
            "cookie",
            headers.cookie.replace(`${LOCAL_COOKIE}=`, `${SECURE_COOKIE}=`)
          );
      });
      proxy.on("proxyRes", ({ headers }) => {
        if (!headers["set-cookie"]) return;
        headers["set-cookie"] = headers["set-cookie"].map((cookie) =>
          cookie.startsWith(`${SECURE_COOKIE}=`)
            ? cookie
                .replace(SECURE_COOKIE, LOCAL_COOKIE)
                .replace(/;\s*Secure/i, "")
            : cookie
        );
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const apiOrigin = loadEnv(mode, process.cwd()).VITE_API_BASE_URL;

  return {
    plugins: [tailwindcss(), reactRouter()],
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      proxy: apiOrigin ? { "/api": apiProxy(apiOrigin) } : undefined,
    },
  };
});
