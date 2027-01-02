#!/usr/bin/env node
import assert from "node:assert/strict";
import {
  buildParentAuthorization,
  buildRoleDraft,
  decodeRosterMetadata,
  encodeRosterMetadata,
  rosterMetadataOf,
  validateAuthorization,
  validatePresetDraft,
  validateRosterEntry
} from "../authoring-core.js";

const palette = { steel: "#a8bddf", blue: "#7fa8d9", teal: "#6fbfb0", amber: "#d4b06a" };
const parentLead = { id: "team-research", kind: "lead", team: "research", color: "blue" };
const parentMaster = { id: "lead-orchestrator", kind: "master", team: null, color: "steel" };

const memberTemplate = {
  id: "research-scout",
  name: "Research Scout",
  description: "Research scout base",
  order: 70,
  plugins: [
    { id: "persona", name: "@deepseek-ai/dsh-persona", config: { prefix: "Base persona" } },
    { id: "agent-instructions", name: "@deepseek-ai/dsh-agent-instructions", config: { maxBytes: 65536 } },
    { id: "time-context", name: "@deepseek-ai/dsh-time-context" },
    { id: "tool-fs", name: "@deepseek-ai/dsh-tool-fs", config: { read: true, readImage: true, write: true, edit: true, applyPatch: true } },
    { id: "tool-bash", name: "@deepseek-ai/dsh-tool-bash" },
    { id: "tool-fs-search", name: "@deepseek-ai/dsh-tool-fs-search" },
    { id: "tool-web", name: "@deepseek-ai/dsh-tool-web", config: { fetch: true } },
    { id: "tool-skill", name: "@deepseek-ai/dsh-tool-skill" },
    { id: "tool-todo", name: "@deepseek-ai/dsh-tool-todo" }
  ]
};

const leadTemplate = {
  id: "team-research",
  name: "Team - Research",
  description: "Lead template",
  order: 20,
  plugins: [
    { id: "persona", name: "@deepseek-ai/dsh-persona", config: { prefix: "Lead base persona" } },
    { id: "agent-instructions", name: "@deepseek-ai/dsh-agent-instructions", config: { maxBytes: 65536 } },
    { id: "time-context", name: "@deepseek-ai/dsh-time-context" },
    { id: "tool-fs", name: "@deepseek-ai/dsh-tool-fs", config: { read: true, write: true } },
    { id: "tool-bash", name: "@deepseek-ai/dsh-tool-bash" },
    { id: "tool-web", name: "@deepseek-ai/dsh-tool-web" },
    { id: "tool-subagent-control", name: "@deepseek-ai/dsh-tool-subagent-control", config: { interrupt: false } },
    { id: "tool-subagent", name: "@deepseek-ai/dsh-tool-subagent", config: { provider: "spawn", maxDepth: 2, allowedAgentPresets: ["research-scout", "research-analyst"] } },
    { id: "tool-todo", name: "@deepseek-ai/dsh-tool-todo" }
  ]
};

const masterTemplate = {
  id: "lead-orchestrator",
  name: "Master Orchestrator",
  description: "Master template",
  order: 10,
  plugins: [
    { id: "persona", name: "@deepseek-ai/dsh-persona", config: { prefix: "Master base persona" } },
    { id: "agent-instructions", name: "@deepseek-ai/dsh-agent-instructions" },
    { id: "time-context", name: "@deepseek-ai/dsh-time-context" },
    { id: "tool-fs", name: "@deepseek-ai/dsh-tool-fs" },
    { id: "tool-subagent-control", name: "@deepseek-ai/dsh-tool-subagent-control", config: { interrupt: false } },
    { id: "tool-subagent", name: "@deepseek-ai/dsh-tool-subagent", config: { provider: "spawn", maxDepth: 3, allowedAgentPresets: ["team-research", "team-engineering"] } }
  ]
};

const draft = buildRoleDraft({
  role_id: "custom-evidence-scout",
  kind: "member",
  parent_preset_id: "team-research",
  base_preset_id: "research-scout",
  name: "Evidence Scout",
  description: "Collects sources and extracts relevant evidence.",
  persona: "You locate primary sources and capture useful passages. Return precise source references.",
  vibe: "Finds evidence without overstating what it proves.",
  remove_plugin_ids: ["tool-bash"]
}, memberTemplate, parentLead, [], palette);

assert.equal(draft.presetRow.id, "preset-custom-evidence-scout");
assert.equal(draft.presetRow.name, "@deepseek-ai/dsh-agent-preset");
assert.equal(draft.rosterEntry.kind, "member");
assert.equal(draft.rosterEntry.team, "research");
assert.equal(draft.rosterEntry.color, "blue");
assert.ok(draft.rosterEntry.tools.includes("web research"));
assert.ok(!draft.presetRow.config.plugins.some((plugin) => plugin.id === "tool-bash"));
assert.ok(!draft.presetRow.config.plugins.some((plugin) => plugin.id === "tool-subagent"));
assert.ok(!draft.presetRow.config.plugins.some((plugin) => plugin.id === "tool-subagent-control"));
assert.deepEqual(validatePresetDraft(draft.presetRow.config, draft.rosterEntry, parentLead, palette, memberTemplate), []);
assert.deepEqual(validateRosterEntry(draft.rosterEntry, parentLead, palette), []);
assert.deepEqual(rosterMetadataOf(draft.presetRow.config.plugins), draft.rosterEntry);

const encoded = encodeRosterMetadata({ label: "证据研究", initials: "ES" });
assert.deepEqual(decodeRosterMetadata(encoded), { label: "证据研究", initials: "ES" });
console.log("pass  role draft embeds a matching Unicode-safe roster entry");
console.log("pass  member inherits a strict subset of its selected template");

assert.throws(() => buildRoleDraft({
  role_id: "custom-bad-scout", kind: "member", parent_preset_id: "team-research",
  base_preset_id: "research-scout", name: "Bad Scout", description: "Bad",
  persona: "You can run the shell and execute commands.", vibe: "Bad", emoji: "X",
  remove_plugin_ids: ["tool-bash"]
}, memberTemplate, parentLead, [], palette), /persona promises shell access/);
console.log("pass  persona promises a removed capability are rejected");

const injected = structuredClone(draft.presetRow.config);
injected.plugins.push({ id: "tool-pwsh", name: "@deepseek-ai/dsh-tool-pwsh" });
assert.ok(validatePresetDraft(injected, draft.rosterEntry, parentLead, palette, memberTemplate)
  .some((error) => error.includes("strict subset")));
console.log("pass  validator rejects capabilities not present in the selected base");

const changedConfig = structuredClone(draft.presetRow.config);
changedConfig.plugins.find((plugin) => plugin.id === "tool-fs").config.write = false;
assert.ok(validatePresetDraft(changedConfig, draft.rosterEntry, parentLead, palette, memberTemplate)
  .some((error) => error.includes("reconfigure capabilities")));
console.log("pass  validator rejects reconfigured inherited tools");

const leadDraft = buildRoleDraft({
  role_id: "custom-evidence-team",
  kind: "lead",
  parent_preset_id: "lead-orchestrator",
  base_preset_id: "team-research",
  team: "evidence",
  name: "Evidence Team",
  description: "Owns evidence acquisition and synthesis.",
  persona: "You coordinate evidence work and provide a verified synthesis to the master.",
  vibe: "Evidence work with explicit sourcing.",
  color: "teal"
}, leadTemplate, parentMaster, [], palette);

assert.deepEqual(leadDraft.rosterEntry.spawns, []);
assert.ok(!leadDraft.presetRow.config.plugins.some((plugin) => plugin.id === "tool-subagent"));
assert.ok(!leadDraft.presetRow.config.plugins.some((plugin) => plugin.id === "tool-subagent-control"));
assert.deepEqual(validatePresetDraft(leadDraft.presetRow.config, leadDraft.rosterEntry, parentMaster, palette, leadTemplate), []);
console.log("pass  new leads start without delegation authority");

const customParentConfig = structuredClone(leadDraft.presetRow.config);
const childMeta = draft.rosterEntry;
childMeta.parentPresetId = "custom-evidence-team";
childMeta.team = "evidence";
const parentMeta = { ...leadDraft.rosterEntry, id: "custom-evidence-team", kind: "lead", team: "evidence" };
const childForLead = { ...childMeta, team: "evidence", color: "teal", parentPresetId: "custom-evidence-team" };
const leadAuthorization = buildParentAuthorization(customParentConfig, childForLead, parentMeta, leadTemplate);
const addedSubagent = leadAuthorization.config.plugins.find((plugin) => plugin.id === "tool-subagent");
assert.deepEqual(addedSubagent.config.allowedAgentPresets, [childForLead.id]);
assert.deepEqual(validateAuthorization(customParentConfig, leadAuthorization.config, childForLead.id, childForLead, parentMeta), []);
assert.ok(!addedSubagent.config.allowedAgentPresets.includes("research-scout"));
console.log("pass  explicit child authorization does not inherit template members");

const masterAuthorization = buildParentAuthorization(masterTemplate, leadDraft.rosterEntry, parentMaster, masterTemplate);
const masterAllowlist = masterAuthorization.config.plugins.find((plugin) => plugin.id === "tool-subagent").config.allowedAgentPresets;
assert.deepEqual(masterAllowlist, ["team-research", "team-engineering", leadDraft.rosterEntry.id]);
assert.deepEqual(validateAuthorization(masterTemplate, masterAuthorization.config, leadDraft.rosterEntry.id, leadDraft.rosterEntry, parentMaster), []);
console.log("pass  explicit master approval adds exactly one lead to the existing allowlist");

const invalidChild = { ...childForLead, id: "custom-outsider", team: "other-team" };
assert.throws(() => buildParentAuthorization(customParentConfig, invalidChild, parentMeta, leadTemplate), /declared for this parent|own team/);
console.log("pass  parent cannot authorize a child assigned to another team");

const widened = structuredClone(masterAuthorization.config);
widened.plugins.find((plugin) => plugin.id === "tool-subagent").config.allowedAgentPresets.push("custom-unreviewed");
assert.ok(validateAuthorization(masterTemplate, widened, leadDraft.rosterEntry.id, leadDraft.rosterEntry, parentMaster)
  .some((error) => error.includes("exactly the one confirmed child")));
console.log("pass  authorization validator rejects an extra unconfirmed child");

console.log("OK — 10 authoring and delegation tests passed.");
