import Constants from "expo-constants";
import { getDeviceId } from "./deviceId";

/**
 * The FastAPI backend is an optional best-effort sync target, never a
 * requirement — the local SQLite db (see src/db) is the real source of
 * truth. Configure via app.json's expo.extra.apiBaseUrl; empty means the
 * app runs fully offline, which is also the shipped default.
 */
const BASE_URL = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)
  ?.apiBaseUrl?.trim() ?? "";

export function isBackendConfigured(): boolean {
  return BASE_URL.length > 0;
}

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Query = Record<string, string | number | boolean | undefined>;

function buildUrl(path: string, query?: Query): string {
  const url = new URL(path.replace(/^\//, ""), BASE_URL + "/");
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  options?: { query?: Query; body?: unknown }
): Promise<T> {
  if (!isBackendConfigured()) {
    throw new ApiError("Backend not configured — running offline.");
  }

  const deviceId = await getDeviceId();
  const url = buildUrl(path, options?.query);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Device-Id": deviceId,
      },
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    throw new ApiError("Could not reach the server. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.detail) detail = typeof data.detail === "string" ? data.detail : detail;
    } catch {
      // ignore body-parse failure, keep default message
    }
    throw new ApiError(detail, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>("GET", path, { query }),
  post: <T>(path: string, body?: unknown, query?: Query) =>
    request<T>("POST", path, { body, query }),
  put: <T>(path: string, body?: unknown, query?: Query) =>
    request<T>("PUT", path, { body, query }),
  delete: <T>(path: string, query?: Query) => request<T>("DELETE", path, { query }),
};
