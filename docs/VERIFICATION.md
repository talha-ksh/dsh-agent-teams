# Verification

Claims in this bundle, and how each one was checked. Anything not listed here is
unverified.

## Verified: a subagent can message a sibling directly

**Claim.** Team leads can coordinate with each other without routing through the
master, and a member can address another team's member by its full path.

**Why it should hold.** `send_message` resolves the target name and sends. Its
only authorisation check is that the target is in the same subagent tree:

```ts
if (activation.root !== root) throw new SubagentError(
  'target belongs to another subagent tree', 'UNAUTHORIZED')
```

There is no ancestor requirement. `resolveName` accepts `lead`, a full path, or a
Session id, and grants no authority of its own.

**How it was tested.** Two sibling subagents were spawned in the same tree with
instructions to message each other and report the verbatim result. Neither was
told to contact the root.

**Result.**

```
probe-a → probe-b   "PING-42"   message delivered to agent probe-b
probe-b   wait      timedOut: false   (reply arrived during the wait)
probe-b → probe-a   "PONG-42"   message delivered to agent probe-a
probe-a   wait      timedOut: false
```

Neither agent messaged `lead`. The exchange was direct and bidirectional, so the
coordination path does not depend on a relay.

**Incidental finding.** `send_message` returns a delivery confirmation string,
not the `messageId` field its README describes. Both probes reported the field
absent. The tool contract and the documentation disagree; treat any code that
reads `messageId` off the result as untested.

## Verified: the delegation graph is harness-enforced

**Claim.** The master can only start one of the six team leads, and a lead can
only start its own two members.

**How.** Every `subagent` row in this bundle sets `allowedAgentPresets`, which
becomes the `agent_preset` enum the model sees, validated at execution. The
master's list contains exactly the six team ids; each lead's contains exactly its
two members.

**Caveat.** `subagent_fork` is mounted on the Host plane without an
`allowedAgentPresets` allowlist, so a master-preset agent also sees a fork tool
that accepts no preset and inherits the master's own composition. Its depth cap
resolves to the service default of `1`, so it can only fire from depth 0. The
six-team enum is therefore advisory for `subagent` and **unenforced for
`subagent_fork`**.

## Verified: the preset activates

All nineteen presets register with status `schema` and the master appears in the
picker. This matters because a preset that fails to activate is still registered
but is silently filtered out of the picker, which is how the master preset
disappeared twice during development.

## Not verified

- **That the personas change behaviour in practice.** The Coordination sections
  were written and validated for syntax, but no session has yet been observed
  running a real multi-workstream task with them.
- **That the verification gate and attempt fencing change outcomes.** They are
  prompt policy; nothing enforces them structurally.
- **Market-plugin compatibility with the host this bundle targets.** Only one
  competing plugin names `0.3.0-rc.5` in its own matrix.

## Current branch status (2026-12-28)

The original activation result above is the pre-differentiation baseline. The
current branch passes the 19-preset closed-graph validator, roster and embedded
roster sync, 12 negative graph/capability mutations, 13 governance policy cases,
10 authoring-core cases, the simulated host authoring lifecycle, the client
envelope test, and JavaScript syntax checks.

The authoring host simulation verifies the native approval request shape,
draft cancellation, configEditor insert/reconcile, embedded roster consistency,
a separate rejected delegation request, and the one-edge approved update.
It is not a substitute for a live DSH profile.

Still unverified in a running DSH 0.3.0-rc.5 desktop profile: activation and
native picker visibility of all 19 shipped presets after role cuts, custom
profile-row activation after configEditor insert, the native approval card,
the remote dynamic roster read, and the live Coordination audit projection.
Those runtime checks remain release gates.
