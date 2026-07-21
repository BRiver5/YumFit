/**
 * Best-effort mirror to the optional FastAPI backend (see src/api/client.ts).
 * The local SQLite db is always the source of truth; nothing here may ever
 * block the UI or surface an error — every call swallows its own failures.
 */
import { api, isBackendConfigured } from "../api/client";
import type { DailyMetricUpdate, DeviceUpdate, LogEntry } from "../api/types";

function fireAndForget(fn: () => Promise<unknown>): void {
  if (!isBackendConfigured()) return;
  fn().catch(() => {
    // Intentionally ignored — offline/unreachable backend is expected.
  });
}

export const optionalSync = {
  pushLog: (entry: LogEntry) =>
    fireAndForget(() => api.post("/logs", { food_id: entry.food_id, quantity: entry.quantity })),
  deleteLog: (id: number) => fireAndForget(() => api.delete(`/logs/${id}`)),
  pushMetric: (payload: DailyMetricUpdate, date: string) =>
    fireAndForget(() => api.put("/metrics", payload, { date })),
  pushDevice: (payload: DeviceUpdate) => fireAndForget(() => api.put("/device", payload)),
};
