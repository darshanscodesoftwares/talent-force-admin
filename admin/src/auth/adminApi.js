import axios from "axios";
import { rewriteDevMedia } from "../devMedia";

const apiBase = import.meta.env.VITE_API_BASE_URL || "";
const apiOrigin = new URL(apiBase || window.location.origin, window.location.origin).origin;
export const adminSessionExpiredEvent = "hireezee:admin-session-expired";

function notifyIfSessionExpired(status, data) {
  if (status === 401 && data?.message === "Admin sign-in required") {
    window.dispatchEvent(new CustomEvent(adminSessionExpiredEvent, { detail: { status } }));
  }
}

axios.interceptors.request.use((config) => {
  if (new URL(config.url, config.baseURL || window.location.origin).origin === apiOrigin) {
    config.withCredentials = true;
    config.headers.delete("Authorization");
  }
  return config;
});

axios.interceptors.response.use((response) => {
  const mediaOrigin = import.meta.env.VITE_DEV_MEDIA_ORIGIN;
  if (mediaOrigin && new URL(response.config.url, response.config.baseURL || window.location.origin).origin === apiOrigin) {
    rewriteDevMedia(response.data, mediaOrigin);
  }
  return response;
}, (error) => {
  const response = error.response;
  if (response?.status === 401 &&
      new URL(error.config.url, error.config.baseURL || window.location.origin).origin === apiOrigin) {
    notifyIfSessionExpired(response.status, response.data);
  }
  return Promise.reject(error);
});

export async function adminFetch(url, options) {
  const sameApi = new URL(url, window.location.origin).origin === apiOrigin;
  const response = await fetch(url, { ...options, credentials: sameApi ? "include" : "omit" });
  if (sameApi && response.status === 401) {
    const data = await response.clone().json().catch(() => null);
    notifyIfSessionExpired(response.status, data);
  }
  return response;
}

export async function adminRequest(path, options = {}) {
  const response = await adminFetch(apiBase + "/api" + path, {
    ...options,
    ...(options.body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(options.body) }),
  });
  if (response.status === 204) return undefined;
  const data = response.headers.get("content-type")?.includes("application/json")
    ? await response.json()
    : null;
  if (!response.ok || !data) {
    const error = new Error(data?.message || `Admin API returned an unexpected response (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data.data;
}
