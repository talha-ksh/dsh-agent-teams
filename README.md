# Agent Teams for DeepSeek Harness

A master orchestrator plus six specialist teams: **nineteen agent presets** with a
closed delegation allowlist, lateral team coordination, and one shared task board.

Work is routed by *preset selection* rather than by the model improvising a
delegation tree, so what an agent may spawn is enforced by the harness, not
hoped for in a prompt.

[![DSH](https://img.shields.io/badge/dsh-0.3.0--rc.5-4f8cff)](#requirements)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

Lateral coordination is **empirically verified**, not just argued from source:
two sibling agents exchanged messages directly without touching the root. See
[docs/VERIFICATION.md](docs/VERIFICATION.md) for the transcript, and for the
claims that remain unverified.

**Working on this repository?** Read [CONTEXT.md](CONTEXT.md) first. It records the
architecture, the hard invariants that have already caused outages, every known
limitation, the verified-versus-unverified split, and the decided roadmap. The
competitive research behind it is in [docs/COMPETITOR-RESEARCH.md](docs/COMPETITOR-RESEARCH.md)
and [docs/MARKET-SCAN.md](docs/MARKET-SCAN.md).

---

## Why this exists

Most "multi-agent" setups in DSH route every hand-off through the root agent. That
makes the root a serial bottleneck and leaves the teams unaware of what their
siblings are doing — so they duplicate work and re-derive facts the board already
holds.

This bundle fixes that in the **persona layer**, not the plugin layer:

- **Lateral messaging is the default.** Every team lead is told it can message
  its five siblings directly, and how to address any member by its full path.
- **The board is the blackboard.** The master writes the plan *before* delegating,
  with `write_scopes` and a **contract task** per cross-team interface. Teams read
  durable facts instead of asking the master.
- **The master has an escalation ladder.** Point at the board → tell the teams to
  settle it → decide only scope/priority/plan-of-record → escalate to the user
  only for genuinely user-owned decisions.

The delegation graph and task board remain native DSH capabilities. This package
adds the role-specific tool boundaries, a host-side approval policy, and a
session-backed action audit in the right-sidebar Coordination view.

---

## Roster

| Preset id | Role | Spawns |
|---|---|---|
| `lead-orchestrator` | Master Orchestrator: classifies the request, briefs the leads, integrates their results | the six team leads |
| `team-research` | Research Team Lead: external evidence, citations, synthesis | `research-scout`, `research-analyst` |
| `team-engineering` | Engineering Team Lead: scoped implementation and review | `eng-coder`, `eng-reviewer` |
| `team-analysis` | Analysis Team Lead: data, measurement, defensible conclusions | `analysis-data`, `analysis-model` |
| `team-design` | Design Team Lead: interface structure and user-facing wording | `design-ux`, `design-content` |
| `team-qa` | QA Team Lead: independent verification against acceptance criteria | `qa-tester`, `qa-verifier` |
| `team-docs` | Documentation Team Lead: the written deliverable | `docs-writer`, `docs-editor` |
| `research-scout` | Finds and extracts sources | none |
| `research-analyst` | Synthesises sources into a cited answer | none |
| `eng-coder` | Implements one scoped change and runs its checks | none |
| `eng-reviewer` | Read-only review of a diff, ranked defects | none |
| `analysis-data` | Collects, cleans, and summarises data reproducibly | none |
| `analysis-model` | Builds and stress-tests the reasoning over that data | none |
| `design-ux` | Structure, states, and interaction | none |
| `design-content` | Names, labels, and copy | none |
| `qa-tester` | Executes checks and reproduces failures | none |
| `qa-verifier` | Re-checks claimed fixes and disputed results | none |
| `docs-writer` | Drafts one scoped section from verified facts | none |
| `docs-editor` | Verifies and unifies the assembled document | none |

---

## How routing works

Every `subagent` tool instance in this bundle is configured with `provider: spawn`
and an `allowedAgentPresets` allowlist. The allowlist becomes the `agent_preset`
enum the model sees, and only the in-process spawn provider supports preset
selection.

- The master's instance lists exactly the six team-lead ids, so the master can
  only start a lead.
- Each lead's instance lists only its own two member ids.
- Members mount no `subagent` row and no `tool-subagent-control` row: they are
  leaves and report back to their lead through the completion notice.

`maxDepth` bounds each level: the master's instance allows 3, each lead's 2.

The master deliberately has **no shell and no background-job tools**: it inspects
and verifies with read, search, web, and inspection tools, and any command that
must run belongs to a team.

---

## How the teams coordinate

This is the part that makes the bundle useful rather than decorative.

**Messaging.** `send_message` in DSH has no ancestor requirement — its only check
is that the target is in the same subagent tree
(`dsh-subagent/src/manager.ts:1392`). So a lead can message a sibling lead, and a
member can address `team-research/research-scout`. Every lead persona names its
five siblings, the addressing rule, and *when* to message laterally:

- a contract or interface decision is needed;
- a file they are about to write is also needed by a sibling;
- a sibling already holds the evidence;
- a dependency is being handed over.

**Escalation.** Escalate to the master only when the decision is the user's, when
two teams disagree and cannot resolve it, when write scopes collide and neither
will yield, or when the work changes the plan of record. Escalations are one
paragraph, not a transcript.

**The board.** One task per workstream with `write_scopes`; a contract task per
cross-team interface, with the downstream task `blocked_by` it. `write_scopes`
are advisory in DSH, not a lock, so the contract task is what actually prevents
two teams editing the same file.

---

## Governance and audit

- Tool visibility is differentiated by role; the engineering reviewer is
  read-only and the documentation writer has no shell.
- Destructive operations, protected configuration/credential files, and
  destructive shell commands pass through DSH's native one-shot approval gate.
  Missing approval support fails closed.
- The Coordination view includes recent tool-call/result and approval history
  from DSH's persisted Session events.

See [docs/GOVERNANCE.md](docs/GOVERNANCE.md) for the policy matrix and boundaries.
Task-board writeScopes are still advisory, not per-task filesystem locks, and
custom roles can be drafted and confirmed in chat; their roster records are read from DSH's preset registry.

---
## Creating custom roles

The master exposes two tools for role growth:

- agent_teams_draft_role drafts a role from a known-good preset of the same
  kind, removes delegation by default, checks persona/tool consistency and
  shows the preset row plus roster entry in one native approval card. On
  approval, DSH's configEditor inserts the profile row and reconciles it.
- agent_teams_authorize_role is a separate second approval. It adds exactly
  one child id to its declared parent's allowedAgentPresets and updates the
  parent's delegation-boundary text. A role cannot be spawned before this.

The authoring tools are mounted only on the master. Members cannot author
roles or widen their own delegation boundary. If configEditor is unavailable
in the active profile, the tool reports the missing service explicitly.

---
## Limits worth knowing

| Limit | Value | Source |
|---|---|---|
| Concurrent agents | **8** (default) | `dsh-subagent` `maxActiveSubagents` |
| Scope of that limit | per subagent tree, shared by **all** descendants | `dsh-subagent/src/index.ts:237` |
| Tasks on the board | 256 | `dsh-base` `maxTasks` |
| Tree depth | 3 | this bundle's `maxDepth` |

So although nineteen preset types exist, at most **eight descendants run at
once**, and the master, leads and members all draw from that same pool. To raise
it, override `maxActiveSubagents` on the `subagent` service in your profile:

```yaml
- id: subagent
  name: "@deepseek-ai/dsh-subagent"
  config:
    maxActiveSubagents: 24
```

That field is `.volatile()`, so it applies without a restart. Budget for the
token cost: multi-agent work burns roughly an order of magnitude more tokens than
a direct conversation.

---

## Requirements

- DeepSeek Harness `^0.3.0-rc.5`
- The Agent Team service and board tools, which the base composition supplies

---

## Install

From a checkout:

```powershell
plugin_manager action=install_bundle target=<path-to-this-repo>
```

Then enable the bundle. Pick **Master Orchestrator** as the agent preset for a
session that should route work.

---

## Extending with a new team

1. Add two member presets to `cordis.patch.yml`, each a leaf: persona,
   `agent-instructions`, `time-context`, the shell rows, `tool-fs`,
   `tool-fs-search`, `tool-skill` + `skill-filesystem`, `tool-todo`, and the
   compaction group. No `subagent` row.
2. Add a team-lead preset: the standard working tool set, `tool-subagent-control`,
   and a `subagent` row whose `allowedAgentPresets` names only the two new
   members, with `maxDepth: 2`.
3. Add the new lead id to the master's `allowedAgentPresets`.
4. Give every new preset a distinct `order` and a `preset-<id>` row id, and keep
   the persona short: it is a fixed prompt cost on every request.
5. Reinstall the bundle and confirm the new rows appear under **Plugins**.

---

## Two rules that will save you a day

**Check a plugin's `inject` list before adding a row to a preset.** If the row
needs a service the preset does not provide, it stays *pending*, the preset fails
to activate, and DSH's picker silently hides any preset whose `broken` field is
set. This has hidden the master preset twice during development.

The specific trap: `@deepseek-ai/dsh-tool-workflow` injects `workflowEngine`,
which only exists inside a `cordis:group` with `isolate: { workflowEngine: true }`
plus a `workflow-ptc` provider. Adding the row without that group removes the
preset from the picker.

**A preset edit is not verified until the preset still appears in the picker.**
Config inspection shows the row either way, because a broken preset is still
registered — it is simply filtered out of the picker.

---

## Known limits and roadmap

Not yet implemented, and the reasons are documented in the issue tracker:

- **No auto-dispatch.** The board has `blocked_by`, but DSH never starts an owner
  on its own — "task readiness never starts an owner". Someone must still notice
  and act. A dispatching scheduler would be a separate plugin.
- **No attempt fencing.** If a member is replaced, a late update can overwrite a
  newer result; the board's `done` field is a count, not a version.
- **No builder/verifier gate.** "Never claim work you did not verify" is a prompt
  rule, not a structural one.
- **No per-role tool allowlists.** Every leaf gets the same broad tool set.
- **`subagent_fork` bypasses the preset enum.** It is on the Host plane with no
  `allowedAgentPresets`, so a master-preset agent can also see a fork tool that
  accepts no preset.

---

## Files

- `cordis.patch.yml` — the nineteen preset declarations.
- `locale/en.json`, `locale/zh.json` — display metadata.
- `docs/DETAIL.md` — the detail page text.
- `docs/VERIFICATION.md` — what was tested, what passed, and what is still
  unverified.
- `icon.svg` — the bundle icon.

## License

MIT — see [LICENSE](LICENSE).
