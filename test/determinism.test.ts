import { describe, expect, it } from "vitest";
import {
  bumpVersion,
  compareVersions,
  isValidVersion,
  parseVersion,
  stableStringify,
  fingerprint,
  fingerprintsEqual,
  determinismReport,
} from "@agentos/core";

describe("versioning", () => {
  it("parses and compares semver", () => {
    expect(parseVersion("1.2.3")).toEqual({ major: 1, minor: 2, patch: 3 });
    expect(compareVersions("1.2.3", "1.2.4")).toBeLessThan(0);
    expect(compareVersions("2.0.0", "1.9.9")).toBeGreaterThan(0);
    expect(compareVersions("1.0.0", "1.0.0")).toBe(0);
    expect(compareVersions("1.0.0-rc.1", "1.0.0")).toBeLessThan(0);
  });

  it("bumps major/minor/patch", () => {
    expect(bumpVersion("1.2.3", "major")).toBe("2.0.0");
    expect(bumpVersion("1.2.3", "minor")).toBe("1.3.0");
    expect(bumpVersion("1.2.3", "patch")).toBe("1.2.4");
  });

  it("rejects invalid versions", () => {
    expect(isValidVersion("1.2")).toBe(false);
    expect(isValidVersion("abc")).toBe(false);
    expect(isValidVersion("1.2.3")).toBe(true);
    expect(() => parseVersion("")).toThrowError();
  });
});

describe("determinism", () => {
  it("stableStringify sorts keys", () => {
    expect(stableStringify({ b: 1, a: 2 })).toBe(stableStringify({ a: 2, b: 1 }));
  });

  it("fingerprint is stable and sensitive", () => {
    const f1 = fingerprint({ a: [1, 2], b: { c: "x" } });
    const f2 = fingerprint({ b: { c: "x" }, a: [1, 2] });
    expect(f1).toBe(f2);
    expect(fingerprint({ a: 1 })).not.toBe(fingerprint({ a: 2 }));
    expect(f1).toMatch(/^[0-9a-f]{64}$/);
  });

  it("fingerprintsEqual", () => {
    expect(fingerprintsEqual({ x: 1 }, { x: 1 })).toBe(true);
    expect(fingerprintsEqual({ x: 1 }, { x: 2 })).toBe(false);
  });

  it("determinismReport detects nondeterministic functions", async () => {
    const det = await determinismReport(async () => ({ value: 42 }), 3);
    expect(det.ok).toBe(true);
    expect(det.identical).toBe(true);

    const nonDet = await determinismReport(async () => ({ value: Math.random() }), 3);
    expect(nonDet.identical).toBe(false);
  });
});
