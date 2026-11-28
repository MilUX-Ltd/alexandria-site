// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

// The dev server sends the same security headers as production
// (public/_headers), so local work runs under the real policy.
const securityHeaders = Object.fromEntries(
  readFileSync(new URL('./public/_headers', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => /^\s+[A-Za-z-]+:/.test(l))
    .map((l) => {
      const i = l.indexOf(':');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
    .filter(([name]) => name !== 'Strict-Transport-Security'),
);

// Static output served by Cloudflare Workers static assets. One server route,
// /mcp, runs in the Worker (worker/index.ts).
export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  server: { headers: securityHeaders },
  devToolbar: { enabled: false },
  build: {
    // The policy allows no inline style.
    inlineStylesheets: 'never',
  },
  vite: { build: { assetsInlineLimit: 0 } },
});
