# CONTEXT — Agent Teams for DeepSeek Harness

**Read this first if you are taking over this repository.** It is written so that
someone who can see only this repository and this document can work on it without
asking questions. Every claim is marked as **verified** (checked against running
code or source), **measured** (a number produced by a command in this repo), or
**unverified** (believed but not proven — do not build on it without checking).

Target platform: **DeepSeek Harness `0.3.0-rc.5`**, desktop, Web GUI.

---

## 1. What this plugin is

One DSH bundle, `@noctyx-devs/dsh-agent-teams`, containing two halves:

| Half | File | What it is |
|---|---|---|
| **Host** | `cordis.patch.yml` | 19 agent-preset declarations: 1 master, 6 team leads, 12 leaf members. Pure YAML, no code. |
| **Browser** | `client.js` | A right-sidebar panel with four views (Tree, Flow, Roster, Coordination), 3,053 lines, no build step, no JSX. |

`index.js` installs the host-side approval policy; `governance.js` classifies risky actions; `roster.json` holds per-agent metadata
for the UI; `scripts/` holds validators; `.github/workflows/ci.yml` runs them.

Measured: 19 preset rows, 288 plugin rows, 1,807 lines of patch. Client: 3,053 lines,
four views, 170 i18n keys. Eight commits, CI green on all of them.

### Why it is one package and not two

The presets and the panel used to be separate bundles. They were merged because
the panel's subject matter **is** the presets — one source of truth for roles,
avatars and the roster instead of two packages kept in step by hand. A DSH package
can declare both `dsh.bundle.patch` and `dsh.client`, so this is supported.

---

## 2. The thesis, and the evidence for it

**Claim.** DSH already implements multi-agent coordination; most plugins either
abandon the native Agent Team or reduce it to a roster. This bundle keeps the
native hierarchy and makes the delegation graph **structurally enforced** rather
than prompt-level.

Two independent pieces of evidence:

1. **Lateral messaging works.** `send_message` has no ancestor requirement — its
   only check is that the target is in the same subagent tree
   (`dsh-subagent/src/manager.ts:1392`). Verified empirically: two sibling agents
   exchanged `PING-42` / `PONG-42` directly, neither contacted the root, and
   `wait_agent` returned on both sides. Transcript in `docs/VERIFICATION.md`.
2. **The delegation graph is enforced at execution.** `allowedAgentPresets`
   becomes the `agent_preset` enum, and `preset-selection.ts:72-73` throws
   `PRESET_NOT_ALLOWED` for any id outside it. This is a structural guarantee, not
   a behavioural hope. Competing plugins state the equivalent rule in prose.

**Consequence worth understanding:** the master can spawn from exactly six presets,
and can spawn a peer of itself by omitting `agent_preset` (which inherits the
parent's composition). It **cannot** author a new preset type: the allowlist is
closed, and it has no `plugin_manager` row and only a read-only `tool-cordis`, so
it cannot even reload a bundle that contained one.

---

## 3. The three levels

Measured tool counts (plugin rows per preset):

| Level | Count | Rows |
|---|---|---|
| Master (`lead-orchestrator`) | 22 | `tool-agent-team`, `persona`, `agent-instructions`, `time-context`, `tool-fs`, `tool-fs-search`, `tool-schedule`, `skill-filesystem`, `tool-skill`, `command-goal`, `tool-goal`, `planning`, `compaction`, `tool-subagent-control`, `tool-subagent`, `tool-web`, `tool-ask-user`, `team-authoring`, `tool-todo`, `tool-cordis`, `present`, `tool-document` |
| Lead (any `team-*`) | 23 | the master's set minus `tool-agent-team` and `team-authoring`, plus `tool-bash`, `tool-pwsh`, `tool-jobs` |
| Leaf (any member) | 9–14 | Role-specific compositions. The scout, reviewer, writer, analyst, designers, QA members and coders now have distinct capability sets. |

### Role differentiation — current state

The six built-in leads still share their common coordinator toolset. The twelve
built-in leaf presets now have role-specific capability sets, measured at 9–14
plugin rows each. The research scout has no runtime/configuration, document,
schedule, presentation or PowerShell tools; the engineering reviewer is
read-only; the documentation writer has no shell. The preset validator checks
that personas do not promise capabilities removed from their tool composition.

Custom roles inherit a known-good preset of the same kind and may only remove
tools or narrow retained tool configuration. The authoring validator rejects
additional plugin rows and reconfiguration of inherited capabilities.

---

## 4. The client panel

Four views in a `ViewSwitcher`, in the right sidebar.

| View | What it renders | Data source |
|---|---|---|
| **Tree** | Hierarchy: master card, agents indented by depth with one guide rail per ancestor level, level badges, three visual weights | `buildModel` over the session's subagent projections |
| **Flow** | The same tree as a node-and-edge diagram: orthogonal elbow edges measured from rendered nodes, coloured by child state, animated only toward running agents | same |
| roster.json | Canonical shipped agent metadata: role identity, grouping keys, remit, tools and spawns. |
| **Coordination** | Four sections: action audit, peer message flow, escalation log, and the contract graph. Audit data comes from persisted Session events; coordination data comes from send_message events and the agentTeam board. |

**Token cost** is read from the real `tokenUsage` projection
(`uncachedInputTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens`) and
summed per agent. **No money figure is shown** — there is no price or rate
projection in the client snapshot, so currency is not derivable and inventing a
rate would be fabrication.

---

## 5. Hard invariants — breaking these breaks the plugin

These are the things that have already caused outages. Treat them as load-bearing.

1. **The client envelope must declare the package name exactly.**
   `window.__ModuleLoader__.load({id:`@noctyx-devs/dsh-agent-teams`,factory:require=>{ …
   `}});`, exactly one `factory:`, `require` only `react` and `react/jsx-runtime`,
   no top-level `export`. A mismatch produces
   *"loaded without registering … via `__ModuleLoader__.load`"*. `node --check`
   cannot see this.
2. **A client bundle is not an ES module.** It must call `__ModuleLoader__.load`
   and **return** `{inject, apply}` from the factory.
3. **Never add a plugin row to a preset whose `inject` list the preset cannot
   satisfy.** A missing service leaves the row pending, the preset fails to
   activate, and DSH's picker silently hides any preset whose `broken` field is
   set. This hid the master preset twice. The specific trap:
   `@deepseek-ai/dsh-tool-workflow` injects `workflowEngine`, which only exists
   inside a `cordis:group` with `isolate: { workflowEngine: true }` plus a
   `workflow-ptc` provider.
4. **A block scalar written at column 0 ends early**, and the host's YAML parser
   then fails the whole overlay. `validate-preset.mjs` checks for it.
5. **The frozen data path.** In `client.js` these must keep their behaviour:
   `buildModel`, `createSource`, `createActivityStore`, `resolveRootId`,
   `findParentId`, `entryName`, `roleLabelOf`, `activityLine`, `taskView`,
   `ownerMatches`, `activityDuration`, `formatDuration`, `asArray`, `valuesOf`,
   `rankOf`, `layoutOf`, `elbowPath`, `measureEdges`, `sameEdges`, `nodeDataOf`,
   `rosterLiveOf`, `hexToRgba`, `ROSTER`, `rosterPalette`. Additive changes to
   `buildModel` are acceptable (two have been made: `boardTasks`, `usageById`).
6. **All motion inside `@media (prefers-reduced-motion: no-preference)`.**
   Currently 7 keyframes and 12 motion rules. `lives` also matches an
   `@keyframes` regex but is a word in a comment, not a keyframe.
7. **CSS tokens only** — `--dsw-alias-*`. The only literal hex is the 7 values in
   `rosterPalette`.
8. **`roster.json` and the `ROSTER` constant in `client.js` must agree.**
   `scripts/sync-roster.mjs` enforces it.

---

## 6. Verified vs unverified

**Verified.** Lateral messaging between siblings (transcript in
`docs/VERIFICATION.md`). The delegation allowlist is enforced at execution. All 19
presets activate. The panel registers in `sidebar.right.pane.tab` as
`@noctyx-devs/dsh-agent-teams`, active.

**Unverified — do not build on these without checking.**
- That the persona text changes behaviour in practice. No session has been
  observed running a real multi-workstream task under the current personas.
- That the verification gate and attempt fencing change outcomes. They are prompt
  policy; nothing enforces them structurally.
- That the coordination surfaces show real data on a live session. They were
  verified against a fake client with a sample board, not against real work.
- Cost attribution for subagents. Each agent's own session buckets are summed; it
  is not confirmed that a parent sees a child's spend the way it expects.

---

## 7. Known limitations

### Structural

| # | Limitation | Detail |
|---|---|---|
| 1 | **Per-role capability differentiation** | Role-specific leaf tool allowlists are implemented on the current branch; live picker activation remains unverified. |
| 2 | **Concurrency ceiling of 8** | `maxActiveSubagents` defaults to 8, **per subagent tree, shared by all descendants**. So 19 preset types exist but at most 8 descendants run at once, and the master draws from the same pool. Raising it is one volatile config field on the `subagent` service. |
| 3 | **`subagent_fork` bypasses the allowlist** | `tool-subagent-fork` sits on the Host plane with no `allowedAgentPresets`, so a master-preset agent also sees a fork tool that accepts no preset and inherits the master's composition. Its depth cap resolves to the service default `1`, so it fires only from depth 0. Closing it means disabling a Host-scope row, which affects every session. |
| 4 | **No capability probe** | The personas assume the Agent Team service is present. If it is off, the master will try to write tasks and fail in a way that reads as a model error rather than a configuration gap. `michengai` degrades to plain subagents instead. |
| 5 | **No auto-dispatch** | DSH never starts a task owner. `blocked_by` is descriptive; someone must notice and act. The master has a persona rule to dispatch mechanical work without asking, but that is policy, not a scheduler. |
| 6 | **No attempt fencing in data** | Attempt numbers live in task prose. A real fence needs a field on the task record. |
| 7 | **No builder≠verifier enforcement** | "Never self-approve" is a persona rule. `contexera` enforces it structurally. |
| 8 | **Teams evaporate with the session** | No durability. `contexera` persists members across restarts. |
| 9 | **The shipped roster baseline is 19** | Custom role rows are written into the active profile through the master-only authoring flow and merged into the panel dynamically. Runtime DSH verification is still pending. |

### Data-shape corrections already discovered

These are places where DSH's documentation and its code disagree. Both were found
the hard way.

- **`send_message` does not return `messageId`.** Both probes reported the field
  absent; it returns a delivery confirmation string. The README describes a
  `messageId`.
- **The board task shape is camelCase and smaller than the prose implies**:
  `id, revision, subject, description, status, blockedBy, writeScopes, ownerId,
  ownerName, ready, writeScopeWarnings`. There is **no** `parent`, `done`,
  `weight` or `note`.

### Other facts that matter

- The preset config schema is exactly `{ id, name, description, order, plugins }`.
  **There is no icon field**, and the client roster carries only
  `{ id, name?, description?, broken? }`. The native preset picker renders every
  preset with the same hardcoded `IconAgentPresetOutlineRegular`, so **avatars are
  only possible in our own panel, never in DSH's picker**.
- `subagentTiming` carries duration only. Token data comes from the separate
  `tokenUsage` projection.
- `send_message` reaches any agent in the tree by name (`lead`, `team-engineering`,
  `team-engineering/eng-coder`). `resolveName` grants no authority of its own.
- The master's `subagent` row sets `allowedAgentPresets` but no `agentPreset`
  default, so omitting the argument inherits the parent's composition.

---

## 8. What it lacks versus the competitors

Researched against `@michengai/dsh-agency-agents` (327★), `@nanmicoder/dsh-agent-teams`
(3,480★), `@contexera/dsh-agent-team` (150★) and `@delthin/dsh-agent-roles`.

| Capability | Ours | Best competitor |
|---|---|---|
| Roster breadth | 19 agents | 331 experts, 22 divisions (`michengai`) |
| Authoring new agents in-app | none | chat-draft + preview + confirm (`michengai`) |
| UI surface | 4 views, avatars, cost, coordination | full panel, `@`-picker, batch ops, task recommendations |
| Structural enforcement | **yes** — harness allowlist | prose rules only (`michengai`, `delthin`) |
| Lateral coordination | **yes, verified** | forbidden (`delthin`), absent (`michengai`), captain-relayed (`nanmicoder`) |
| Plan/approve gate before spawning | none | yes (`nanmicoder`) |
| Quality gates with verdicts | persona only | `review` tasks can only complete with `verdict=pass`, auto-repair (`nanmicoder`) |
| Fence tokens on an event log | none | yes (`@ready22race/dsh-team-task`) |
| Durability across restart | none | yes (`contexera`) |
| Per-role tool allowlists | none | yes (`delthin`) |
| Model fallback chains | none | up to 15 ordered (`delthin`) |
| Tests | validators only | 63 test files, Playwright, 3 CI workflows, 279 runs (`michengai`) |
| Languages | en, zh | 9 (`michengai`) |

The market scan found **no plugin at all** for: a shared blackboard, an
inter-agent escalation policy, conflict resolution (warnings only elsewhere), a
live DAG graph view, or an approval-window policy for team members. That gap is
this bundle's opening.

---

## 9. Decided roadmap

The user chose these after being offered options with tradeoffs.

| Decision | Chosen |
|---|---|
| Roster growth | Author custom leads and members in chat, confirm the draft, then separately approve the parent link |
| Opening view | Live if anything is running, else the roster |
| Coordination surfaces | All four (built) |
| Starting work | Hybrid: auto-start mechanical only |
| Avatar style | Neutral monogram tile and one restrained accent (built) |
| Contract graph | **Always a diagram**, never a list |
| Cost display | Per agent, on hover or expand |
| Density | Expand the live agent, collapse the rest (built) |
| Build order | The three safe surfaces first (built) |

### Authoring — implemented; live DSH verification pending

Flow: describe a role in chat → the master drafts a preset row and its
embedded roster entry → a native approval card shows both → on confirm,
ctx.get('configEditor') inserts the row and DSH's Loader reconciles the
profile → the preset is checked for activation.

The preset and roster entry are validated before and after the write. New
roles are created without tool-subagent or tool-subagent-control. A separate
native approval flow adds exactly one parent-to-child allowedAgentPresets
edge and updates the parent's persona boundary. A member must belong to its
selected lead; the master may authorize only a lead. Creation does not
widen the static master's allowlist.

Custom roster metadata is embedded in the preset row and read from DSH's
preset registry. The package's shipped cordis.patch.yml is never edited
during authoring.

**Live verification pending:** check authoring tools, runtime picker
visibility, approval cards and reload behaviour in DSH 0.3.0-rc.5.
---

## 10. Verification commands

All of these must pass before any change is considered done. No dependencies are
required; the validators parse the patch with their own block reader so that the
bundle's `!!js` expressions are never evaluated.

```bash
node scripts/validate-preset.mjs    # structural graph: ids, orders, allowlists, closed graph
node scripts/validate-roster.mjs    # roster.json against the preset graph
node scripts/sync-roster.mjs        # the embedded ROSTER matches roster.json
node scripts/test-validator.mjs     # negative mutations, each must be rejected
node --check client.js              # syntax
```

`test-validator.mjs` is the reason the validators are trustworthy: it mutates a
copy of the patch into twelve broken states this bundle has actually shipped in and
asserts each is rejected. If you add a check to `validate-preset.mjs`, add a
mutation to `test-validator.mjs`. A validator that never fails proves nothing.

CI runs preset, roster, sync, negative, governance, authoring-core, simulated host-lifecycle and syntax checks on every push.

---

## 11. Repository map

| Path | Purpose |
|---|---|
| `cordis.patch.yml` | The 19 presets. The host half. |
| `client.js` | The panel. The browser half. Envelope, CSS, data path, four views. |
| `roster.json` | Canonical agent metadata: emoji, team colour, remit, tools, spawns. |
| `index.js` | Host-side one-shot approval hook. |
| `governance.js` | Pure risk classifier and approval decision builder. |
| `docs/GOVERNANCE.md` | Approval policy, audit projection, and remaining governance limits. |
| `scripts/validate-preset.mjs` | Structural validation of the preset graph. |
| `scripts/validate-roster.mjs` | Roster against the preset graph. |
| `scripts/sync-roster.mjs` | Embedded `ROSTER` against `roster.json`. |
| `scripts/test-validator.mjs` | Negative tests for the validators. |
| `docs/VERIFICATION.md` | What is proven, with the sibling-messaging transcript. |
| `docs/DETAIL.md` | Store-page text. |
| `locale/en.json`, `locale/zh.json` | Bundle display metadata. |
| `locale/panel-en.json`, `locale/panel-zh.json` | Panel display metadata. **Note:** four locale files for two surfaces is confusing; consolidating them is a reasonable cleanup. |
| `.github/workflows/ci.yml` | Runs the validators on push and pull request. |

---

## 12. How to run it locally

The bundle is linked into the profile at
`~/.dsh/profiles/desktop/`, so `plugin_manager action=install_bundle
target=<this directory>` installs it and `set_bundle` reloads it. Client changes
need a browser reload; client modules are fetched on page load.

A preset change is **not verified until the preset still appears in the picker**.
Config inspection shows a broken preset either way, because a preset that fails to
activate is still registered — it is simply filtered out of the picker.

---

## 13. The standard to aim for

### Recommended defaults if the UI questions go unanswered

Five UI decisions were offered to the user as explicit options and were skipped.
They are not blockers. If no answer arrives, these are the defaults to build to,
with the reasoning — treat them as a starting position, not a mandate, and change
them if the user says otherwise.

| Question | Default | Why |
|---|---|---|
| **Role differentiation** | Per-role tool allowlists, starting with the obvious cuts | The measured gap is real and this is the only change that closes it. Start with: a scout loses `tool-cordis`, `tool-document`, `tool-schedule`, `present` and `tool-pwsh`; `eng-reviewer` becomes read-only (no `tool-bash`, `tool-pwsh`, `tool-fs` write); a writer loses the shell. Smallest blast radius, largest gain in clarity. Model routing is deliberately **not** bundled in — it changes cost and latency on every delegation and needs real-session testing first. |
| **Panel layout** | Keep the four tabs | Zero new chrome, the tabs already work, and the alternative (a nested switcher or a split surface) adds a control for a problem not yet observed. If the Coordination tab's four stacked sections prove cramped, the fix is panel width, not more tabs. |
| **Roster card content** | Avatar, name, remit, and live status; tools and spawns only on expand | The remit is what makes a roster informative rather than a name list. Tools and spawns are the density cost, and they are the first thing to shed when the list grows — so they belong behind expansion rather than on every card. |
| **Density rule** | Live expanded, everything else collapsed to one line | Already built. It answers "what is happening" without hiding "what can I ask for", and it degrades gracefully as the roster grows. |
| **Avatars** | Neutral monograms, no emoji chrome | The name remains legible and the visual system stays minimal; role identity is in the label, not a decorative glyph. |

**One caution for whoever implements role differentiation:** every preset in this
bundle currently has a persona row that describes its role. If tools are removed
from a preset, check the persona does not still tell that agent to use them — a
persona promising a tool it no longer holds produces a model that tries, fails,
and burns a turn. `validate-preset.mjs` is the place to add a check for this.

The user's words: *"I just want this one plugin to be perfect and the best."*

On the current evidence that means, in order:
1. **Differentiate the roles structurally**, not just in prose. Twelve identical
   tool sets is the biggest single gap.
2. **Make authoring safe and real**, including the allowlist question above.
3. **Prove the coordination thesis on real work**, not a fake board. The peer-message
   and escalation surfaces exist precisely to produce that evidence — if the master
   dominates traffic, the thesis is failing and that needs fixing, not hiding.
4. **Close the `subagent_fork` bypass** and **add a capability probe**, both of which
   need explicit user approval because they change host-scope behaviour.
5. **Add real tests.** The validators cover configuration shape; nothing covers the
   client bundle's behaviour beyond the throwaway harnesses used during development.
