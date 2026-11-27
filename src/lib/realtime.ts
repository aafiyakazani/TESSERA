import { EventEmitter } from "node:events";

/**
 * In-process publish/subscribe for live project updates, plus who is online.
 * It lives in this server process, so it is real-time for everyone connected to the same server.
 * Running several instances needs a shared bus (Redis pub/sub); the clients also poll as a safety net.
 */
export type LiveEvent = { type: "board"; by: string } | { type: "presence"; online: string[] };

class Hub {
  private ee = new EventEmitter();
  private present = new Map<string, Map<string, number>>(); // projectId -> userId -> open connections
  constructor() { this.ee.setMaxListeners(0); }

  publish(projectId: string, ev: LiveEvent) { this.ee.emit(projectId, ev); }
  subscribe(projectId: string, fn: (e: LiveEvent) => void) { this.ee.on(projectId, fn); return () => { this.ee.off(projectId, fn); }; }

  online(projectId: string): string[] { return [...(this.present.get(projectId)?.keys() ?? [])]; }
  join(projectId: string, userId: string) {
    const m = this.present.get(projectId) ?? new Map<string, number>();
    m.set(userId, (m.get(userId) ?? 0) + 1);
    this.present.set(projectId, m);
    this.publish(projectId, { type: "presence", online: this.online(projectId) });
  }
  leave(projectId: string, userId: string) {
    const m = this.present.get(projectId);
    if (!m) return;
    const n = (m.get(userId) ?? 1) - 1;
    if (n <= 0) m.delete(userId); else m.set(userId, n);
    if (m.size === 0) this.present.delete(projectId);
    this.publish(projectId, { type: "presence", online: this.online(projectId) });
  }
}

const g = globalThis as unknown as { __tesseraHub?: Hub };
export const hub = g.__tesseraHub ?? (g.__tesseraHub = new Hub());
