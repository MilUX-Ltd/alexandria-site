// The visit counter: its page config and the loader that adds it (record 0007).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { CF_BEACON_TOKEN, beaconConfig } from '../../src/lib/analytics';

describe('the counter config', () => {
  it('renders nothing until a valid site token is set', () => {
    expect(beaconConfig('')).toBeNull();
    expect(beaconConfig('not-a-token')).toBeNull();
    expect(beaconConfig('"><script>')).toBeNull();
  });
  it('carries only the token', () => {
    const token = '0123456789abcdef0123456789abcdef';
    expect(JSON.parse(beaconConfig(token) ?? '{}')).toEqual({ token });
  });
  it('holds either no token or a well-formed one', () => {
    expect(CF_BEACON_TOKEN).toMatch(/^([a-f0-9]{32})?$/);
  });
});

const source = readFileSync(new URL('../../public/js/cf-beacon.js', import.meta.url), 'utf8');

function run(hostname: string, config: string | null) {
  const added: { src?: string; attrs: Record<string, string> }[] = [];
  const document = {
    currentScript: { getAttribute: () => config },
    createElement: () => {
      const el: { src?: string; defer?: boolean; attrs: Record<string, string>; setAttribute: (k: string, v: string) => void } = {
        attrs: {},
        setAttribute(k, v) { this.attrs[k] = v; },
      };
      return el;
    },
    head: { appendChild: (el: { src?: string; attrs: Record<string, string> }) => added.push(el) },
  };
  vm.runInNewContext(source, { document, window: { location: { hostname } } });
  return added;
}

const config = JSON.stringify({ token: '0123456789abcdef0123456789abcdef' });

describe('the counter loader', () => {
  it('loads the counter on alexandria.milux.co.uk with the page config', () => {
    const added = run('alexandria.milux.co.uk', config);
    expect(added).toHaveLength(1);
    expect(added[0].src).toBe('https://static.cloudflareinsights.com/beacon.min.js');
    expect(added[0].attrs['data-cf-beacon']).toBe(config);
  });
  it('loads nothing on previews, local builds or test servers', () => {
    for (const host of ['localhost', '127.0.0.1', 'alexandria-site.example.workers.dev', 'tally.milux.co.uk']) {
      expect(run(host, config)).toHaveLength(0);
    }
  });
  it('loads nothing without a config', () => {
    expect(run('alexandria.milux.co.uk', null)).toHaveLength(0);
  });
});
