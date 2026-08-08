import { describe, expect, it } from "vitest";
import {
  domainId,
  isValidDomainId,
  slugify,
  Organization,
  Workspace,
  Mission,
  Objective,
  Task,
  Project,
  TASK_EXECUTOR_TYPES,
} from "@agentos/core";

describe("domain", () => {
  it("slugifies names deterministically", () => {
    expect(slugify("Construir AgentOS")).toBe("construir-agentos");
    expect(slugify("  Mixed Case Name ")).toBe("mixed-case-name");
    expect(slugify("a--b")).toBe("a-b");
  });

  it("builds namespaced domain ids", () => {
    expect(domainId("org", "Fmonfasani")).toBe("org.fmonfasani");
    expect(domainId("workspace", "SAP Office")).toBe("workspace.sap-office");
    expect(domainId("project", "SkillOS")).toBe("project.skillos");
    expect(domainId("mission", "Lanzar SkillOS")).toBe("mission.lanzar-skillos");
    expect(domainId("objective", "Soporte multi-org")).toBe("objective.soporte-multi-org");
    expect(domainId("task", "Migrar CI a GitHub Actions")).toBe("task.migrar-ci-a-github-actions");
  });

  it("rejects names that produce invalid slugs", () => {
    expect(() => domainId("task", "!!!")).toThrow(/invalid domain name/);
    expect(() => domainId("task", "  - ")).toThrow(/invalid domain name/);
  });

  it("validates ids per namespace", () => {
    expect(isValidDomainId("org.fmonfasani", "org")).toBe(true);
    expect(isValidDomainId("workspace.sap", "workspace")).toBe(true);
    expect(isValidDomainId("org.fmonfasani", "workspace")).toBe(false);
    expect(isValidDomainId("bad id", "org")).toBe(false);
  });

  it("models the Mission -> Objective -> Task hierarchy", () => {
    const mission: Mission = {
      id: domainId("mission", "Construir AgentOS"),
      workspaceId: domainId("workspace", "The Office"),
      name: "Construir AgentOS",
      status: "active",
      objectiveIds: [domainId("objective", "Core headless")],
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    const objective: Objective = {
      id: mission.objectiveIds[0],
      missionId: mission.id,
      name: "Core headless",
      measure: "0 interfaces con logica de negocio",
      status: "in_progress",
      taskIds: [domainId("task", "Definir capabilities")],
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    const task: Task = {
      id: objective.taskIds[0],
      objectiveId: objective.id,
      title: "Definir capabilities",
      status: "in_progress",
      executedBy: "agent",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    expect(mission.objectiveIds).toContain(objective.id);
    expect(objective.taskIds).toContain(task.id);
    expect(TASK_EXECUTOR_TYPES).toContain(task.executedBy);
  });

  it("models the Organization -> Workspace -> Project chain", () => {
    const org: Organization = {
      id: domainId("org", "Fmonfasani"),
      name: "Fmonfasani",
      status: "active",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    const workspace: Workspace = {
      id: domainId("workspace", "SAP Office"),
      organizationId: org.id,
      name: "SAP Office",
      status: "active",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    const project: Project = {
      id: domainId("project", "Devps"),
      workspaceId: workspace.id,
      name: "Devps",
      status: "idea",
      objectiveIds: [],
      requirements: ["Sincronizacion SAP", "Notificaciones"],
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    expect(project.workspaceId).toBe(workspace.id);
    expect(workspace.organizationId).toBe(org.id);
    expect(project.producedAssets).toBeUndefined();
  });
});
