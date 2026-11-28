import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');

describe('security headers', () => {
  it('allow nothing from any other host and no inline script or style', () => {
    const csp = headers.split('\n').find((l) => l.includes('Content-Security-Policy')) ?? '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toMatch(/https?:/);
    expect(headers).toContain('Strict-Transport-Security');
    expect(headers).toContain('X-Frame-Options: DENY');
  });
});
