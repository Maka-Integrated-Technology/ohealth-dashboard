import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import axiosRetry from "axios-retry";
import {
  clearSession,
  getAccessToken,
  setAccessToken,
} from "~/lib/auth/session";
import { ENV_CONFIG } from "~/lib/utils/constants";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Set when a 401 means a wrong password or code, not an expired session. */
    skipAuthRefresh?: boolean;
  }
}

const BROWSER_CLIENT_HEADER = "X-OHealth-Client";
const REFRESH_PATH = "/api/auth/browser/refresh";
const LOGOUT_PATH = "/api/auth/browser/logout";

const axiosInstance = axios.create({
  baseURL: ENV_CONFIG.apiBaseUrl ?? "",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    [BROWSER_CLIENT_HEADER]: "browser",
  },
  timeout: 10000,
});

axiosRetry(axiosInstance, {
  retries: 2,
  retryDelay: axiosRetry.exponentialDelay,
  // Repeating a POST could create a second account or use up a one-time code.
  retryCondition: axiosRetry.isIdempotentRequestError,
});

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken();
  // Sign-out is authorised by the cookie alone; the API rejects a token there.
  if (token && config.url !== LOGOUT_PATH)
    config.headers.set("Authorization", `Bearer ${token}`);
  config.headers.set(BROWSER_CLIENT_HEADER, "browser");
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  try {
    const response = await axios.post(
      `${ENV_CONFIG.apiBaseUrl ?? ""}${REFRESH_PATH}`,
      undefined,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          [BROWSER_CLIENT_HEADER]: "browser",
        },
        timeout: 10000,
      }
    );
    const payload = response.data?.data ?? response.data;
    const token = payload?.access_token;
    if (typeof token !== "string" || token.length === 0) return null;
    setAccessToken(token);
    return token;
  } catch {
    return null;
  }
}

function handleAuthFailure(): void {
  clearSession();
  if (
    typeof window !== "undefined" &&
    ![
      "/login",
      "/sign-up",
      "/verify-email",
      "/mfa",
      "/forgot-password",
      "/reset-password",
    ].some((path) => window.location.pathname.startsWith(path))
  ) {
    window.location.assign("/login");
  }
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !original ||
      original.skipAuthRefresh ||
      original.url?.includes(REFRESH_PATH)
    ) {
      return Promise.reject(error);
    }
    if (original._retry) {
      handleAuthFailure();
      return Promise.reject(error);
    }

    original._retry = true;
    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
    const token = await refreshPromise;
    if (!token) {
      handleAuthFailure();
      return Promise.reject(error);
    }

    original.headers.set("Authorization", `Bearer ${token}`);
    return axiosInstance(original);
  }
);

export default axiosInstance;
