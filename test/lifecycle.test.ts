import { describe, expect, it } from "vitest";
import {
  LIFECYCLE_ORDER,
  canTransition,
  nextStatus,
  transitionManifest,
  createManifest,
  assertMutableForEditing,
  Err,
} from "@agentos/core";

const agent = () =>
  createManifest({
    type: "agent",
    name: "sample",
    description: "test",
    entry: "dist/index.js",
    by: "test",
  });

describe("lifecycle state machine", () => {
  it("walks the canonical lifecycle with a passing check", () => {
    let m = agent();
    expect(m.status).toBe("IDEA");
    m = transitionManifest(m, "DESIGN", { by: "t", reason: "designed" });
    m = transitionManifest(m, "DEV", { by: "t", entryExists: true });
    m = transitionManifest(m, "QA", { by: "t", entryExists: true });
    m = transitionManifest(m, "CERTIFIED", { by: "t", check: { pass: true, deterministic: true } });
    m = transitionManifest(m, "CANARY", { by: "t" });
    m = transitionManifest(m, "PRODUCTION", { by: "t", check: { pass: true, deterministic: true }, entryExists: true });
    expect(m.status).toBe("PRODUCTION");
    expect(m.testReport?.pass).toBe(true);
  });

  it("rejects QA -> CERTIFIED without a passing check", () => {
    let m = agent();
    m = transitionManifest(m, "DESIGN", { by: "t" });
    m = transitionManifest(m, "DEV", { by: "t", entryExists: true });
    m = transitionManifest(m, "QA", { by: "t", entryExists: true });
    expect(() => transitionManifest(m, "CERTIFIED", { by: "t" })).toThrowError();
  });

  it("exposes canTransition with reason", () => {
    const v = canTransition("IDEA", "PRODUCTION");
    expect(v.ok).toBe(false);
    expect(v.reason).toMatch(/no transition/);
    expect(canTransition("ARCHIVED", "IDEA").ok).toBe(false);
  });

  it("terminal ARCHIVED", () => {
    let m = agent();
    m = transitionManifest(m, "DESIGN", { by: "t" });
    m = transitionManifest(m, "ARCHIVED", { by: "t", reason: "obsolete" });
    expect(() => transitionManifest(m, "IDEA", { by: "t" })).toThrowError();
  });

  it("records history entries", () => {
    let m = agent();
    m = transitionManifest(m, "DESIGN", { by: "human", reason: "approved" });
    expect(m.history).toHaveLength(2);
    expect(m.history[1]).toMatchObject({ from: "IDEA", to: "DESIGN", by: "human", reason: "approved" });
  });

  it("PRODUCTION is immutable", () => {
    let m = agent();
    for (const to of ["DESIGN", "DEV", "QA", "CERTIFIED", "CANARY", "PRODUCTION"]) {
      m = transitionManifest(m, to, {
        by: "t",
        entryExists: true,
        check: { pass: true, deterministic: true },
      });
    }
    expect(() => assertMutableForEditing(m)).toThrowError(/cannot be modified/);
  });

  it("nextStatus follows canonical order", () => {
    expect(nextStatus("IDEA")).toBe("DESIGN");
    expect(nextStatus("PRODUCTION")).toBe("DEPRECATED");
    expect(nextStatus("ARCHIVED")).toBeNull();
  });

  it("canonical order is complete and ordered", () => {
    expect(LIFECYCLE_ORDER).toEqual([
      "IDEA", "DESIGN", "DEV", "QA", "CERTIFIED", "CANARY", "PRODUCTION", "DEPRECATED", "ARCHIVED",
    ]);
  });
});
