import { describe, expect, it } from "vitest";
import {
  CAPABILITY,
  CAPABILITIES,
  Capability,
  isCapability,
} from "@agentos/core";

describe("capabilities", () => {
  it("exposes the canonical catalog with unique values", () => {
    const values = Object.values(CAPABILITY);
    expect(values.length).toBeGreaterThan(30);
    expect(new Set(values).size).toBe(values.length);
  });

  it("covers the doc-03 domain capabilities", () => {
    expect(CAPABILITY.projectCreate).toBe("project.create");
    expect(CAPABILITY.deploy).toBe("deploy");
    expect(CAPABILITY.workflowExecute).toBe("workflow.execute");
    expect(CAPABILITY.agentsCreate).toBe("agents.create");
  });

  it("keeps the legacy platform capabilities stable", () => {
    expect(CAPABILITY.catalogRead).toBe("catalog.read");
    expect(CAPABILITY.catalogWrite).toBe("catalog.write");
    expect(CAPABILITY.agentsRun).toBe("agents.run");
    expect(CAPABILITY.servicesInvoke).toBe("services.invoke");
    expect(CAPABILITY.systemAdmin).toBe("system.admin");
  });

  it("every capability follows the domain[.action] pattern", () => {
    for (const value of Object.values(CAPABILITY)) {
      expect(value).toMatch(/^[a-z]+(\.[a-z]+)*$/);
    }
  });

  it("CAPABILITIES and isCapability agree with the catalog", () => {
    expect(CAPABILITIES).toHaveLength(Object.values(CAPABILITY).length);
    for (const cap of Object.values(CAPABILITY)) {
      expect(isCapability(cap)).toBe(true);
    }
    expect(isCapability("nope.nope")).toBe(false);
    const typed: Capability = CAPABILITY.taskExecute;
    expect(typed).toBe("task.execute");
  });
});
