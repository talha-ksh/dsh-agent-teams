#!/usr/bin/env node
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL, fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = mkdtempSync(join(tmpdir(), "dsh-authoring-host-"));
const packageDir = join(sandbox, "node_modules", "@deepseek-ai", "dsh-tools");
mkdirSync(packageDir, { recursive: true });
writeFileSync(join(sandbox, "package.json"), JSON.stringify({ type: "module" }));
writeFileSync(join(packageDir, "package.json"), JSON.stringify({ type: "module", exports: "./index.js" }));
writeFileSync(join(packageDir, "index.js"), "export function defineTool(definition) { return definition; }\n");
for (const file of ["authoring.js", "authoring-core.js", "roster.json"]) {
  copyFileSync(join(repo, file), join(sandbox, file));
}

const { apply } = await import(pathToFileURL(join(sandbox, "authoring.js")).href);
const roster = JSON.parse(readFileSync(join(sandbox, "roster.json"), "utf8"));

const clone = (value) => structuredClone(value);
const lead = {
  id: "team-research", name: "Team - Research", description: "Research lead",
  order: 20,
  plugins: [
    { id: "persona", name: "@deepseek-ai/dsh-persona", config: { prefix: "You are a research lead." } },
    { id: "agent-instructions", name: "@deepseek-ai/dsh-agent-instructions", config: { maxBytes: 65536 } },
    { id: "time-context", name: "@deepseek-ai/dsh-time-context" },
    { id: "tool-fs", name: "@deepseek-ai/dsh-tool-fs" },
    { id: "tool-web", name: "@deepseek-ai/dsh-tool-web" },
    { id: "tool-subagent-control", name: "@deepseek-ai/dsh-tool-subagent-control", config: { interrupt: false } },
    { id: "tool-subagent", name: "@deepseek-ai/dsh-tool-subagent", config: { provider: "spawn", maxDepth: 2, allowedAgentPresets: ["research-scout", "research-analyst"] } },
    { id: "tool-todo", name: "@deepseek-ai/dsh-tool-todo" }
  ]
};
const master = {
  id: "lead-orchestrator", name: "Master Orchestrator", description: "Entry point", order: 10,
  plugins: [
    { id: "persona", name: "@deepseek-ai/dsh-persona", config: { prefix: "You coordinate work." } },
    { id: "agent-instructions", name: "@deepseek-ai/dsh-agent-instructions" },
    { id: "time-context", name: "@deepseek-ai/dsh-time-context" },
    { id: "tool-fs", name: "@deepseek-ai/dsh-tool-fs" }
  ]
};
const member = {
  id: "research-scout", name: "Research Scout", description: "Research scout",
  order: 70,
  plugins: [
    { id: "persona", name: "@deepseek-ai/dsh-persona", config: { prefix: "You gather cited sources." } },
    { id: "agent-instructions", name: "@deepseek-ai/dsh-agent-instructions", config: { maxBytes: 65536 } },
    { id: "time-context", name: "@deepseek-ai/dsh-time-context" },
    { id: "tool-fs", name: "@deepseek-ai/dsh-tool-fs" },
    { id: "tool-bash", name: "@deepseek-ai/dsh-tool-bash" },
    { id: "tool-fs-search", name: "@deepseek-ai/dsh-tool-fs-search" },
    { id: "tool-web", name: "@deepseek-ai/dsh-tool-web" },
    { id: "tool-skill", name: "@deepseek-ai/dsh-tool-skill" },
    { id: "tool-todo", name: "@deepseek-ai/dsh-tool-todo" }
  ]
};

function entry(id, config, name = "@deepseek-ai/dsh-agent-preset") {
  return { options: { id: "preset-" + id, name, config: clone(config) } };
}

class FakeEditor {
  rows = [entry(lead.id, lead), entry(member.id, member), entry(master.id, master)];
  entries() { return this.rows; }
  async insert(row) {
    if (this.rows.some((item) => item.options.id === row.id)) throw new Error("duplicate row");
    this.rows.push(entry(row.config.id, row.config, row.name));
  }
  async edit(target, change) {
    const current = this.rows.find((row) => row === target);
    if (!current) throw new Error("stale entry");
    current.options.config = change(clone(current.options.config), {});
  }
  async remove(target) {
    const index = this.rows.indexOf(target);
    if (index >= 0) this.rows.splice(index, 1);
  }
}
const editor = new FakeEditor();
const registry = {
  async list() { return editor.entries().map((row) => ({ id: row.options.config.id })); },
  async resolve(id) {
    const row = editor.entries().find((item) => item.options.config.id === id);
    return row ? { id, broken: row.options.config.forceBroken } : { id, broken: "not found" };
  }
};
const decisions = [];
const asks = [];
const userQuestions = {
  async ask(request) {
    asks.push(request);
    const approve = decisions.length ? decisions.shift() : true;
    const question = request.questions[0];
    assert.equal(question.intent.kind, "approval");
    assert.ok(question.intent.approve);
    assert.ok(question.intent.reject);
    return { answers: [{ id: question.id, selected: [approve ? question.intent.approve : question.intent.reject] }] };
  }
};
const registered = new Map();
const lookups = [];
const ctx = {
  tools: { register(tool) { registered.set(tool.name, tool); } },
  get(key) {
    lookups.push(key);
    return ({ configEditor: editor, agentPresets: registry, userQuestions })[key];
  }
};
apply(ctx);
assert.ok(registered.has("agent_teams_draft_role"));
assert.ok(registered.has("agent_teams_authorize_role"));
assert.ok(lookups.length === 0, "services are resolved lazily only when a tool runs");

const exec = { agent: { id: "root-agent" }, signal: new AbortController().signal };
const draftTool = registered.get("agent_teams_draft_role");
const authorizeTool = registered.get("agent_teams_authorize_role");

const beforeAllowed = [...lead.plugins.find((plugin) => plugin.id === "tool-subagent").config.allowedAgentPresets];
decisions.push(false);
const denied = await draftTool.execute({
  role_id: "custom-cancelled-scout", kind: "member",
  parent_preset_id: "team-research", base_preset_id: "research-scout",
  name: "Cancelled Scout", description: "Should not be written",
  persona: "You collect cited evidence.", vibe: "Collects evidence.",
  remove_plugin_ids: ["tool-bash"]
}, exec);
assert.equal(denied.status, "cancelled");
assert.equal(editor.entries().some((row) => row.options.config.id === "custom-cancelled-scout"), false);
assert.deepEqual(lead.plugins.find((plugin) => plugin.id === "tool-subagent").config.allowedAgentPresets, beforeAllowed);
console.log("pass  rejecting the native preview card writes no preset and no delegation edge");

await assert.rejects(() => draftTool.execute({
  role_id: "custom-duplicate-research-lead", kind: "lead",
  parent_preset_id: "lead-orchestrator", base_preset_id: "team-research",
  name: "Duplicate Research Lead", description: "Must not create a second research team.",
  persona: "You coordinate research work and report verified findings.",
  vibe: "Research coordination.", team: "research", color: "blue"
}, exec), /team id is already assigned/);
console.log("pass  duplicate team ids are rejected before a confirmation card appears");

const created = await draftTool.execute({
  role_id: "custom-evidence-scout", kind: "member",
  parent_preset_id: "team-research", base_preset_id: "research-scout",
  name: "Evidence Scout", description: "Collects primary source evidence.",
  persona: "You locate primary sources and capture relevant evidence. Return precise source references.",
  vibe: "Finds evidence and refuses unsupported claims.",
  emoji: "⌖", remove_plugin_ids: ["tool-bash"]
}, exec);
assert.equal(created.status, "created");
assert.equal(created.spawnable, false);
const childRow = editor.entries().find((row) => row.options.config.id === "custom-evidence-scout");
assert.ok(childRow);
const childMetaPlugin = childRow.options.config.plugins.find((plugin) => plugin.id === "agent-teams-roster-meta");
assert.ok(childMetaPlugin?.config?.payload);
assert.deepEqual(JSON.parse(Buffer.from(childMetaPlugin.config.payload, "base64").toString("utf8")).id, "custom-evidence-scout");
assert.deepEqual(editor.entries().find((row) => row.options.config.id === lead.id).options.config.plugins.find((plugin) => plugin.id === "tool-subagent").config.allowedAgentPresets, beforeAllowed);
const rolePreview = asks.find((request) => request.questions[0].id === "confirm-agent-team-role").questions[0];
assert.ok(rolePreview.detail.includes("PRESET ROW"));
assert.ok(rolePreview.detail.includes("ROSTER ENTRY"));
assert.ok(lookups.includes("configEditor"));
console.log("pass  confirmation creates a preset with the roster record embedded and no spawn edge");

decisions.push(false);
const deniedEdge = await authorizeTool.execute({ parent_preset_id: "team-research", child_preset_id: "custom-evidence-scout" }, exec);
assert.equal(deniedEdge.status, "cancelled");
assert.deepEqual(editor.entries().find((row) => row.options.config.id === lead.id).options.config.plugins.find((plugin) => plugin.id === "tool-subagent").config.allowedAgentPresets, beforeAllowed);
console.log("pass  rejecting the separate delegation card keeps the child blocked");

const authorized = await authorizeTool.execute({ parent_preset_id: "team-research", child_preset_id: "custom-evidence-scout" }, exec);
assert.equal(authorized.status, "authorized");
const savedParent = editor.entries().find((row) => row.options.config.id === lead.id).options.config;
const savedAllowlist = savedParent.plugins.find((plugin) => plugin.id === "tool-subagent").config.allowedAgentPresets;
assert.deepEqual(savedAllowlist, [...beforeAllowed, "custom-evidence-scout"]);
const prefix = savedParent.plugins.find((plugin) => plugin.id === "persona").config.prefix;
assert.ok(prefix.includes("## DSH-enforced delegation boundary"));
assert.ok(prefix.includes("Allowed child preset ids: " + savedAllowlist.join(", ") + "."));
console.log("pass  separate approval adds exactly one child id and updates the parent's persona boundary");

console.log("OK — host authoring lifecycle tests passed.");
rmSync(sandbox, { recursive: true, force: true });
