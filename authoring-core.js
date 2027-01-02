/**
 * Pure authoring rules for custom Agent Team roles.
 * New presets inherit a known-good composition as a strict subset. Delegation
 * is always stripped at creation and is granted only by a separate approved step.
 */
export const PRESET_PACKAGE = "@deepseek-ai/dsh-agent-preset";
export const PACKAGE_NAME = "@noctyx-devs/dsh-agent-teams";
export const ROSTER_META_ID = "agent-teams-roster-meta";
export const ROSTER_META_PACKAGE = PACKAGE_NAME + "/roster-meta";

const REQUIRED = ["persona", "agent-instructions", "time-context", "tool-fs"];
const DELEGATION = new Set(["tool-subagent", "tool-subagent-control"]);
const LABELS = {
  "tool-bash":"shell","tool-pwsh":"PowerShell","tool-fs":"filesystem",
  "tool-fs-search":"source search","tool-web":"web research",
  "tool-document":"document generation","tool-schedule":"scheduling",
  "tool-cordis":"runtime inspection","tool-ask-user":"user questions",
  "present":"presentation output","tool-todo":"task tracking",
  "tool-skill":"skill discovery","tool-subagent":"delegation",
  "tool-subagent-control":"delegation control","tool-agent-team":"team task board"
};
const PROMISES = [
  ["tool-bash","shell access",/\b(?:you|this role|the agent|i)\s+(?:can|will|may|should|must|are able to)\s+(?:run|execute|use|call)\s+(?:the\s+)?(?:shell|bash|terminal|command[- ]line)\b/i],
  ["tool-pwsh","PowerShell access",/\b(?:you|this role|the agent|i)\s+(?:can|will|may|should|must|are able to)\s+(?:run|execute|use|call)\s+(?:PowerShell|pwsh)\b/i],
  ["tool-schedule","scheduling",/\b(?:you|this role|the agent|i)\s+(?:can|will|may|should|must|are able to)\s+(?:create|manage|schedule)\s+(?:scheduled tasks|recurring tasks|reminders|cron jobs)\b/i],
  ["tool-cordis","runtime inspection",/\b(?:you|this role|the agent|i)\s+(?:can|will|may|should|must|are able to)\s+(?:inspect|query|discover)\s+(?:the\s+)?(?:DSH|Cordis|runtime)\s+(?:APIs|services|providers|plugins)\b/i],
  ["tool-subagent","delegation",/\b(?:you|this role|the agent|i)\s+(?:can|will|may|should|must|are able to)\s+(?:spawn|delegate to|start)\s+(?:subagents|agents|child agents|a team)\b/i],
  ["tool-ask-user","interactive user questions",/\b(?:you|this role|the agent|i)\s+(?:can|will|may|should|must|are able to)\s+ask the user\b/i]
];
const clone = (value) => structuredClone(value);
const hasText = (value) => typeof value === "string" && value.trim().length > 0;

export function summarizePlugins(plugins) {
  const labels = [];
  for (const plugin of Array.isArray(plugins) ? plugins : []) {
    const label = LABELS[plugin?.id];
    if (label && !labels.includes(label)) labels.push(label);
  }
  const fs = (plugins || []).find((plugin) => plugin?.id === "tool-fs");
  if (fs?.config && ["write","edit","applyPatch"].every((key) => fs.config[key] === false)
      && ["read","readImage"].every((key) => fs.config[key] !== false)) {
    return labels.map((label) => label === "filesystem" ? "read-only filesystem" : label).join(", ");
  }
  return labels.join(", ") || "read and analysis tools";
}

export function encodeRosterMetadata(entry) {
  return Buffer.from(JSON.stringify(entry), "utf8").toString("base64");
}
export function decodeRosterMetadata(payload) {
  if (!hasText(payload) || !/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) return undefined;
  try {
    const value = JSON.parse(Buffer.from(payload, "base64").toString("utf8"));
    return value && typeof value === "object" && !Array.isArray(value) ? value : undefined;
  } catch { return undefined; }
}
export function metadataPlugin(entry) {
  return { id: ROSTER_META_ID, name: ROSTER_META_PACKAGE, config: { payload: encodeRosterMetadata(entry) } };
}
export function rosterMetadataOf(plugins) {
  if (!Array.isArray(plugins)) return undefined;
  const row = plugins.find((plugin) => plugin?.id === ROSTER_META_ID || plugin?.name === ROSTER_META_PACKAGE);
  return decodeRosterMetadata(row?.config?.payload);
}

export function personaPromiseProblems(persona, plugins) {
  const ids = new Set((plugins || []).map((plugin) => plugin?.id));
  const problems = [];
  for (const [plugin, label, pattern] of PROMISES) {
    if (!ids.has(plugin) && pattern.test(persona)) problems.push("persona promises " + label + ", but " + plugin + " is not mounted");
  }
  const fs = (plugins || []).find((plugin) => plugin?.id === "tool-fs");
  const readOnly = fs?.config && ["write","edit","applyPatch"].every((key) => fs.config[key] === false);
  if (readOnly && /\b(?:you|this role|the agent|i)\s+(?:can|will|may|should|must|are able to)\s+(?:write|edit|modify|patch|create)\s+(?:files|source files|the code|the repository)\b/i.test(persona)) {
    problems.push("persona promises filesystem writes, but tool-fs is configured read-only");
  }
  return problems;
}

export function validateRosterEntry(entry, parent, palette = {}) {
  const errors = [];
  if (!entry || typeof entry !== "object") return ["roster entry must be an object"];
  if (!/^custom-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id || "")) errors.push("custom role id must start with custom- and use lowercase letters, numbers, and hyphens");
  if (!["lead","member"].includes(entry.kind)) errors.push("custom role kind must be lead or member");
  for (const field of ["name","description","vibe","tools","parentPresetId","basePresetId"]) {
    if (!hasText(entry[field])) errors.push("roster " + field + " is required");
  }
  if (!hasText(entry.color) || !Object.hasOwn(palette, entry.color)) errors.push("roster color must be a key in the shipped palette");
  if (parent) {
    if (entry.parentPresetId !== parent.id) errors.push("roster parentPresetId does not match the selected parent");
    if (entry.kind === "member" && parent.kind !== "lead") errors.push("a member must be attached to a team lead");
    if (entry.kind === "lead" && parent.kind !== "master") errors.push("a team lead must be attached to the master");
    if (entry.kind === "member" && entry.team !== parent.team) errors.push("a member must inherit its team from its lead");
    if (entry.kind === "member" && entry.color !== parent.color) errors.push("a member must inherit its color from its lead");
  }
  if (entry.kind === "lead" && (!hasText(entry.team) || !Array.isArray(entry.spawns) || entry.spawns.length !== 0)) {
    errors.push("a new team lead needs a team id and an empty spawns list until authorization");
  }
  if (entry.kind === "member" && entry.spawns !== undefined) errors.push("a member cannot have spawns");
  return errors;
}

export function validatePresetDraft(config, rosterEntry, parent, palette = {}, baseConfig) {
  const errors = [];
  if (!config || typeof config !== "object") return ["preset config must be an object"];
  if (config.id !== rosterEntry?.id) errors.push("preset id and roster id must match");
  if (!hasText(config.name) || !hasText(config.description)) errors.push("preset name and description are required");
  if (!Number.isFinite(config.order)) errors.push("preset order must be numeric");
  if (!Array.isArray(config.plugins) || config.plugins.length === 0) return [...errors, "preset plugins must be a non-empty list", ...validateRosterEntry(rosterEntry,parent,palette)];
  const ids = new Set();
  for (const plugin of config.plugins) {
    if (!plugin || !hasText(plugin.id) || !hasText(plugin.name)) errors.push("every preset plugin must have id and name");
    else if (ids.has(plugin.id)) errors.push("duplicate plugin id: " + plugin.id);
    else ids.add(plugin.id);
  }
  for (const required of REQUIRED) if (!ids.has(required)) errors.push("preset is missing required plugin " + required);
  if (baseConfig && Array.isArray(baseConfig.plugins)) {
    const removed = new Set(rosterEntry?.removedPluginIds || []);
    const expected = baseConfig.plugins.filter((plugin) => plugin && !DELEGATION.has(plugin.id) && plugin.id !== ROSTER_META_ID && !removed.has(plugin.id));
    const actual = config.plugins.filter((plugin) => plugin?.id !== ROSTER_META_ID);
    const expectedIds = expected.map((plugin) => plugin.id).sort();
    const actualIds = actual.map((plugin) => plugin?.id).sort();
    if (JSON.stringify(expectedIds) !== JSON.stringify(actualIds)) errors.push("preset plugin ids must be a strict subset of the selected base preset, excluding only explicitly removed tools and delegation rows");
    for (const plugin of actual) {
      const source = expected.find((candidate) => candidate.id === plugin?.id);
      if (!source) continue;
      const candidate = clone(plugin);
      const baseline = clone(source);
      if (plugin.id === "persona") {
        candidate.config = candidate.config || {};
        baseline.config = baseline.config || {};
        delete candidate.config.prefix;
        delete baseline.config.prefix;
      }
      if (JSON.stringify(candidate) !== JSON.stringify(baseline)) errors.push("preset changed the inherited configuration for " + plugin.id + "; authoring may remove tools but cannot add or reconfigure capabilities");
    }
  }
  for (const forbidden of DELEGATION) if (ids.has(forbidden)) errors.push("new presets cannot mount " + forbidden + "; delegation requires separate approval");
  const metaRows = config.plugins.filter((plugin) => plugin?.id === ROSTER_META_ID || plugin?.name === ROSTER_META_PACKAGE);
  if (metaRows.length !== 1) errors.push("preset must contain exactly one Agent Teams roster metadata row");
  if (metaRows.length === 1) {
    const stored = decodeRosterMetadata(metaRows[0]?.config?.payload);
    if (!stored || JSON.stringify(stored) !== JSON.stringify(rosterEntry)) errors.push("embedded roster metadata does not match the reviewed roster entry");
  }
  const persona = config.plugins.find((plugin) => plugin?.id === "persona")?.config?.prefix;
  if (!hasText(persona)) errors.push("persona must have a non-empty prefix");
  else errors.push(...personaPromiseProblems(persona, config.plugins));
  errors.push(...validateRosterEntry(rosterEntry,parent,palette));
  return errors;
}

export function buildRoleDraft(input, templateConfig, parent, existingIds, palette) {
  if (!input || typeof input !== "object") throw new Error("role draft is missing");
  if (!templateConfig || !Array.isArray(templateConfig.plugins)) throw new Error("base preset has no plugin composition");
  const roleId = String(input.role_id || "").trim().toLowerCase();
  if (!/^custom-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(roleId)) throw new Error("role_id must start with custom- and use lowercase letters, numbers, and hyphens");
  if ((existingIds || []).includes(roleId)) throw new Error('preset "' + roleId + '" already exists');
  const kind = input.kind;
  if (!["lead","member"].includes(kind)) throw new Error("kind must be lead or member");
  if (!parent || !hasText(parent.id) || parent.id !== input.parent_preset_id) throw new Error("parent preset is unavailable");
  if (kind === "member" && parent.kind !== "lead") throw new Error("a member must be created under a team lead");
  if (kind === "lead" && parent.kind !== "master") throw new Error("a team lead must be created under the master");
  if (templateConfig.id === "lead-orchestrator") throw new Error("the master preset cannot be used as a custom role template");
  for (const field of ["name","description","persona","vibe"]) if (!hasText(input[field])) throw new Error(field + " is required");
  if (kind === "lead" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.team || "")) throw new Error("a custom lead needs a lowercase team id");
  const team = kind === "member" ? parent.team : input.team;
  const color = kind === "member" ? parent.color : input.color;
  if (!hasText(color) || !Object.hasOwn(palette,color)) throw new Error("color must be selected from the shipped palette");
  if (kind === "member" && input.color !== undefined && input.color !== parent.color) throw new Error("a member must inherit its lead's color");
  const remove = new Set(["tool-subagent","tool-subagent-control",ROSTER_META_ID]);
  const explicitlyRemoved = [...new Set(input.remove_plugin_ids || [])];
  for (const pluginId of input.remove_plugin_ids || []) {
    if (typeof pluginId !== "string" || !templateConfig.plugins.some((plugin) => plugin?.id === pluginId)) {
      throw new Error("remove_plugin_ids names a plugin not present in the base preset: " + String(pluginId));
    }
    remove.add(pluginId);
  }
  const plugins = clone(templateConfig.plugins).filter((plugin) => !remove.has(plugin?.id));
  const persona = plugins.find((plugin) => plugin.id === "persona");
  if (!persona) throw new Error("base preset has no persona plugin");
  const tools = summarizePlugins(plugins);
  persona.config = {
    ...(persona.config || {}),
    prefix: String(input.persona).trim()
      + "\n\n## Mounted capability contract\n"
      + "This preset currently provides: " + tools + ". "
      + "Use only the tools mounted in this preset. Do not promise, simulate, or delegate capabilities that are not mounted. "
      + "This new role has no delegation authority until its parent explicitly authorizes it."
  };
  const rosterEntry = {
    id: roleId, kind, team, color, removedPluginIds: explicitlyRemoved,
    vibe: String(input.vibe).trim(), name: String(input.name).trim(),
    description: String(input.description).trim(), tools,
    parentPresetId: parent.id, basePresetId: templateConfig.id,
    ...(kind === "lead" ? { spawns: [] } : {})
  };
  const config = {
    id: roleId, name: rosterEntry.name, description: rosterEntry.description,
    order: Number.isFinite(input.order) ? input.order : 9000,
    plugins: [...plugins, metadataPlugin(rosterEntry)]
  };
  const problems = validatePresetDraft(config,rosterEntry,parent,palette,templateConfig);
  if (problems.length) throw new Error(problems.join("; "));
  return { presetRow: { id:"preset-"+roleId, name:PRESET_PACKAGE, config }, rosterEntry };
}

function allowlistOf(plugin) {
  const list = plugin?.config?.allowedAgentPresets;
  if (list === undefined) return [];
  if (!Array.isArray(list) || list.some((id) => !hasText(id))) throw new Error("parent allowedAgentPresets is not a valid string list");
  return [...list];
}
function sameJson(left,right) { return JSON.stringify(left) === JSON.stringify(right); }

export function validateAuthorization(parentBefore, parentAfter, childId, childEntry, parentMeta) {
  const errors = [];
  const beforePlugins = parentBefore?.plugins;
  const afterPlugins = parentAfter?.plugins;
  if (!Array.isArray(beforePlugins) || !Array.isArray(afterPlugins)) return ["parent preset composition is invalid"];
  const before = beforePlugins.find((plugin) => plugin?.id === "tool-subagent");
  const after = afterPlugins.find((plugin) => plugin?.id === "tool-subagent");
  if (!after) errors.push("authorized parent has no tool-subagent plugin");
  if (before && after) {
    const beforeConfig = structuredClone(before.config || {});
    const afterConfig = structuredClone(after.config || {});
    delete beforeConfig.allowedAgentPresets;
    delete afterConfig.allowedAgentPresets;
    if (!sameJson(beforeConfig, afterConfig)) errors.push("authorization changed non-allowlist tool-subagent settings");
  }
  const prior = allowlistOf(before);
  const actual = allowlistOf(after);
  const expected = prior.includes(childId) ? prior : [...prior, childId];
  if (!sameJson(actual, expected)) errors.push("authorization must add exactly the one confirmed child to allowedAgentPresets");
  const beforeControl = beforePlugins.find((plugin) => plugin?.id === "tool-subagent-control");
  const afterControl = afterPlugins.find((plugin) => plugin?.id === "tool-subagent-control");
  if (!afterControl) errors.push("authorized parent has no tool-subagent-control plugin");
  else if (beforeControl && !sameJson(beforeControl, afterControl)) errors.push("authorization changed existing tool-subagent-control settings");
  if (!childEntry || childEntry.id !== childId) errors.push("authorization child metadata does not match the selected child");
  if (parentMeta) {
    if (childEntry?.parentPresetId !== parentMeta.id) errors.push("child was not drafted for this parent");
    if (parentMeta.kind === "master" && childEntry?.kind !== "lead") errors.push("the master may authorize only a team lead");
    if (parentMeta.kind === "lead" && (childEntry?.kind !== "member" || childEntry.team !== parentMeta.team || childEntry.color !== parentMeta.color)) errors.push("a team lead may authorize only a member in its own team and color");
  }
  const normalize = (plugins) => plugins.filter((plugin) => !["tool-subagent", "tool-subagent-control"].includes(plugin?.id)).map((plugin) => {
    const copy = structuredClone(plugin);
    if (copy?.id === "persona") { copy.config = copy.config || {}; delete copy.config.prefix; }
    return copy;
  });
  if (!sameJson(normalize(beforePlugins), normalize(afterPlugins))) errors.push("authorization changed non-delegation plugin rows");
  const prefix = afterPlugins.find((plugin) => plugin?.id === "persona")?.config?.prefix || "";
  const expectedBoundary = "Allowed child preset ids: " + actual.join(", ") + ".";
  if (!prefix.includes("## DSH-enforced delegation boundary") || !prefix.includes(expectedBoundary)) errors.push("parent persona does not describe its exact enforced child allowlist");
  return errors;
}
export function buildParentAuthorization(parentConfig, childEntry, parentMeta, sourceConfig) {
  if (!parentConfig || !Array.isArray(parentConfig.plugins)) throw new Error("parent preset composition is unavailable");
  if (!childEntry || childEntry.parentPresetId !== parentMeta?.id) throw new Error("child was not drafted for this parent");
  if (parentMeta.kind === "master" && childEntry.kind !== "lead") throw new Error("the master may authorize only a team lead");
  if (parentMeta.kind === "lead" && (childEntry.kind !== "member" || childEntry.team !== parentMeta.team || childEntry.color !== parentMeta.color)) {
    throw new Error("a team lead may authorize only a member in its own team");
  }
  if (!["master","lead"].includes(parentMeta.kind)) throw new Error("only the master and team leads may authorize children");
  const plugins = clone(parentConfig.plugins);
  let sub = plugins.find((plugin) => plugin?.id === "tool-subagent");
  if (!sub) {
    const templates = sourceConfig?.plugins;
    if (!Array.isArray(templates)) throw new Error("no known-good delegation template is available for this parent");
    const subTemplate = templates.find((plugin) => plugin?.id === "tool-subagent");
    const controlTemplate = templates.find((plugin) => plugin?.id === "tool-subagent-control");
    if (!subTemplate || !controlTemplate) throw new Error("delegation template is missing tool-subagent or tool-subagent-control");
    plugins.push(clone(controlTemplate),clone(subTemplate));
    sub = plugins[plugins.length-1];
    // Copy the delegation mechanics, never the template team's child allowlist.
    sub.config = { ...(sub.config || {}), allowedAgentPresets: [] };

  } else if (!plugins.some((plugin) => plugin?.id === "tool-subagent-control")) {
    const control = (sourceConfig?.plugins || []).find((plugin) => plugin?.id === "tool-subagent-control");
    if (!control) throw new Error("delegation template has no tool-subagent-control plugin");
    plugins.push(clone(control));
  }
  const existing = allowlistOf(sub);
  if (existing.includes(childEntry.id)) return { config:parentConfig, changed:false };
  sub.config = { ...(sub.config || {}), allowedAgentPresets:[...existing,childEntry.id] };
  const persona = plugins.find((plugin) => plugin?.id === "persona");
  if (!persona) throw new Error("parent preset has no persona plugin");
  const oldPrefix = typeof persona.config?.prefix === "string" ? persona.config.prefix : "";
  const marker = "## DSH-enforced delegation boundary";
  const markerAt = oldPrefix.indexOf(marker);
  let basePrefix = markerAt >= 0 ? oldPrefix.slice(0, markerAt).trimEnd() : oldPrefix.trimEnd();
  basePrefix = basePrefix.replace(/\nThis new role has no delegation authority until its parent explicitly authorizes it\./g, "");
  const boundary = marker + "\nAllowed child preset ids: " + sub.config.allowedAgentPresets.join(", ") + ".\nThis list is the complete DSH-enforced delegation boundary and supersedes any earlier examples or role counts above. Never select a child preset outside this list.";
  persona.config = { ...(persona.config || {}), prefix: (basePrefix ? basePrefix + "\n\n" : "") + boundary };
  const config = { ...parentConfig, plugins };
  const errors = validateAuthorization(parentConfig,config,childEntry.id,childEntry,parentMeta);
  if (errors.length) throw new Error(errors.join("; "));
  return { config, changed:true };
}
