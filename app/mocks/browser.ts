import axios from "axios";
import { setupWorker } from "msw/browser";
import axiosInstance from "~/lib/config/axios";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);

const REPLY_TIMEOUT_MS = 1000;
let waking: Promise<void> | null = null;

/**
 * Browsers stop an idle service worker, and MSW's worker then forgets this page
 * and lets requests through to the dev server (404). Re-register before each one.
 */
function wakeWorker(): Promise<void> {
  const controller = navigator.serviceWorker.controller;
  if (!controller) return Promise.resolve();
  waking ??= new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      navigator.serviceWorker.removeEventListener("message", onMessage);
      waking = null;
      resolve();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "MOCKING_ENABLED") finish();
    };
    const timer = setTimeout(finish, REPLY_TIMEOUT_MS);
    navigator.serviceWorker.addEventListener("message", onMessage);
    controller.postMessage("MOCK_ACTIVATE");
  });
  return waking;
}

export function keepWorkerAwake(): void {
  for (const client of [axios, axiosInstance]) {
    client.interceptors.request.use(async (config) => {
      await wakeWorker();
      return config;
    });
  }
}
