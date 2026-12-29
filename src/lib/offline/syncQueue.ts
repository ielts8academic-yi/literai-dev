// Cross-platform local progress + optional P1 anonymous telemetry queue (Android + iOS Safari).
// Never relies on Service Worker Background Sync (unsupported on iOS Safari).
import { get, set } from 'idb-keyval';

const PROGRESS_KEY = 'warga_melek_ai_progress_v1';
const QUEUE_KEY = 'anon_telemetry_queue_v1';

// Empty by default on P0 static hosting so DevTools shows ZERO 404 requests.
// Set PUBLIC_TELEMETRY_ENDPOINT=/api/telemetry when deploying the optional P1 Worker + D1.
const TELEMETRY_ENDPOINT =
  (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_TELEMETRY_ENDPOINT) || '';

export interface ModuleCompletionRecord {
  score: number;
  maxScore: number;
  completedAtIso: string;
}

export interface PendingTelemetryItem {
  eventId: string;
  moduleId: string;
  score: number;
  maxScore: number;
  tsDay: string;
}

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export async function saveLocalCompletion(
  moduleId: string,
  score: number,
  maxScore: number
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const progress = (await get<Record<string, ModuleCompletionRecord>>(PROGRESS_KEY)) ?? {};
    progress[moduleId] = {
      score,
      maxScore,
      completedAtIso: new Date().toISOString(),
    };
    await set(PROGRESS_KEY, progress);
  } catch {
    // IndexedDB can be restricted inside some private WebViews; fail silently.
  }
  await enqueueAnonCompletion(moduleId, score, maxScore);
}

export async function getLocalProgress(): Promise<Record<string, ModuleCompletionRecord>> {
  if (typeof window === 'undefined') return {};
  try {
    return (await get<Record<string, ModuleCompletionRecord>>(PROGRESS_KEY)) ?? {};
  } catch {
    return {};
  }
}

export async function enqueueAnonCompletion(
  moduleId: string,
  score: number,
  maxScore: number
): Promise<void> {
  if (typeof window === 'undefined' || !TELEMETRY_ENDPOINT) return;
  try {
    const current = (await get<PendingTelemetryItem[]>(QUEUE_KEY)) ?? [];
    current.push({
      eventId: makeUuid(),
      moduleId,
      score,
      maxScore,
      tsDay: new Date().toISOString().slice(0, 10),
    });
    await set(QUEUE_KEY, current);
    void flushQueueIfOnline();
  } catch {
    // Retain silently on storage error
  }
}

export async function flushQueueIfOnline(
  endpoint = TELEMETRY_ENDPOINT
): Promise<void> {
  if (typeof window === 'undefined' || !endpoint || !navigator.onLine) return;
  try {
    const queued = (await get<PendingTelemetryItem[]>(QUEUE_KEY)) ?? [];
    if (queued.length === 0) return;
    const payload = JSON.stringify({ events: queued });
    const blob = new Blob([payload], { type: 'application/json' });
    const sent = navigator.sendBeacon?.(endpoint, blob);
    if (sent) {
      await set(QUEUE_KEY, []);
    }
  } catch {
    // Keep queued events silently for the next open/online event
  }
}

export function attachUniversalSyncListeners(): () => void {
  if (typeof window === 'undefined' || !TELEMETRY_ENDPOINT) return () => {};
  const onOnline = () => {
    void flushQueueIfOnline();
  };
  void flushQueueIfOnline();
  window.addEventListener('online', onOnline);
  return () => window.removeEventListener('online', onOnline);
}
