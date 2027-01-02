# Governance

Agent Teams keeps the authority boundary in DeepSeek Harness. It never
maintains a parallel delegation allowlist or widens allowedAgentPresets
as a side effect of drafting a role.

## Role policies

Specialist presets mount only the tools required by their remit. The
engineering reviewer has filesystem reads enabled and writes, edits, and
patches disabled. The research scout and documentation writer have narrower
tool surfaces; leaf roles do not receive the user-approval tool.

## Approval windows

The host plugin listens to DSH's tools/pre-execute waterfall and returns
kind=ask for actions that need a human decision. DSH's native approval
service grants only allowed-once; rejection, cancellation, a missing
answerer, or an unavailable approval service fails closed.

Approval is requested for destructive operations, external side effects,
persistent Harness configuration changes, protected credential/deployment
files, and recognized destructive shell commands.

Ordinary workspace edits remain under DSH's filesystem sandbox policy.
This avoids prompting twice when DSH already needs approval for a sandbox
escalation.

## Custom role authoring

The master alone mounts two authoring tools:

1. agent_teams_draft_role drafts a role from a known-good preset of the same
   kind, removes delegation by default, checks that the persona does not
   promise missing tools, and shows the complete preset row plus roster
   record in a native approval card. Nothing is written before approval.
2. agent_teams_authorize_role is a separate approval. It adds exactly one
   child id to the selected parent's allowedAgentPresets, then updates the
   parent's persona with the exact enforced child list. A lead may authorize
   only a member in its own team and colour; the master may authorize only a lead.

Both flows use ctx.get('configEditor'), never edit YAML directly, and run
preset and roster validation before and after writes. configEditor insert,
edit, and remove reconcile the profile through DSH's Loader. Creation does
not grant spawn permission; the second tool is never called automatically.

Custom roster metadata is embedded in the preset row. The Client reads it
and the live allowed-child list from the DSH preset registry; the shipped
roster.json remains the static baseline and is not hand-edited at runtime.

## Audit

The Coordination view reconstructs a readable action timeline from DSH's
persisted Session events:

- tool call/result pairs with actor, action summary, returned excerpt and outcome;
- approval requests and the reason presented to the human;
- the matching one-shot approval outcome.

The panel keeps a bounded recent window per active team Session. The Session
event history remains the durable record; the panel is a recent view, not a
second audit database. Returned text is shortened and common credential
patterns are redacted before display.

## Boundaries and remaining live checks

- No agent can widen its own delegation boundary automatically.
- The approval hook can ask for a decision or delegate; it cannot grant
  permission itself. A missing approval channel is a denial.
- DSH task-board writeScopes remain advisory; the filesystem sandbox enforces
  workspace boundaries, not per-task path lists. Per-task path enforcement
  is not implemented here.
- Model-class pinning is not implemented by this plugin.
- Runtime picker visibility, the native approval card and the live sidebar
  projection still need a check in a running DSH 0.3.0-rc.5 profile.
