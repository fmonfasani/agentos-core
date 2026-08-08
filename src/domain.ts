import { Err } from "./errors.js";

export type OrganizationId = `org.${string}`;
export type WorkspaceId = `workspace.${string}`;
export type ProjectId = `project.${string}`;
export type MissionId = `mission.${string}`;
export type ObjectiveId = `objective.${string}`;
export type TaskId = `task.${string}`;

export const ORGANIZATION_STATUSES = ["active", "suspended", "archived"] as const;
export type OrganizationStatus = (typeof ORGANIZATION_STATUSES)[number];

export const WORKSPACE_STATUSES = ["active", "archived"] as const;
export type WorkspaceStatus = (typeof WORKSPACE_STATUSES)[number];

export const PROJECT_STATUSES = ["idea", "active", "paused", "completed", "cancelled"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const MISSION_STATUSES = ["active", "completed", "cancelled"] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];

export const OBJECTIVE_STATUSES = ["planned", "in_progress", "completed", "cancelled"] as const;
export type ObjectiveStatus = (typeof OBJECTIVE_STATUSES)[number];

export const TASK_STATUSES = ["pending", "in_progress", "completed", "blocked", "cancelled"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_EXECUTOR_TYPES = ["human", "agent", "system"] as const;
export type TaskExecutorType = (typeof TASK_EXECUTOR_TYPES)[number];

export interface Organization {
  id: OrganizationId;
  name: string;
  description?: string;
  status: OrganizationStatus;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface Workspace {
  id: WorkspaceId;
  organizationId?: OrganizationId;
  name: string;
  description?: string;
  status: WorkspaceStatus;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface Mission {
  id: MissionId;
  workspaceId: WorkspaceId;
  name: string;
  description?: string;
  status: MissionStatus;
  objectiveIds: ObjectiveId[];
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface Objective {
  id: ObjectiveId;
  missionId?: MissionId;
  projectId?: ProjectId;
  name: string;
  description?: string;
  /** Como se mide el resultado (KPI). */
  measure?: string;
  status: ObjectiveStatus;
  taskIds: TaskId[];
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface Task {
  id: TaskId;
  objectiveId?: ObjectiveId;
  projectId?: ProjectId;
  title: string;
  description?: string;
  status: TaskStatus;
  /** Actor asignado (agentos.actors.*). */
  assignedTo?: string;
  executedBy?: TaskExecutorType;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface Project {
  id: ProjectId;
  workspaceId: WorkspaceId;
  name: string;
  description?: string;
  status: ProjectStatus;
  objectiveIds: ObjectiveId[];
  requirements?: string[];
  producedAssets?: string[];
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function domainId(prefix: string, name: string): string {
  const slug = slugify(name);
  if (!/^[a-z0-9][a-z0-9.-]*$/.test(slug)) {
    throw Err.invalidManifest(`invalid domain name: ${name}`);
  }
  return `${prefix}.${slug}`;
}

export function isValidDomainId(id: string, prefix: string): boolean {
  return new RegExp(`^${prefix}\\.[a-z0-9][a-z0-9.-]*$`).test(id);
}
