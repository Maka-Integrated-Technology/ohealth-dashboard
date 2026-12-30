export const ENV_CONFIG = {
  // In dev, requests stay on this origin and vite.config.ts forwards them.
  apiBaseUrl: import.meta.env?.DEV ? "" : import.meta.env?.VITE_API_BASE_URL,
  googleClientId: import.meta.env?.VITE_GOOGLE_CLIENT_ID,
};

export const BREAKPOINT_1024 = 1024;
export const BREAKPOINT_768 = 768;
export const BREAKPOINT_545 = 545;
