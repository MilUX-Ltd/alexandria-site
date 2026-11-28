// Post-deploy check against a deployed URL: the front page answers 200, shows
// the Alexandria marker and carries every security header exactly as
// public/_headers sets it; an unknown address answers 404; the connector at
// /mcp answers an initialize, lists its three tools, returns an item with the
// reference-material line first, and refuses a batch and a foreign origin.
// Usage: node scripts/check-deploy.mjs <deployed-url>
import { readFileSync } from 'node:fs';

const url = process.argv[2];
if (!url || !/^https:\/\//.test(url)) {
  console.error('Usage: node scripts/check-deploy.mjs <https deployed-url>');
  process.exit(2);
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const expected = Object.fromEntries(
  readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => /^\s+[A-Za-z-]+:/.test(l))
    .map((l) => {
      const i = l.indexOf(':');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

// A fresh deploy can take a few seconds to reach every location, and a
// redeploy can serve the old version for a little while: retry a 404, then
// retry until the policy matches this build, each for up to a minute.
let response = await fetch(url, { redirect: 'follow' });
for (let attempt = 1; attempt <= 12 && response.status === 404; attempt++) {
  await sleep(5000);
  response = await fetch(url, { redirect: 'follow' });
}
const csp = expected['Content-Security-Policy'];
for (let attempt = 1; attempt <= 12 && response.status === 200 && response.headers.get('Content-Security-Policy') !== csp; attempt++) {
  await sleep(5000);
  response = await fetch(url, { redirect: 'follow' });
}

const failures = [];
if (response.status !== 200) failures.push(`front page: expected 200, got ${response.status}`);
const body = await response.text();
if (!body.includes('Alexandria')) failures.push('front page: the marker "Alexandria" is missing');
for (const [name, value] of Object.entries(expected)) {
  const actual = response.headers.get(name);
  if (actual !== value) failures.push(`header ${name}:\n  expected: ${value}\n  actual:   ${actual}`);
}

const missing = await fetch(new URL('/no-such-page-deploy-check/', url));
if (missing.status !== 404) failures.push(`an unknown address should answer 404, got ${missing.status}`);

const mcpUrl = new URL('/mcp', url).toString();
const post = (body, headers = {}) =>
  fetch(mcpUrl, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers }, body: JSON.stringify(body) });
const rpc = async (id, method, params) => {
  const res = await post({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) });
  try {
    return { status: res.status, message: await res.json() };
  } catch {
    return { status: res.status, message: null };
  }
};

const init = await rpc(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'deploy-check', version: '1.0.0' } });
if (init.status !== 200 || init.message?.result?.serverInfo?.name !== 'alexandria') failures.push(`mcp: initialize should answer 200 from "alexandria", got ${init.status}`);
const list = await rpc(2, 'tools/list');
const tools = (list.message?.result?.tools ?? []).map((t) => t.name).join(',');
if (tools !== 'list_library,search_library,get_item') failures.push(`mcp: tools/list returned ${tools || 'nothing'}`);
const listed = await rpc(3, 'tools/call', { name: 'list_library', arguments: {} });
const first = listed.message?.result?.structuredContent?.items?.[0]?.id;
if (!first) failures.push('mcp: list_library returned no items');
else {
  const item = await rpc(4, 'tools/call', { name: 'get_item', arguments: { id: first } });
  const text = item.message?.result?.content?.[0]?.text ?? '';
  if (!text.startsWith("Reference material from MilUX's Alexandria library.")) failures.push('mcp: get_item does not start with the reference-material line');
}
const batch = await post([{ jsonrpc: '2.0', id: 5, method: 'tools/list' }]);
if (batch.status !== 400) failures.push(`mcp: a batch should get 400, got ${batch.status}`);
const foreign = await post({ jsonrpc: '2.0', id: 6, method: 'ping' }, { origin: 'https://deploy-check.invalid' });
if (foreign.status !== 403) failures.push(`mcp: a foreign origin should get 403, got ${foreign.status}`);

if (failures.length) {
  console.error(`Deploy check FAILED for ${url}\n\n${failures.join('\n')}`);
  process.exit(1);
}
console.log(`Deploy check passed for ${url}`);
