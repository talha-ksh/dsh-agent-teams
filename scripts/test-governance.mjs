import assert from "node:assert/strict";
import { approvalDecision, classifyToolCall } from "../governance.js";
import { apply } from "../index.js";

const cases = [
  ["safe read is unattended", { name: "read", arguments: { file_path: "README.md" } }, undefined],
  ["new workspace file is unattended", { name: "write", arguments: { file_path: "notes.md", content: "draft" } }, undefined],
  ["ordinary workspace edit is unattended", { name: "edit", arguments: { file_path: "src/app.js" } }, undefined],
  ["credential overwrite requires approval", { name: "write", arguments: { file_path: ".env", content: "TOKEN=x" } }, "protected-file"],
  ["sandbox escalation uses DSH approval without a duplicate prompt", { name: "write", arguments: { file_path: "../secrets/.env", sandbox_permissions: "require_escalated", justification: "Needed for the deployment" } }, undefined],
  ["deployment config edit requires approval", { name: "edit", arguments: { file_path: "Caddyfile" } }, "protected-file"],
  ["harness patch requires approval", { name: "apply_patch", arguments: { patch: "*** Update File: cordis.patch.yml" } }, "protected-file"],
  ["delete requires approval", { name: "delete", arguments: { path: "old.db" } }, "irreversible"],
  ["configuration changes require approval", { name: "cordis", arguments: { operation: "set" } }, "configuration"],
  ["destructive shell requires approval", { name: "pwsh", arguments: { command: "Remove-Item -Recurse -Force ./dist" } }, "destructive-shell"],
  ["git push requires approval", { name: "bash", arguments: { command: "git push origin main" } }, "destructive-shell"],
  ["read-only shell work stays unattended", { name: "bash", arguments: { command: "git status --short" } }, undefined],
];

for (const [label, exec, expected] of cases) {
  const result = classifyToolCall(exec);
  assert.equal(result?.category, expected, label);
  const decision = approvalDecision(exec);
  assert.equal(decision?.kind, expected ? "ask" : undefined, label + " decision");
  if (decision) {
    assert.ok(decision.reason.includes(exec.name), label + " reason names tool");
    assert.equal(decision.displayReason.en.length > 0, true, label + " has a human-facing explanation");
  }
  console.log("pass  " + label);
}

let hookName;
let hook;
apply({ on(name, handler) { hookName = name; hook = handler; } });
assert.equal(hookName, "tools/pre-execute");
let delegated = false;
const safe = await hook({ name: "read", arguments: { file_path: "README.md" } }, async () => {
  delegated = true;
  return { kind: "allow" };
});
assert.deepEqual(safe, { kind: "allow" });
assert.equal(delegated, true);
delegated = false;
const gated = await hook({ name: "delete", arguments: { path: "old.db" } }, async () => {
  delegated = true;
  return { kind: "allow" };
});
assert.equal(gated.kind, "ask");
assert.equal(delegated, false);
console.log("pass  host hook delegates safe calls and gates destructive calls");
console.log("OK — " + (cases.length + 1) + " governance policy cases passed.");

