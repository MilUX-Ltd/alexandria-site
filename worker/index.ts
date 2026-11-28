// The Alexandria Worker. Pages and data are static assets served before this
// code runs; only /mcp reaches it (run_worker_first in wrangler.jsonc).
import { handleMcp } from './mcp';
import type { Env } from './types';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/mcp') return handleMcp(request, env);
    return env.ASSETS.fetch(request);
  },
};
