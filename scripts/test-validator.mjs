#!/usr/bin/env node
/**
 * Negative tests for validate-preset.mjs.
 *
 * A validator that never fails proves nothing. Each case below mutates a copy of
 * the real patch in a way that corresponds to a bug this bundle has actually
 * had, and asserts that the validator rejects it.
 */

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PATCH = join(HERE, '..', 'cordis.patch.yml');
const VALIDATOR = join(HERE, 'validate-preset.mjs');
// Normalise line endings: a checkout on Windows may have written CRLF, and the
// mutations below are written against LF. The validator itself tolerates either.
const source = readFileSync(PATCH, 'utf8').replace(/\r\n/g, '\n');

const cases = [
  {
    name: 'research scout regains a forbidden capability',
    mutate: (text) => { const at=text.indexOf('id: research-scout'); const insertAt=text.indexOf('\n',text.indexOf('plugins:',at))+1; return text.slice(0,insertAt)+"          - id: tool-cordis\n            name: '@deepseek-ai/dsh-tool-cordis'\n"+text.slice(insertAt); },
    expect: /research capability boundary: research-scout must not mount tool-cordis/,
  },
  {
    name: 'engineering reviewer regains filesystem writes',
    mutate: (text) => { const at=text.indexOf('id: eng-reviewer'); const start=text.indexOf('write: false',at); if(start<0) throw new Error('reviewer write:false missing'); return text.slice(0,start)+text.slice(start).replace('write: false','write: true'); },
    expect: /eng-reviewer: tool-fs write must be explicitly false/,
  },
  {
    name: 'documentation writer regains shell access',
    mutate: (text) => { const at=text.indexOf('id: docs-writer'); const insertAt=text.indexOf('\n',text.indexOf('plugins:',at))+1; return text.slice(0,insertAt)+"          - id: tool-bash\n            name: '@deepseek-ai/dsh-tool-bash'\n"+text.slice(insertAt); },
    expect: /writer capability boundary: docs-writer must not mount tool-bash/,
  },
  {
    name: 'a leaf gains the master-only role-authoring tools',
    mutate: (text) => {
      const marker = 'id: research-scout';
      const at = text.indexOf(marker);
      if (at < 0) throw new Error('research-scout not found');
      const insertAt = text.indexOf('\n', text.indexOf('plugins:', at)) + 1;
      return text.slice(0, insertAt) + "          - id: team-authoring\n            name: '@noctyx-devs/dsh-agent-teams/authoring'\n" + text.slice(insertAt);
    },
    expect: /Agent Teams authoring must not be mounted outside the master/,
  },  {
    name: 'master loses its allowlist',
    mutate: (text) => text.replace(
      /(allowedAgentPresets:\n(?:\s+- team-[a-z-]+\n)+)/,
      '',
    ),
    expect: /allowedAgentPresets is empty|no tool-subagent row/,
  },
  {
    name: 'a leaf member gains tool-subagent',
    mutate: (text) => {
      // research-scout is a leaf; give it a delegation row.
      const marker = 'id: research-scout';
      const at = text.indexOf(marker);
      if (at < 0) throw new Error('research-scout not found');
      const insertAt = text.indexOf('\n', text.indexOf('plugins:', at)) + 1;
      return `${text.slice(0, insertAt)}          - id: tool-subagent\n            name: '@deepseek-ai/dsh-tool-subagent'\n${text.slice(insertAt)}`;
    },
    expect: /leaf member mounts tool-subagent/,
  },
  {
    name: 'a preset mounts tool-workflow without its service',
    mutate: (text) => {
      const marker = 'id: lead-orchestrator';
      const at = text.indexOf(marker);
      const insertAt = text.indexOf('\n', text.indexOf('plugins:', at)) + 1;
      return `${text.slice(0, insertAt)}          - id: tool-swarm\n            name: '@deepseek-ai/dsh-tool-workflow'\n${text.slice(insertAt)}`;
    },
    expect: /injects workflowEngine/,
  },
  {
    name: 'the master mounts its own agent-team service',
    mutate: (text) => {
      const marker = 'id: lead-orchestrator';
      const at = text.indexOf(marker);
      const insertAt = text.indexOf('\n', text.indexOf('plugins:', at)) + 1;
      return `${text.slice(0, insertAt)}          - id: agent-team\n            name: '@deepseek-ai/dsh-agent-team'\n${text.slice(insertAt)}`;
    },
    expect: /already provides/,
  },
  {
    name: 'an allowlist names a preset that does not exist',
    mutate: (text) => text.replace(/- team-docs\n/, '- team-docs\n                - team-ghost\n'),
    expect: /unknown preset "team-ghost"/,
  },
  {
    name: 'a member is claimed by two leads',
    mutate: (text) => text.replace(/- eng-reviewer\n/, '- eng-reviewer\n                - research-scout\n'),
    expect: /claimed by both/,
  },
  {
    name: 'a persona loses its prefix',
    mutate: (text) => text.replace(/^(\s+)prefix: \|$/m, '$1prefix: ""'),
    expect: /persona has no prefix/,
  },
  {
    // This is the exact bug that broke the live overlay once: an inserted block
    // written at column 0 ends the `prefix: |` scalar early, and the host parser
    // then fails on the following line as a bare node.
    name: 'a block scalar ends early',
    mutate: (text) => {
      const at = text.indexOf('**Never self-approve.**');
      if (at < 0) throw new Error('the self-approve rule is missing');
      const lineStart = text.lastIndexOf('\n', at) + 1;
      const lineEnd = text.indexOf('\n', at);
      const line = text.slice(lineStart, lineEnd);
      const indent = line.slice(0, line.length - line.trimStart().length);
      const body = line.trim();
      return `${text.slice(0, lineStart)}${body}\n${indent}continuation\n${text.slice(lineEnd + 1)}`;
    },
    expect: /unexpected top-level content/,
  },
];

const dir = mkdtempSync(join(tmpdir(), 'preset-validate-'));
let passed = 0;
const problems = [];

try {
  for (const testCase of cases) {
    const mutated = testCase.mutate(source);
    if (mutated === source) {
      problems.push(`${testCase.name}: the mutation did not change the file, so the test is vacuous`);
      continue;
    }
    const file = join(dir, `${testCase.name.replace(/\W+/g, '-')}.yml`);
    writeFileSync(file, mutated, 'utf8');

    let output = '';
    let code = 0;
    try {
      output = execFileSync(process.execPath, [VALIDATOR, file], { encoding: 'utf8', stdio: 'pipe' });
    } catch (error) {
      code = error.status ?? 1;
      output = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    }

    if (code === 0) {
      problems.push(`${testCase.name}: the validator ACCEPTED a broken file`);
    } else if (!testCase.expect.test(output)) {
      problems.push(`${testCase.name}: failed for the wrong reason — ${output.trim().split('\n').filter((l) => l.startsWith('FAIL')).join(' | ')}`);
    } else {
      passed += 1;
      console.log(`caught  ${testCase.name}`);
    }
  }

  // The unmutated file must still pass.
  let cleanCode = 0;
  try {
    execFileSync(process.execPath, [VALIDATOR, PATCH], { encoding: 'utf8', stdio: 'pipe' });
  } catch (error) {
    cleanCode = error.status ?? 1;
  }
  if (cleanCode !== 0) {
    problems.push('the unmutated patch no longer validates');
  } else {
    console.log('passes  the unmutated patch');
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

console.log('');
if (problems.length) {
  for (const problem of problems) console.error(`FAIL  ${problem}`);
  console.error(`\n${problems.length} problem(s); ${passed}/${cases.length} mutations caught.`);
  process.exit(1);
}
console.log(`OK — all ${cases.length} mutations were caught.`);
