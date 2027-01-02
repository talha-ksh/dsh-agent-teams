#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const client = readFileSync(new URL("../client.js", import.meta.url), "utf8");
const tick = String.fromCharCode(96);

function envelopeId(source) {
  const marker = "window.__ModuleLoader__.load({id:";
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, "ModuleLoader envelope must be present");
  const valueStart = start + marker.length;
  const quote = source[valueStart];
  assert.ok([tick, "'", '"'].includes(quote), "module id must be a quoted literal");
  const end = source.indexOf(quote, valueStart + 1);
  assert.notEqual(end, -1, "module id literal must be closed");
  return source.slice(valueStart + 1, end);
}

const actual = envelopeId(client);
assert.equal(actual, packageJson.name, "client envelope id must exactly equal package.name");
assert.equal((client.match(/factory:/g) || []).length, 1, "client envelope must contain exactly one factory");
const requires = [...client.matchAll(/require\(["']([^"']+)["']\)/g)].map((match) => match[1]);
assert.deepEqual([...new Set(requires)].sort(), ["react", "react/jsx-runtime"], "client factory may require only React and JSX runtime");

const badClient = client.replace("id:" + tick + actual + tick, "id:" + tick + actual + "-wrong" + tick);
assert.notEqual(envelopeId(badClient), packageJson.name, "negative mutation must detect a mismatched envelope id");

console.log("OK — client envelope id, single factory and allowed requires verified.");
