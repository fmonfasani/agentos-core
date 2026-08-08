import { Err } from "./errors.js";
import { ASSET_TYPES, AssetManifest, AssetType, HistoryEntry, LifecycleStatus, LIFECYCLE_ORDER } from "./types.js";
import { isValidVersion } from "./versioning.js";

export const SCHEMA_VERSION = "1.0";
export const DEFAULT_NAMESPACE = "agentos";

const TYPE_PLURAL: Record<AssetType, string> = {
  agent: "agents",
  connector: "connectors",
  component: "components",
  architecture: "architectures",
  template: "templates",
  workflow: "workflows",
  knowledge: "knowledge",
  benchmark: "benchmarks",
  documentation: "documentation",
};

export function kebabize(name: string): string {
  return name
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function idFor(namespace: string, type: AssetType, name: string): string {
  return `${namespace}.${TYPE_PLURAL[type]}.${kebabize(name)}`;
}

export function isValidId(id: string): boolean {
  return /^[a-z0-9]+(\.[a-z0-9]+)*\.[a-z0-9-]+$/i.test(id);
}

function isIsoDate(s: string): boolean {
  return typeof s === "string" && !Number.isNaN(Date.parse(s));
}

function validateHistory(history: unknown): string[] {
  const errors: string[] = [];
  if (!Array.isArray(history)) return ["history must be an array"];
  history.forEach((h, i) => {
    const e = h as HistoryEntry;
    if (!e || typeof e !== "object") return errors.push(`history[${i}] must be an object`);
    if (e.from !== null && !isValidStatus(e.from)) errors.push(`history[${i}].from invalid`);
    if (!isValidStatus(e.to)) errors.push(`history[${i}].to invalid`);
    if (!isIsoDate(e.at)) errors.push(`history[${i}].at must be ISO date`);
    if (typeof e.by !== "string" || e.by.length === 0) errors.push(`history[${i}].by required`);
  });
  return errors;
}

function isValidStatus(s: string): s is LifecycleStatus {
  return (LIFECYCLE_ORDER as readonly string[]).includes(s);
}

export function validateManifest(input: unknown): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, errors: ["manifest must be an object"] };
  }
  const m = input as Record<string, unknown>;

  if (m.schemaVersion !== SCHEMA_VERSION) errors.push(`schemaVersion must be "${SCHEMA_VERSION}"`);
  if (typeof m.id !== "string" || !isValidId(m.id)) errors.push("id must be a namespaced string (e.g. agentos.agents.name)");
  if (typeof m.type !== "string" || !(ASSET_TYPES as readonly string[]).includes(m.type)) {
    errors.push(`type must be one of: ${ASSET_TYPES.join(", ")}`);
  }
  if (typeof m.name !== "string" || m.name.length === 0) errors.push("name required");
  if (typeof m.version !== "string" || !isValidVersion(m.version)) errors.push("version must be a valid semver");
  if (typeof m.status !== "string" || !isValidStatus(m.status)) {
    errors.push(`status must be one of: ${LIFECYCLE_ORDER.join(", ")}`);
  }
  if (m.createdAt !== undefined && (typeof m.createdAt !== "string" || !isIsoDate(m.createdAt))) errors.push("createdAt must be ISO date");
  if (m.updatedAt !== undefined && (typeof m.updatedAt !== "string" || !isIsoDate(m.updatedAt))) errors.push("updatedAt must be ISO date");
  if (m.history !== undefined) errors.push(...validateHistory(m.history));
  if (m.entry !== undefined && typeof m.entry !== "string") errors.push("entry must be a string");
  if (m.dependencies !== undefined && (!Array.isArray(m.dependencies) || m.dependencies.some((d) => typeof d !== "string"))) {
    errors.push("dependencies must be an array of strings");
  }

  return { ok: errors.length === 0, errors };
}

export interface CreateManifestInput {
  type: AssetType;
  name: string;
  version?: string;
  namespace?: string;
  status?: LifecycleStatus;
  description?: string;
  entry?: string;
  deterministic?: boolean;
  cognitive?: boolean;
  author?: string;
  license?: string;
  dependencies?: string[];
  metrics?: { hoursSavedPerUse?: number };
  by?: string;
  now?: string;
}

export function createManifest(input: CreateManifestInput): AssetManifest {
  const now = input.now ?? new Date().toISOString();
  const id = idFor(input.namespace ?? DEFAULT_NAMESPACE, input.type, input.name);
  const manifest: AssetManifest = {
    schemaVersion: SCHEMA_VERSION,
    id,
    type: input.type,
    name: kebabize(input.name),
    version: input.version ?? "0.1.0",
    status: input.status ?? "IDEA",
    description: input.description,
    author: input.author,
    license: input.license,
    dependencies: input.dependencies,
    entry: input.entry,
    deterministic: input.deterministic,
    cognitive: input.cognitive,
    metrics:
      input.metrics !== undefined
        ? { hoursSavedPerUse: input.metrics.hoursSavedPerUse ?? 0, reuseCount: 0 }
        : { hoursSavedPerUse: 0, reuseCount: 0 },
    createdAt: now,
    updatedAt: now,
    history: [{ from: null, to: input.status ?? "IDEA", at: now, by: input.by ?? "system", reason: "created" }],
  };

  const verdict = validateManifest(manifest);
  if (!verdict.ok) throw Err.invalidManifest(verdict.errors.join("; "));
  return manifest;
}
