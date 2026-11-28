// worker/index.ts: only /mcp reaches the connector; everything else is a static asset.
import { describe, expect, it } from 'vitest';
import worker from '../../worker/index';
import { makeEnv, ORIGIN } from '../support/connector';

describe('the Worker', () => {
  it('sends /mcp to the connector and every other path to the static assets', async () => {
    const { env, state } = makeEnv();
    const mcp = await worker.fetch(new Request(`${ORIGIN}/mcp`), env);
    expect(await mcp.text()).toContain('read-only MCP server');
    for (const path of ['/', '/mcp/', '/mcpx', '/browse/', '/data/connector.json']) await worker.fetch(new Request(`${ORIGIN}${path}`), env);
    expect(state.assetPaths).toEqual(['/', '/mcp/', '/mcpx', '/browse/', '/data/connector.json']);
  });
});
