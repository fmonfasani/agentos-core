export const CAPABILITY = {
  orgCreate: "org.create",
  orgRead: "org.read",
  orgUpdate: "org.update",
  workspaceCreate: "workspace.create",
  workspaceRead: "workspace.read",
  workspaceUpdate: "workspace.update",
  missionCreate: "mission.create",
  missionRead: "mission.read",
  missionUpdate: "mission.update",
  objectiveCreate: "objective.create",
  objectiveRead: "objective.read",
  objectiveUpdate: "objective.update",
  taskCreate: "task.create",
  taskRead: "task.read",
  taskUpdate: "task.update",
  taskExecute: "task.execute",
  projectCreate: "project.create",
  projectRead: "project.read",
  projectUpdate: "project.update",
  catalogRead: "catalog.read",
  catalogWrite: "catalog.write",
  catalogPromote: "catalog.promote",
  agentsCreate: "agents.create",
  agentsRun: "agents.run",
  agentsCheck: "agents.check",
  agentsPromote: "agents.promote",
  agentsVersion: "agents.version",
  workflowExecute: "workflow.execute",
  deploy: "deploy",
  knowledgeRead: "knowledge.read",
  knowledgeWrite: "knowledge.write",
  connectorRead: "connector.read",
  connectorWrite: "connector.write",
  modelRead: "model.read",
  modelUpdate: "model.update",
  servicesInvoke: "services.invoke",
  actorsManage: "actors.manage",
  systemAdmin: "system.admin",
} as const;

export type Capability = (typeof CAPABILITY)[keyof typeof CAPABILITY];

export const CAPABILITIES: readonly Capability[] = [
  ...new Set<Capability>(Object.values(CAPABILITY)),
];

export function isCapability(value: unknown): value is Capability {
  return typeof value === "string" && (CAPABILITIES as readonly string[]).includes(value);
}
