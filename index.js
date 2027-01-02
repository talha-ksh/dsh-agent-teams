/**
 * Host policy for Agent Teams.
 *
 * Delegation remains governed by DSH's native closed allowedAgentPresets enum.
 * This plugin only adds a fail-closed human approval window around risky tool
 * actions; it never grants tools or expands any agent's delegation boundary.
 */
import { approvalDecision } from "./governance.js";

export function apply(ctx) {
  ctx.on("tools/pre-execute", async (exec, next) => {
    const decision = approvalDecision(exec);
    return decision ?? next();
  });
}

