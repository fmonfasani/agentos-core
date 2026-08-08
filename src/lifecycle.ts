import { Err } from "./errors.js";
import { AssetManifest, HistoryEntry, LIFECYCLE_ORDER, LifecycleStatus } from "./types.js";

export interface LifecycleCheck {
  pass: boolean;
  deterministic?: boolean;
  tests?: { pass: boolean; count?: number };
  reason?: string;
}

export interface TransitionContext {
  by?: string;
  reason?: string;
  check?: LifecycleCheck;
  entryExists?: boolean;
  now?: string;
}

export const VALID_TRANSITIONS: Record<LifecycleStatus, readonly LifecycleStatus[]> = {
  IDEA: ["DESIGN"],
  DESIGN: ["IDEA", "DEV", "ARCHIVED"],
  DEV: ["DESIGN", "QA", "DEPRECATED"],
  QA: ["DEV", "CERTIFIED", "DEPRECATED"],
  CERTIFIED: ["QA", "CANARY", "DEPRECATED"],
  CANARY: ["CERTIFIED", "PRODUCTION", "DEPRECATED"],
  PRODUCTION: ["DEPRECATED"],
  DEPRECATED: ["PRODUCTION", "ARCHIVED"],
  ARCHIVED: [],
};

export function isValidStatus(s: string): s is LifecycleStatus {
  return (LIFECYCLE_ORDER as readonly string[]).includes(s);
}

export function statusIndex(s: LifecycleStatus): number {
  return LIFECYCLE_ORDER.indexOf(s);
}

export function nextStatus(current: LifecycleStatus): LifecycleStatus | null {
  const idx = statusIndex(current);
  return idx >= 0 && idx < LIFECYCLE_ORDER.length - 1 ? LIFECYCLE_ORDER[idx + 1] ?? null : null;
}

export function canTransition(
  from: LifecycleStatus,
  to: LifecycleStatus,
  ctx: TransitionContext = {},
): { ok: boolean; reason: string } {
  if (!isValidStatus(from)) return { ok: false, reason: `invalid status '${from}'` };
  if (!isValidStatus(to)) return { ok: false, reason: `invalid status '${to}'` };
  if (from === to) return { ok: false, reason: "already in target status" };
  if (from === "ARCHIVED") return { ok: false, reason: "ARCHIVED is a terminal state" };

  const allowed = VALID_TRANSITIONS[from];
  if (!allowed.includes(to)) {
    return { ok: false, reason: `no transition ${from} -> ${to} (allowed: ${allowed.join(", ") || "none"})` };
  }

  if (to === "QA" && ctx.entryExists === false) {
    return { ok: false, reason: "cannot enter QA: no executable entry declared" };
  }
  if (to === "CERTIFIED" || to === "PRODUCTION") {
    if (ctx.check?.pass !== true) {
      return { ok: false, reason: `cannot enter ${to}: check did not pass` };
    }
    if (ctx.check.deterministic === false) {
      return { ok: false, reason: `cannot enter ${to}: agent is not deterministic` };
    }
  }
  if (to === "PRODUCTION" && ctx.entryExists === false) {
    return { ok: false, reason: "cannot enter PRODUCTION: no executable entry declared" };
  }
  return { ok: true, reason: "ok" };
}

export function transitionManifest(
  manifest: AssetManifest,
  to: LifecycleStatus,
  ctx: TransitionContext = {},
): AssetManifest {
  const verdict = canTransition(manifest.status, to, ctx);
  if (!verdict.ok) throw Err.guardFailed(verdict.reason);

  const from = manifest.status;
  const entry: HistoryEntry = {
    from,
    to,
    at: ctx.now ?? new Date().toISOString(),
    by: ctx.by ?? "system",
    reason: ctx.reason ?? "",
  };

  const next: AssetManifest = {
    ...manifest,
    status: to,
    updatedAt: ctx.now ?? new Date().toISOString(),
    history: [...manifest.history, entry],
  };

  if (to === "CERTIFIED" && ctx.check) {
    next.testReport = { pass: true, at: next.updatedAt, runs: ctx.check.tests?.count };
    next.deterministic = ctx.check.deterministic !== false;
  }

  return next;
}

export function assertMutableForEditing(manifest: AssetManifest): void {
  if (manifest.status === "PRODUCTION") {
    throw Err.immutable(
      `${manifest.id}@${manifest.version} is in PRODUCTION and cannot be modified. Create a new version.`,
    );
  }
}
