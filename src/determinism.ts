import { createHash } from "node:crypto";

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    if (typeof value === "number" && !Number.isFinite(value)) {
      return JSON.stringify(value === Infinity ? "Infinity" : value === -Infinity ? "-Infinity" : "NaN");
    }
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(",")}}`;
}

export function fingerprint(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

export function fingerprintsEqual(a: unknown, b: unknown): boolean {
  return fingerprint(a) === fingerprint(b);
}

export interface DeterminismReport {
  ok: boolean;
  runs: number;
  fingerprints: string[];
  identical: boolean;
  distinct: string[];
}

export async function determinismReport(
  fn: () => Promise<unknown>,
  runs = 3,
): Promise<DeterminismReport> {
  if (runs < 2) runs = 2;
  const fingerprints: string[] = [];
  for (let i = 0; i < runs; i += 1) {
    const output = await fn();
    fingerprints.push(fingerprint(output));
  }
  const distinct = [...new Set(fingerprints)];
  return {
    ok: distinct.length === 1,
    runs,
    fingerprints,
    identical: distinct.length === 1,
    distinct,
  };
}
