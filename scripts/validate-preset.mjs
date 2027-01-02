#!/usr/bin/env node
/**
 * Structural validation for the Agent Teams preset bundle.
 *
 * Runs in CI, so it must not need a DeepSeek Harness installation. It checks the
 * invariants that the bundle depends on and that a careless edit can break — in
 * particular the two failure modes that have previously made the master preset
 * disappear from the picker:
 *
 *   1. a preset that fails to activate is still registered but is filtered out of
 *      the picker, so a broken preset looks fine in config inspection;
 *   2. `allowedAgentPresets` is what makes the delegation graph enforced, so an
 *      allowlist that names a non-existent preset silently widens or narrows it.
 *
 * Exit code 0 means every check passed.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
// An explicit path wins, so the negative tests can point at a mutated copy.
const PATCH = process.argv[2] ? process.argv[2] : join(HERE, '..', 'cordis.patch.yml');

const EXPECTED_TEAMS = [
  'team-research',
  'team-engineering',
  'team-analysis',
  'team-design',
  'team-qa',
  'team-docs',
];

const failures = [];
const notes = [];

const fail = (message) => failures.push(message);
const note = (message) => notes.push(message);

/**
 * Parse the patch file without depending on the `yaml` package.
 *
 * The bundle is validated in CI, where no dependency is installed, and the
 * `!!js` expressions it contains must never be evaluated. A small block parser
 * over the subset this file uses is therefore both sufficient and the safest
 * option: it cannot execute host code.
 */
function parsePatch(text) {
  return parseBlocks(text.replace(/!!js\s+[^\n]*/g, 'null'));
}

/**
 * Minimal YAML reader for the subset this file uses: a list of `- insert:` maps,
 * each holding a list of preset maps with a `config` map.
 *
 * It tracks two things a naive line scanner gets wrong here: a block scalar
 * (`prefix: |`) whose body must be skipped wholesale, because persona prose
 * routinely contains lines that look like keys or list items; and a key with an
 * empty value followed by indented `- ` items, which is a list rather than a
 * scalar.
 */
function parseBlocks(text) {
  const lines = text.split('\n');
  const presets = [];
  let current = null;
  let inPlugins = false;
  let plugin = null;
  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index];
    const line = raw.replace(/\t/g, '  ');
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;

    const indent = line.length - line.trimStart().length;

    // A preset begins at `- id: preset-<name>` with four spaces of indent.
    const presetMatch = trimmed.match(/^- id: (preset-[a-z0-9-]+)$/);
    if (presetMatch && indent === 4) {
      current = { rowId: presetMatch[1], id: null, name: null, order: null, plugins: [] };
      presets.push(current);
      inPlugins = false;
      plugin = null;
      continue;
    }

    if (!current) continue;

    if (indent === 8) {
      const m = trimmed.match(/^id: (.+)$/);
      if (m) { current.id = unquote(m[1]); continue; }
      const n = trimmed.match(/^name: (.+)$/);
      if (n) { current.name = unquote(n[1]); continue; }
      const o = trimmed.match(/^order: (\d+)$/);
      if (o) { current.order = Number(o[1]); continue; }
      if (trimmed === 'plugins:') { inPlugins = true; continue; }
    }

    if (inPlugins && indent === 10 && trimmed.startsWith('- id: ')) {
      plugin = { id: unquote(trimmed.slice(6)), name: null, config: {}, pendingList: null };
      current.plugins.push(plugin);
      continue;
    }

    if (!inPlugins || !plugin) continue;

    // A block scalar: collect its body, which may look like anything at all.
    const block = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*[|>][+-]?\s*$/);
    if (block) {
      const body = [];
      let cursor = index + 1;
      for (; cursor < lines.length; cursor += 1) {
        const inner = lines[cursor].replace(/\t/g, '  ');
        const innerIndent = inner.length - inner.trimStart().length;
        if (inner.trim() !== '' && innerIndent <= indent) break;
        body.push(inner);
      }
      plugin.config[block[1]] = body.join('\n').trim();
      plugin.pendingList = null;
      index = cursor - 1;
      continue;
    }

    if (indent === 12) {
      const n = trimmed.match(/^name:\s*(.+)$/);
      if (n) plugin.name = unquote(n[1]);
      continue;
    }

    if (indent === 14) {
      const k = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
      if (!k) continue;
      const key = k[1];
      const value = k[2];
      if (value === '') {
        // A bare key: a list if indented items follow, else a null scalar.
        plugin.config[key] = [];
        plugin.pendingList = key;
      } else {
        plugin.config[key] = unquote(value);
        plugin.pendingList = null;
      }
      continue;
    }

    if (indent >= 16) {
      const item = trimmed.match(/^-\s*(.+)$/);
      if (item && plugin.pendingList) {
        plugin.config[plugin.pendingList].push(unquote(item[1]));
      }
      continue;
    }
  }

  return { __presets: presets };
}

const unquote = (value) => String(value).trim().replace(/^['"]|['"]$/g, '');

/** Normalise either parser's output into a preset list. */
function collectPresets(parsed) {
  if (Array.isArray(parsed?.__presets)) return parsed.__presets;
  const rows = [];
  for (const entry of Array.isArray(parsed) ? parsed : []) {
    for (const row of entry?.insert ?? []) {
      const config = row?.config;
      if (!config || typeof config !== 'object') continue;
      if (typeof config.id !== 'string' || config.id === '') continue;
      rows.push({
        rowId: row.id,
        id: config.id,
        name: config.name,
        order: config.order,
        plugins: config.plugins ?? [],
      });
    }
  }
  return rows;
}

// ------------------------------------------------------------------ checks

const text = readFileSync(PATCH, 'utf8');
const presets = collectPresets(parsePatch(text));

note(`parsed ${presets.length} preset(s)`);

if (presets.length === 0) {
  fail('no presets were parsed — the file shape changed or the parser is wrong');
}

// 1. Every preset has the identity fields the picker needs.
for (const preset of presets) {
  if (!preset.id) fail(`${preset.rowId}: missing config.id`);
  if (!preset.name) fail(`${preset.id}: missing config.name (the picker shows this)`);
  if (typeof preset.order !== 'number') fail(`${preset.id}: missing numeric config.order`);
  if (preset.rowId !== `preset-${preset.id}`) {
    fail(`${preset.rowId}: row id should be "preset-${preset.id}"`);
  }
}

// 2. Ids and orders are unique. A duplicate order is a picker ambiguity.
const ids = presets.map((p) => p.id);
for (const id of new Set(ids)) {
  if (ids.filter((x) => x === id).length > 1) fail(`duplicate preset id: ${id}`);
}
const orders = presets.map((p) => p.order).filter((o) => typeof o === 'number');
for (const order of new Set(orders)) {
  if (orders.filter((x) => x === order).length > 1) fail(`duplicate order value: ${order}`);
}

// 3. Every preset carries a persona with a non-empty prefix.
for (const preset of presets) {
  const persona = preset.plugins.find((p) => p.id === 'persona');
  if (!persona) { fail(`${preset.id}: no persona row`); continue; }
  const prefix = persona.config?.prefix;
  if (typeof prefix !== 'string' || prefix.trim() === '') {
    fail(`${preset.id}: persona has no prefix`);
  }
}

// 4. The allowlists form a closed graph over real presets.
const idSet = new Set(ids);
const subagentOf = (preset) => preset.plugins.find((p) => p.id === 'tool-subagent');

const master = presets.find((p) => p.id === 'lead-orchestrator');
if (!master) {
  fail('the master preset lead-orchestrator is missing');
} else {
  const sub = subagentOf(master);
  if (!sub) {
    fail('master: no tool-subagent row, so it cannot delegate');
  } else {
    const allow = sub.config?.allowedAgentPresets ?? [];
    if (!Array.isArray(allow) || allow.length === 0) {
      fail('master: allowedAgentPresets is empty, so the agent_preset enum is absent');
    } else {
      for (const id of allow) {
        if (!idSet.has(id)) fail(`master: allowlist names unknown preset "${id}"`);
      }
      const missing = EXPECTED_TEAMS.filter((t) => !allow.includes(t));
      if (missing.length) fail(`master: allowlist is missing ${missing.join(', ')}`);
      const extra = allow.filter((id) => !EXPECTED_TEAMS.includes(id));
      if (extra.length) fail(`master: allowlist contains non-team preset(s) ${extra.join(', ')}`);
    }
  }
}

// Authoring and delegation approval belong to the master only. They must not
// be visible to team leads or leaves.
const authoringId = 'team-authoring';
const authoringName = '@noctyx-devs/dsh-agent-teams/authoring';
const authoringRows = presets.filter((preset) => preset.plugins.some((plugin) => plugin.id === authoringId || plugin.name === authoringName));
if (!authoringRows.some((preset) => preset.id === 'lead-orchestrator')) {
  fail('master: missing the master-only Agent Teams authoring plugin');
}
for (const preset of authoringRows) {
  if (preset.id !== 'lead-orchestrator') fail(preset.id + ': Agent Teams authoring must not be mounted outside the master');
}
// 5. Each team lead spawns exactly its own members, and no member can spawn.
const members = presets.filter((p) => p.id !== 'lead-orchestrator' && !EXPECTED_TEAMS.includes(p.id));
const leads = presets.filter((p) => EXPECTED_TEAMS.includes(p.id));

for (const lead of leads) {
  const sub = subagentOf(lead);
  if (!sub) { fail(`${lead.id}: a team lead has no tool-subagent row`); continue; }
  const allow = sub.config?.allowedAgentPresets ?? [];
  if (!Array.isArray(allow) || allow.length === 0) {
    fail(`${lead.id}: allowedAgentPresets is empty`);
    continue;
  }
  for (const id of allow) {
    if (!idSet.has(id)) fail(`${lead.id}: allowlist names unknown preset "${id}"`);
    if (EXPECTED_TEAMS.includes(id)) fail(`${lead.id}: a lead must not be able to spawn another lead (${id})`);
    if (id === 'lead-orchestrator') fail(`${lead.id}: a lead must not be able to spawn the master`);
  }
  if (allow.length > 2) {
    note(`${lead.id}: spawns ${allow.length} members (the design assumes two)`);
  }
}

for (const member of members) {
  if (subagentOf(member)) {
    fail(`${member.id}: a leaf member mounts tool-subagent and can delegate`);
  }
}

// 6. Every allowlisted member is reachable from exactly one lead.
const claimed = new Map();
for (const lead of leads) {
  const allow = subagentOf(lead)?.config?.allowedAgentPresets ?? [];
  for (const id of allow) {
    if (claimed.has(id)) fail(`${id}: claimed by both ${claimed.get(id)} and ${lead.id}`);
    claimed.set(id, lead.id);
  }
}
for (const member of members) {
  if (!claimed.has(member.id)) fail(`${member.id}: not reachable from any team lead`);
}

// 7. Role capability boundaries are intentional, not cosmetic persona prose.
const pluginOf = (preset, id) => preset.plugins.find((plugin) => plugin.id === id);
const requireAbsent = (presetId, pluginIds, label) => {
  const preset = presets.find((item) => item.id === presetId);
  if (!preset) return;
  for (const pluginId of pluginIds) {
    if (pluginOf(preset, pluginId)) fail(label + ': ' + presetId + ' must not mount ' + pluginId);
  }
};
requireAbsent('research-scout', ['tool-cordis', 'tool-document', 'tool-schedule', 'present', 'tool-pwsh'], 'research capability boundary');
requireAbsent('eng-reviewer', ['tool-bash', 'tool-pwsh', 'tool-schedule', 'tool-cordis', 'present', 'tool-document', 'tool-ask-user'], 'reviewer capability boundary');
requireAbsent('docs-writer', ['tool-bash', 'tool-pwsh'], 'writer capability boundary');
const reviewer = presets.find((item) => item.id === 'eng-reviewer');
if (reviewer) {
  const fsTool = pluginOf(reviewer, 'tool-fs');
  if (!fsTool) fail('eng-reviewer: read-only review requires tool-fs for source reads');
  else for (const key of ['write', 'edit', 'applyPatch']) if (fsTool.config?.[key] !== 'false') fail('eng-reviewer: tool-fs ' + key + ' must be explicitly false');
  const prefix = pluginOf(reviewer, 'persona')?.config?.prefix ?? '';
  if (!/strictly read-only/i.test(prefix) || /write the deliverable at the path/i.test(prefix)) fail('eng-reviewer: persona must promise read-only review and no file deliverable');
}

// 8. The master must not mount a second Agent Team service. It re-registers
//    `agentTeams`, which the Host root already provides, and the resulting
//    activation failure hides the preset from the picker.
for (const preset of presets) {
  const team = preset.plugins.find((p) => p.name === '@deepseek-ai/dsh-agent-team');
  if (team) fail(`${preset.id}: mounts @deepseek-ai/dsh-agent-team, which the Host root already provides`);
}

// 9. A row that injects a service the preset does not provide leaves the preset
//    pending, which hides it from the picker. Known offenders are listed here
//    because the inject metadata is not available without a DSH installation.
const NEEDS_EXTERNAL_SERVICE = new Map([
  ['@deepseek-ai/dsh-tool-workflow', 'workflowEngine (provided only inside a cordis:group with isolate: { workflowEngine: true })'],
]);
for (const preset of presets) {
  for (const plugin of preset.plugins) {
    const reason = NEEDS_EXTERNAL_SERVICE.get(plugin.name);
    if (reason) {
      fail(`${preset.id}: mounts ${plugin.name}, which injects ${reason}. Wrap it in a cordis:group with the matching isolate entry and a provider beside it.`);
    }
  }
}

// 10. Every non-empty line at column 0 must be a top-level `- insert:` row.
//
// This file is a list of `- insert:` entries, so nothing else belongs at
// column 0. A line there that is not one is almost always a block scalar that
// ended early — for example a `prefix: |` whose inserted body was written at
// column 0. The host's YAML parser then reads the following line as a bare node
// and fails with "Unexpected alias at node end", which breaks the whole overlay.
// A lenient block parser cannot see this, so it is checked explicitly.
const rawLines = text.split('\n');
for (let index = 0; index < rawLines.length; index += 1) {
  const line = rawLines[index];
  const trimmed = line.trim();
  if (trimmed === '' || trimmed.startsWith('#')) continue;
  if (/^- insert:\s*$/.test(line)) continue;
  if (/^\s/.test(line)) continue;
  fail(`line ${index + 1}: unexpected top-level content, usually a block scalar that ended early: ${trimmed.slice(0, 70)}`);
}

// ------------------------------------------------------------------ report

for (const message of notes) console.log(`note  ${message}`);
if (failures.length) {
  console.error('');
  for (const message of failures) console.error(`FAIL  ${message}`);
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log(`\nOK — ${presets.length} presets, ${leads.length} teams, ${members.length} members, closed delegation graph.`);
