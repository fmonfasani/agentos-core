export const LIFECYCLE_ORDER = [
  "IDEA",
  "DESIGN",
  "DEV",
  "QA",
  "CERTIFIED",
  "CANARY",
  "PRODUCTION",
  "DEPRECATED",
  "ARCHIVED",
] as const;

export type LifecycleStatus = (typeof LIFECYCLE_ORDER)[number];

export const ASSET_TYPES = [
  "agent",
  "connector",
  "component",
  "architecture",
  "template",
  "workflow",
  "knowledge",
  "benchmark",
  "documentation",
] as const;

export type AssetType = (typeof ASSET_TYPES)[number];

export interface HistoryEntry {
  from: LifecycleStatus | null;
  to: LifecycleStatus;
  at: string;
  by: string;
  reason: string;
}

export interface AssetMetrics {
  hoursSavedPerUse: number;
  reuseCount: number;
  avgRunMs?: number;
}

export interface TestReport {
  pass: boolean;
  at: string;
  tests?: number;
  runs?: number;
}

export interface AssetManifest {
  schemaVersion: string;
  id: string;
  type: AssetType;
  name: string;
  version: string;
  status: LifecycleStatus;
  description?: string;
  author?: string;
  license?: string;
  dependencies?: string[];
  entry?: string;
  deterministic?: boolean;
  cognitive?: boolean;
  metrics?: AssetMetrics;
  testReport?: TestReport;
  benchmarkRef?: string;
  createdAt: string;
  updatedAt: string;
  history: HistoryEntry[];
  metadata?: Record<string, unknown>;
}

export interface AgentRunContext {
  inputs: Record<string, unknown>;
  workspace: string;
  env: Record<string, string>;
  logger: { info: (m: string) => void; warn: (m: string) => void; error: (m: string) => void };
}

export interface AgentRunResult {
  status: "ok" | "error";
  outputs: Record<string, unknown>;
  artifacts?: string[];
  changedFiles?: string[];
  errors?: string[];
}

export type DeterministicAgent = (ctx: AgentRunContext) => Promise<AgentRunResult>;

export interface WorkflowStep {
  name: string;
  agent?: string;
  command?: string;
  module?: string;
  cognitive?: boolean;
  input?: Record<string, unknown>;
  env?: Record<string, string>;
  onFailure?: "fail" | "continue";
  retries?: number;
  if?: string;
}

export interface WorkflowManifest {
  schemaVersion: string;
  id: string;
  version: string;
  status: LifecycleStatus;
  type: "workflow";
  name: string;
  description?: string;
  steps: WorkflowStep[];
  history: HistoryEntry[];
  createdAt: string;
  updatedAt: string;
}
