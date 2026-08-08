export class AgentOSError extends Error {
  readonly code: string;

  constructor(code: string, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "AgentOSError";
    this.code = code;
  }
}

export const Err = {
  invalidManifest: (detail: string) => new AgentOSError("INVALID_MANIFEST", detail),
  invalidTransition: (detail: string) => new AgentOSError("INVALID_TRANSITION", detail),
  guardFailed: (detail: string) => new AgentOSError("GUARD_FAILED", detail),
  immutable: (detail: string) => new AgentOSError("IMMUTABLE", detail),
  invalidVersion: (detail: string) => new AgentOSError("INVALID_VERSION", detail),
  notFound: (detail: string) => new AgentOSError("NOT_FOUND", detail),
  alreadyExists: (detail: string) => new AgentOSError("ALREADY_EXISTS", detail),
  forbidden: (detail: string) => new AgentOSError("FORBIDDEN", detail),
  agentFailed: (detail: string, cause?: unknown) =>
    new AgentOSError("AGENT_FAILED", detail, { cause }),
} as const;
