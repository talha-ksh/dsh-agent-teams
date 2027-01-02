/**
 * Master-only Agent Teams authoring and delegation approval tools.
 *
 * Preset creation and parent authorization are separate user-confirmed actions.
 * configEditor is intentionally read through ctx.get() at call time: profiles
 * without the editor still load the master preset and receive a clear runtime
 * explanation instead of silently breaking preset activation.
 */
import { readFileSync } from "node:fs";
import { defineTool } from "@deepseek-ai/dsh-tools";
import {
  PRESET_PACKAGE,
  buildRoleDraft,
  buildParentAuthorization,
  rosterMetadataOf,
  validatePresetDraft,
  validateRosterEntry,
  validateAuthorization,
} from "./authoring-core.js";

export const name = "agent-teams-authoring";
export const inject = ["tools", "userQuestions"];

const rosterFile = JSON.parse(readFileSync(new URL("./roster.json", import.meta.url), "utf8"));
const PALETTE = rosterFile.palette;
const APPROVE_ROLE = "Approve and create preset";
const REJECT_ROLE = "Cancel";
const APPROVE_EDGE = "Authorize this one delegation edge";
const REJECT_EDGE = "Keep this role blocked";

function message(error) {
  return error instanceof Error ? error.message : String(error);
}

function getConfigEditor(ctx) {
  const editor = ctx.get("configEditor");
  if (editor === undefined || editor === null) {
    throw new Error("Role authoring requires the DSH configEditor service in the active profile. Mount @deepseek-ai/dsh-config-editor, then retry.");
  }
  return editor;
}

function requiredService(ctx, key) {
  const service = ctx.get(key);
  if (service === undefined || service === null) throw new Error("Required DSH service is unavailable: " + key);
  return service;
}

function presetConfig(entry) {
  return entry?.options?.config && typeof entry.options.config === "object" ? entry.options.config : undefined;
}

function findPresetEntry(editor, id) {
  return editor.entries().find((entry) =>
    entry.options?.name === PRESET_PACKAGE && presetConfig(entry)?.id === id
  );
}

function staticRosterEntry(id) {
  return rosterFile.agents.find((agent) => agent.id === id);
}

function rosterEntryForPreset(entry) {
  const config = presetConfig(entry);
  if (!config) return undefined;
  const staticEntry = staticRosterEntry(config.id);
  if (staticEntry) {
    return {
      ...staticEntry,
      name: config.name || staticEntry.id,
      description: config.description || staticEntry.vibe,
      parentPresetId: staticEntry.kind === "master" ? undefined : undefined,
      basePresetId: config.id,
    };
  }
  return rosterMetadataOf(config.plugins);
}

function nextOrder(editor) {
  const orders = editor.entries()
    .filter((entry) => entry.options?.name === PRESET_PACKAGE)
    .map((entry) => presetConfig(entry)?.order)
    .filter((order) => Number.isFinite(order));
  return (orders.length ? Math.max(...orders) : 0) + 10;
}

function assertUniqueTeam(entry, editor) {
  if (entry.kind !== "lead") return;
  const used = new Set(rosterFile.agents.filter((agent) => agent.kind === "lead").map((agent) => agent.team));
  for (const row of editor.entries()) {
    const metadata = rosterMetadataOf(presetConfig(row)?.plugins);
    if (metadata?.kind === "lead" && metadata.team) used.add(metadata.team);
  }
  if (used.has(entry.team)) throw new Error("That team id is already assigned to another lead. Choose a unique team id so the roster stays unambiguous.");
}
function previewRole(presetRow, rosterEntry) {
  const cfg = presetRow.config;
  const rows = cfg.plugins.map((plugin) => "- " + plugin.id + " · " + plugin.name);
  return [
    "PRESET ROW",
    "Profile row id: " + presetRow.id,
    "Plugin: " + presetRow.name,
    "Preset id: " + cfg.id,
    "Name: " + cfg.name,
    "Description: " + cfg.description,
    "Mounted plugins (" + cfg.plugins.length + "):",
    rows.join("\n"),
    "",
    "ROSTER ENTRY",
    JSON.stringify(rosterEntry, null, 2),
    "",
    "The roster entry is embedded in the preset row. No files are written until you approve."
  ].join("\n");
}

async function askApproval(userQuestions, exec, id, question, detail, approve, reject) {
  if (!exec.agent) throw new Error("A live root Agent is required for a human approval.");
  const answer = await userQuestions.ask({
    agent: exec.agent,
    signal: exec.signal,
    questions: [{
      id,
      question,
      detail,
      options: [{ label: approve }, { label: reject }],
      intent: {
        kind: "approval",
        approve,
        reject,
        display: {
          question: { en: question },
          detail: { en: detail },
          approve: { en: approve }
        }
      }
    }]
  });
  const row = answer.answers.find((item) => item.id === id);
  return Array.isArray(row?.selected) && row.selected.includes(approve);
}

function requireValidPreset(config, metadata, parent, baseConfig) {
  const presetErrors = validatePresetDraft(config, metadata, parent, PALETTE, baseConfig);
  const rosterErrors = validateRosterEntry(metadata, parent, PALETTE);
  if (presetErrors.length || rosterErrors.length) {
    throw new Error("Preset validation failed: " + [...new Set([...presetErrors, ...rosterErrors])].join("; "));
  }
}

async function createRole(ctx, args, exec) {
  const editor = getConfigEditor(ctx);
  const registry = requiredService(ctx, "agentPresets");
  const userQuestions = requiredService(ctx, "userQuestions");
  const parentEntry = findPresetEntry(editor, args.parent_preset_id);
  if (!parentEntry) throw new Error("Parent preset not found: " + args.parent_preset_id);
  const parentMeta = rosterEntryForPreset(parentEntry);
  if (!parentMeta) throw new Error("Parent preset has no trusted roster metadata.");
  const templateEntry = findPresetEntry(editor, args.base_preset_id);
  if (!templateEntry) throw new Error("Base preset not found: " + args.base_preset_id);
  const template = presetConfig(templateEntry);
  if (!template) throw new Error("Base preset has no configuration.");
  const templateMeta = rosterEntryForPreset(templateEntry);
  if (!templateMeta || templateMeta.kind !== args.kind) throw new Error("The selected base preset must have the same role kind as the new role.");
  const existingRows = await registry.list();
  const existingIds = existingRows.map((row) => row.id);
  const draft = buildRoleDraft(
    { ...args, order: nextOrder(editor) },
    template,
    parentMeta,
    existingIds,
    PALETTE
  );
  if (findPresetEntry(editor, draft.presetRow.config.id)) {
    throw new Error("A profile row already owns this preset id.");
  }
  // The two runtime validators run before the confirmation card and again
  // against the actual Loader row after configEditor has reloaded it.
  assertUniqueTeam(draft.rosterEntry, editor);
  requireValidPreset(draft.presetRow.config, draft.rosterEntry, parentMeta, template);
  const preview = previewRole(draft.presetRow, draft.rosterEntry);
  const approved = await askApproval(
    userQuestions,
    exec,
    "confirm-agent-team-role",
    "Review the new Agent Team role",
    preview,
    APPROVE_ROLE,
    REJECT_ROLE
  );
  if (!approved) return { status: "cancelled", presetId: draft.presetRow.config.id };

  let inserted = false;
  try {
    // Supported atomic profile-patch writer; never edit cordis.patch.yml by hand.
    await editor.insert(draft.presetRow);
    inserted = true;
    const savedEntry = findPresetEntry(editor, draft.presetRow.config.id);
    if (!savedEntry) throw new Error("configEditor reloaded but the new preset row was not found.");
    const savedConfig = presetConfig(savedEntry);
    const savedMetadata = rosterMetadataOf(savedConfig?.plugins);
    if (!savedConfig || !savedMetadata) throw new Error("The reloaded preset is missing its embedded roster entry.");
    requireValidPreset(savedConfig, savedMetadata, parentMeta, template);
    const resolved = await registry.resolve(savedConfig.id);
    if (resolved.broken) throw new Error("The preset is registered but unusable: " + resolved.broken);
    return {
      status: "created",
      presetId: savedConfig.id,
      presetRowId: savedEntry.options.id,
      parentPresetId: parentMeta.id,
      spawnable: false,
      nextStep: "The preset is now registered for future sessions, but cannot be spawned yet. Use agent_teams_authorize_role as a separate, explicit approval step to add exactly one parent-to-child allowlist edge."
    };
  } catch (error) {
    if (inserted) {
      const savedEntry = findPresetEntry(editor, draft.presetRow.config.id);
      if (savedEntry) await editor.remove(savedEntry);
    }
    throw error;
  }
}

async function authorizeRole(ctx, args, exec) {
  const editor = requiredService(ctx, "configEditor");
  const registry = requiredService(ctx, "agentPresets");
  const userQuestions = requiredService(ctx, "userQuestions");
  const parentEntry = findPresetEntry(editor, args.parent_preset_id);
  const childEntry = findPresetEntry(editor, args.child_preset_id);
  if (!parentEntry) throw new Error("Parent preset not found: " + args.parent_preset_id);
  if (!childEntry) throw new Error("Child preset not found: " + args.child_preset_id);
  const parentConfig = presetConfig(parentEntry);
  const childConfig = presetConfig(childEntry);
  const parentMeta = rosterEntryForPreset(parentEntry);
  const childMeta = rosterMetadataOf(childConfig?.plugins);
  if (!parentConfig || !childConfig || !parentMeta || !childMeta) {
    throw new Error("Parent and child must both have a valid preset and roster record.");
  }
  if (childMeta.parentPresetId !== parentMeta.id) throw new Error("The child was not drafted for this parent.");
  if (parentMeta.kind === "master" && childMeta.kind !== "lead") throw new Error("The master may authorize only a team lead.");
  if (parentMeta.kind === "lead" && (childMeta.kind !== "member" || childMeta.team !== parentMeta.team || childMeta.color !== parentMeta.color)) {
    throw new Error("A team lead may authorize only a member in its own team.");
  }
  if (!["master", "lead"].includes(parentMeta.kind)) throw new Error("Only the master and team leads may authorize children.");

  const baseId = parentMeta.basePresetId || parentMeta.id;
  const sourceEntry = findPresetEntry(editor, baseId);
  const sourceConfig = presetConfig(sourceEntry);
  if (!sourceConfig) throw new Error("Cannot find the known-good delegation template: " + baseId);
  const change = buildParentAuthorization(parentConfig, childMeta, parentMeta, sourceConfig);
  if (!change.changed) {
    return { status: "already-authorized", parentPresetId: parentMeta.id, childPresetId: childMeta.id };
  }
  const currentSub = parentConfig.plugins.find((plugin) => plugin?.id === "tool-subagent");
  const nextSub = change.config.plugins.find((plugin) => plugin?.id === "tool-subagent");
  const beforeAllow = Array.isArray(currentSub?.config?.allowedAgentPresets) ? currentSub.config.allowedAgentPresets : [];
  const afterAllow = nextSub.config.allowedAgentPresets;
  const preview = [
    "PARENT PRESET: " + parentMeta.id,
    "CHILD PRESET: " + childMeta.id,
    "CHILD ROLE: " + childMeta.kind,
    "TEAM: " + (childMeta.team || "—"),
    "",
    "Current allowedAgentPresets:",
    JSON.stringify(beforeAllow, null, 2),
    "",
    "Proposed allowedAgentPresets:",
    JSON.stringify(afterAllow, null, 2),
    "",
    "This is a separate, persistent delegation-authority change. It adds exactly one child id. No other permission or tool boundary is widened."
  ].join("\n");

  const approved = await askApproval(
    userQuestions,
    exec,
    "confirm-agent-team-delegation-edge",
    "Authorize one parent-to-child delegation edge",
    preview,
    APPROVE_EDGE,
    REJECT_EDGE
  );
  if (!approved) return { status: "cancelled", parentPresetId: parentMeta.id, childPresetId: childMeta.id };

  const preErrors = validateAuthorization(parentConfig, change.config, childMeta.id, childMeta, parentMeta);
  if (preErrors.length) throw new Error("Delegation validator failed: " + preErrors.join("; "));
  let changed = false;
  try {
    await editor.edit(parentEntry, (current) => {
      if (JSON.stringify(current) !== JSON.stringify(parentConfig)) throw new Error("The parent preset changed while approval was pending. Review the latest allowlist and retry.");
      return change.config;
    });
    changed = true;
    const savedParent = findPresetEntry(editor, parentMeta.id);
    const savedChild = findPresetEntry(editor, childMeta.id);
    const savedParentConfig = presetConfig(savedParent);
    const savedChildMeta = rosterMetadataOf(presetConfig(savedChild)?.plugins);
    if (!savedParentConfig || !savedChildMeta) throw new Error("Reloaded parent or child preset could not be read.");
    const postErrors = validateAuthorization(parentConfig, savedParentConfig, childMeta.id, savedChildMeta, parentMeta);
    if (postErrors.length) throw new Error("Post-write delegation validator failed: " + postErrors.join("; "));
    const resolvedParent = await registry.resolve(parentMeta.id);
    const resolvedChild = await registry.resolve(childMeta.id);
    if (resolvedParent.broken || resolvedChild.broken) {
      throw new Error("A preset became unusable after authorization: " + (resolvedParent.broken || resolvedChild.broken));
    }
    return {
      status: "authorized",
      parentPresetId: parentMeta.id,
      childPresetId: childMeta.id,
      allowedAgentPresets: nextSub.config.allowedAgentPresets
    };
  } catch (error) {
    if (changed) {
      const freshParent = findPresetEntry(editor, parentMeta.id);
      if (freshParent && JSON.stringify(presetConfig(freshParent)) === JSON.stringify(change.config)) {
        await editor.edit(freshParent, () => parentConfig);
      }
    }
    throw error;
  }
}

function output() {
  return {
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        status: { type: "string", required: true, enum: ["created", "cancelled", "authorized", "already-authorized"] },
        presetId: { type: "string" },
        presetRowId: { type: "string" },
        parentPresetId: { type: "string" },
        childPresetId: { type: "string" },
        spawnable: { type: "boolean" },
        nextStep: { type: "string" },
        allowedAgentPresets: { type: "array", items: { type: "string" } }
      }
    },
    render: (_args, value) => [{ type: "text", text: JSON.stringify(value, null, 2) }]
  };
}

export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: "agent_teams_draft_role",
    host: "independent",
    description: "Draft a custom Agent Team preset and its roster entry from an existing role. The tool shows both in a native human approval card and writes them only after approval. Creation never adds delegation tools or allowlist entries. Choose an existing parent: a new member must have a team lead parent; a new lead must have the master parent. Use remove_plugin_ids only to narrow the inherited tools, never to add tools.",
    parameters: {
      role_id: { type: "string", required: true, description: "Unique custom- prefixed id, e.g. custom-seo-auditor." },
      kind: { type: "string", required: true, enum: ["lead","member"], description: "lead or member." },
      parent_preset_id: { type: "string", required: true, description: "Existing parent preset id. A member needs a lead; a lead needs the master." },
      base_preset_id: { type: "string", required: true, description: "Known-good preset id of the same kind whose plugin composition this role inherits." },
      name: { type: "string", required: true },
      description: { type: "string", required: true },
      persona: { type: "string", required: true, description: "Complete persona prefix. Do not promise capabilities absent from the inherited tools." },
      vibe: { type: "string", required: true, description: "Short roster remit." },
      color: { type: "string", description: "Palette key; members inherit their parent lead's color. Leads choose one shipped palette key." },
      team: { type: "string", description: "Required for a new lead; members inherit their parent's team." },
      remove_plugin_ids: { type: "array", items: { type: "string" }, description: "Optional existing plugin ids to remove from the inherited composition. The preset may only lose capabilities." }
    },
    output: output(),
    async execute(args, exec) { return await createRole(ctx, args, exec); }
  }));

  ctx.tools.register(defineTool({
    name: "agent_teams_authorize_role",
    host: "independent",
    description: "Separate user-confirmed delegation-authority change. After a role is created, explicitly authorize exactly one existing child preset under its declared parent. This changes only that parent's allowedAgentPresets entry. Never call this automatically as a consequence of role creation.",
    parameters: {
      parent_preset_id: { type: "string", required: true, description: "Parent preset selected when the child role was drafted." },
      child_preset_id: { type: "string", required: true, description: "Existing custom child preset to authorize." }
    },
    output: output(),
    async execute(args, exec) { return await authorizeRole(ctx, args, exec); }
  }));
}
