/**
 * Conservative approval policy for actions with destructive or external effects.
 * DSH's native approval service owns the one-shot decision and durable
 * approval/asked + approval/decided events. Workspace writes remain governed
 * by DSH's filesystem sandbox so this layer does not create duplicate prompts.
 */

const DESTRUCTIVE_SHELL = [
  /\brm\s+-rf?\b/i,
  /\bremove-item\b/i,
  /\bdel(?:ete)?\b/i,
  /\bformat(?:-volume)?\b/i,
  /\bgit\s+(?:push|reset\s+--hard|clean\s+-fd)\b/i,
  /\b(?:shutdown|restart-computer|stop-computer)\b/i,
  /\bterraform\s+destroy\b/i,
  /\bkubectl\s+delete\b/i,
  /\bdocker\s+(?:rm|system\s+prune)\b/i,
];

const IRREVERSIBLE_TOOL_NAMES = new Set([
  "delete",
  "remove",
  "move",
  "rename",
  "publish",
  "deploy",
  "send_email",
  "send_message_external",
  "purchase",
  "charge",
  "transfer",
  "refund",
  "revoke",
]);

const PROTECTED_TARGET = /(?:^|[\\/\s"'(])(?:\.env(?:\.[\w.-]+)?|[^\\/\s"'(]*\.(?:pem|key|p12|pfx)|id_rsa|id_ed25519|authorized_keys|credentials?(?:\.json)?|secrets?(?:\.ya?ml|\.json)?|cordis\.patch\.ya?ml|package(?:-lock)?\.json|bun\.lockb?|pnpm-lock\.yaml|yarn\.lock|\.github[\\/]workflows|docker-compose(?:\.ya?ml)?|Dockerfile|Caddyfile|nginx\.conf)(?=$|[\\/\s"' ):])/i;

function argsOf(value) {
  if (value && typeof value === "object") return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : { raw: value };
    } catch {
      return { raw: value };
    }
  }
  return {};
}

export function classifyToolCall(exec) {
  const name = String(exec?.name ?? "").trim().toLowerCase();
  const args = argsOf(exec?.arguments);

  if (IRREVERSIBLE_TOOL_NAMES.has(name)) {
    return { category: "irreversible", reason: `The ${name} action can have an external or destructive effect.` };
  }

  if (["write", "edit", "apply_patch"].includes(name)) {
    if (args.sandbox_permissions !== undefined || args.justification !== undefined) return undefined;
    const target = [args.file_path, args.path, args.target, args.destination, args.patch, args.diff, args.raw]
      .filter((value) => typeof value === "string")
      .join("\n");
    if (PROTECTED_TARGET.test(target)) {
      return { category: "protected-file", reason: "The target appears to be a credential, deployment, package, or harness configuration file." };
    }
  }

  if (name === "cordis" || name === "config_edit" || name === "config_write") {
    return { category: "configuration", reason: "This action can change persistent DeepSeek Harness configuration." };
  }

  if (name === "bash" || name === "pwsh" || name === "terminal_send") {
    const command = String(args.command ?? args.text ?? "");
    if (DESTRUCTIVE_SHELL.some((pattern) => pattern.test(command))) {
      return { category: "destructive-shell", reason: "The command appears to delete, overwrite, publish, deploy, or otherwise make a hard-to-reverse change." };
    }
  }

  return undefined;
}

export function approvalDecision(exec) {
  const risk = classifyToolCall(exec);
  if (!risk) return undefined;
  const toolName = String(exec?.name ?? "tool");
  return {
    kind: "ask",
    reason: `Human approval required for ${toolName}: ${risk.reason}`,
    displayReason: {
      en: `Review this action before it runs. ${risk.reason}`,
    },
  };
}

