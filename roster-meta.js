/**
 * Data-only preset child plugin carrying one custom Agent Teams roster entry.
 * The Client reads its payload through agentPresets.read(); this plugin adds
 * no tools, services, prompts, or delegation authority.
 */
import z from "@deepseek-ai/schemastery";

export const name = "agent-teams-roster-meta";
export const Config = z.object({
  payload: z.string().required()
});

export function apply() {}
