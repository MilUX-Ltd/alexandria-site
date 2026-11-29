// public/_headers and wrangler.jsonc: the security floor and the one server route.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const headers = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8');
const rules = Object.fromEntries(
  headers
    .split('\n')
    .filter((l) => /^\s+[A-Za-z-]+:/.test(l))
    .map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]),
);
const wrangler = JSON.parse(readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''));

describe('security headers', () => {
  it('apply to every path', () => {
    expect(headers.split('\n').filter((l) => /^\S/.test(l) && !l.startsWith('#'))).toEqual(['/*']);
  });

  it('allow only the visit counter from another host, and no inline script or style', () => {
    const csp = rules['Content-Security-Policy'];
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self' https://static.cloudflareinsights.com;");
    expect(csp).toContain("connect-src 'self' https://cloudflareinsights.com;");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toContain("form-action 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    // the counter's two addresses are the only other hosts in the policy
    expect(csp.match(/https?:\/\/[^\s;]+/g)).toEqual(['https://static.cloudflareinsights.com', 'https://cloudflareinsights.com']);
    expect(csp).not.toContain('*');
  });

  it('set HSTS, framing, sniffing, referrer and permissions', () => {
    expect(rules['Strict-Transport-Security']).toBe('max-age=31536000; includeSubDomains');
    expect(rules['X-Frame-Options']).toBe('DENY');
    expect(rules['X-Content-Type-Options']).toBe('nosniff');
    expect(rules['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    for (const feature of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) expect(rules['Permissions-Policy']).toContain(`${feature}=()`);
  });
});

describe('Worker configuration', () => {
  it('runs code for /mcp only, serves the 404 page for unknown paths, and binds the one custom domain', () => {
    expect(wrangler.assets.run_worker_first).toEqual(['/mcp']);
    expect(wrangler.assets.not_found_handling).toBe('404-page');
    expect(wrangler.assets.directory).toBe('./dist');
    expect(wrangler.routes).toEqual([{ pattern: 'alexandria.milux.co.uk', custom_domain: true }]);
    expect(wrangler.route).toBeUndefined();
  });

  it('has a rate limit on the connector in production and in previews, and no secret or storage', () => {
    expect(wrangler.ratelimits[0].name).toBe('MCP_RATE_LIMIT');
    expect(wrangler.previews.ratelimits[0].name).toBe('MCP_RATE_LIMIT');
    for (const key of ['vars', 'kv_namespaces', 'd1_databases', 'r2_buckets', 'durable_objects', 'ai', 'services']) expect(wrangler[key]).toBeUndefined();
  });
});
