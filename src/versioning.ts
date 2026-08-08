import { Err } from "./errors.js";

export interface SemVer {
  major: number;
  minor: number;
  patch: number;
  prerelease?: string;
}

export function parseVersion(v: string): SemVer {
  if (typeof v !== "string" || v.length === 0) {
    throw Err.invalidVersion(`invalid semver string: ${JSON.stringify(v)}`);
  }
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-.]+))?$/.exec(v.trim());
  if (!match) {
    throw Err.invalidVersion(`invalid semver string: ${JSON.stringify(v)}`);
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4],
  };
}

export function isValidVersion(v: string): boolean {
  try {
    parseVersion(v);
    return true;
  } catch {
    return false;
  }
}

export function formatVersion(sem: SemVer): string {
  return sem.prerelease ? `${sem.major}.${sem.minor}.${sem.patch}-${sem.prerelease}` : `${sem.major}.${sem.minor}.${sem.patch}`;
}

export function compareVersions(a: string, b: string): number {
  const av = parseVersion(a);
  const bv = parseVersion(b);
  for (const key of ["major", "minor", "patch"] as const) {
    if (av[key] !== bv[key]) return av[key] - bv[key];
  }
  if (av.prerelease === undefined && bv.prerelease === undefined) return 0;
  if (av.prerelease === undefined) return 1;
  if (bv.prerelease === undefined) return -1;
  return av.prerelease < bv.prerelease ? -1 : av.prerelease > bv.prerelease ? 1 : 0;
}

export type BumpKind = "major" | "minor" | "patch";

export function bumpVersion(v: string, kind: BumpKind): string {
  const sem = parseVersion(v);
  const next: SemVer = { major: sem.major, minor: sem.minor, patch: sem.patch };
  if (kind === "major") {
    next.major += 1;
    next.minor = 0;
    next.patch = 0;
  } else if (kind === "minor") {
    next.minor += 1;
    next.patch = 0;
  } else {
    next.patch += 1;
  }
  return formatVersion(next);
}

export function nextVersion(v: string): string {
  return bumpVersion(v, "minor");
}

export function isVersionHigher(a: string, b: string): boolean {
  return compareVersions(a, b) > 0;
}
