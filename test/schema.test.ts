import { describe, expect, it } from "vitest";
import {
  createManifest,
  validateManifest,
  idFor,
  kebabize,
  isValidId,
  ASSET_TYPES,
} from "@agentos/core";

describe("schema", () => {
  it("creates a valid manifest for every asset type", () => {
    for (const type of ASSET_TYPES) {
      const m = createManifest({ type, name: "My Component", by: "test" });
      const v = validateManifest(m);
      expect(v.ok, v.errors.join("; ")).toBe(true);
      expect(m.status).toBe("IDEA");
      expect(m.version).toBe("0.1.0");
      expect(m.history).toHaveLength(1);
    }
  });

  it("generates canonical ids", () => {
    expect(idFor("agentos", "agent", "scaffold-project")).toBe("agentos.agents.scaffold-project");
    expect(idFor("agentos", "template", "node-api")).toBe("agentos.templates.node-api");
    expect(kebabize("My CoolAgent")).toBe("my-cool-agent");
    expect(kebabize("  spaced  name ")).toBe("spaced-name");
  });

  it("rejects malformed manifests", () => {
    const bad = { schemaVersion: "9.9", id: "no spaces!", type: "nope", name: 42, version: "x", status: "FLYING" };
    const v = validateManifest(bad);
    expect(v.ok).toBe(false);
    expect(v.errors.length).toBeGreaterThan(3);
  });

  it("validates ids", () => {
    expect(isValidId("agentos.agents.scaffold-project")).toBe(true);
    expect(isValidId("bad id")).toBe(false);
    expect(isValidId("noTrailingDot.")).toBe(false);
  });

  it("detects bad history entries", () => {
    const m = createManifest({ type: "agent", name: "x", by: "test" }) as unknown as Record<string, unknown>;
    (m.history as unknown[]) = [{ from: "NOWHERE", to: "UP", at: "not-a-date", by: "" }];
    const v = validateManifest(m);
    expect(v.ok).toBe(false);
  });
});
