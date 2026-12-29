// Optional P1 Cloudflare Worker for batched zero-PII module completion events.
// Deployed as a Cloudflare Worker route when P1 telemetry is enabled for literaid.pages.dev.

export interface Env {
  DB: D1Database;
}

interface TelemetryEvent {
  eventId?: unknown;
  moduleId?: unknown;
  score?: unknown;
  maxScore?: unknown;
  tsDay?: unknown;
}

const ALLOWED_MODULES = new Set([
  'modul-1-anti-tipu',
  'modul-2-cara-kerja-ai',
  'modul-3-usaha-belajar',
]);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    let body: { events?: unknown };
    try {
      body = (await request.json()) as { events?: unknown };
    } catch {
      return new Response('Bad JSON', { status: 400 });
    }

    if (!Array.isArray(body.events) || body.events.length === 0 || body.events.length > 20) {
      return new Response('Invalid batch', { status: 400 });
    }

    const statements: D1PreparedStatement[] = [];
    for (const raw of body.events as TelemetryEvent[]) {
      const eventId = typeof raw.eventId === 'string' ? raw.eventId.slice(0, 64) : '';
      const moduleId = typeof raw.moduleId === 'string' ? raw.moduleId : '';
      const tsDay = typeof raw.tsDay === 'string' ? raw.tsDay : '';
      const score = Number(raw.score);
      const maxScore = Number(raw.maxScore);

      if (
        !eventId ||
        !ALLOWED_MODULES.has(moduleId) ||
        !DAY_RE.test(tsDay) ||
        !Number.isInteger(score) ||
        !Number.isInteger(maxScore) ||
        score < 0 ||
        maxScore < 0 ||
        score > 10 ||
        maxScore > 10
      ) {
        continue;
      }

      statements.push(
        env.DB.prepare(
          'INSERT OR IGNORE INTO module_completions (event_id, module_id, score, max_score, ts_day) VALUES (?, ?, ?, ?, ?)'
        ).bind(eventId, moduleId, score, maxScore, tsDay)
      );
    }

    if (statements.length === 0) {
      return new Response(null, { status: 204 });
    }

    try {
      await env.DB.batch(statements);
      return new Response(null, { status: 204 });
    } catch {
      // Safe soft-fail (e.g. D1 daily write cap reached); client retains events silently
      return new Response('Deferred', { status: 503 });
    }
  },
};
