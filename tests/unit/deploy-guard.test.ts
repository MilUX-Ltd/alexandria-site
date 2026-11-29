// scripts/deploy-guard.mjs: the two checks the pipeline was missing when the
// site first moved to its own domain. A deploy that only partly succeeded
// passed, and the domain check began as soon as anything answered there.
import { describe, expect, it } from 'vitest';
import { deployLogProblems, waitForSameDeployment } from '../../scripts/deploy-guard.mjs';

// The output wrangler gave on 29 November 2026 when it could not bind the
// domain: it uploaded the Worker, printed an error, and exited without failing.
const PARTIAL = [
  'Uploaded alexandria-site (3.35 sec)',
  'Deployed alexandria-site triggers (0.79 sec)',
  '  https://alexandria-site.example.workers.dev',
  '\u001b[31m✘ \u001b[41;31m[\u001b[41;97mERROR\u001b[41;31m]\u001b[0m \u001b[1mTrigger configuration for "alexandria-site" was only partially updated:\u001b[0m',
  '    Custom domains:',
  '      - A request to the Cloudflare API (/accounts/x/workers/scripts/alexandria-site/domains/records) failed.',
  "        - Hostname 'alexandria.example' already has externally managed DNS records (A, CNAME, etc). Delete them first or try a different hostname. [code: 100117]",
  '  Successful trigger changes were not rolled back.',
].join('\n');

const CLEAN = [
  'Uploaded alexandria-site (3.35 sec)',
  'Deployed alexandria-site triggers (0.79 sec)',
  '  https://alexandria-site.example.workers.dev',
  '  alexandria.example (custom domain)',
  'Current Version ID: 00000000-0000-0000-0000-000000000000',
].join('\n');

describe('deployLogProblems', () => {
  it('finds nothing in a clean deploy log', () => {
    expect(deployLogProblems(CLEAN)).toEqual([]);
  });

  it('fails a deploy whose triggers were only partially updated', () => {
    const problems = deployLogProblems(PARTIAL);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join('\n')).toMatch(/partially updated/);
  });

  it('fails on an error line even without the partial-update wording', () => {
    expect(deployLogProblems('Uploaded\n✘ [ERROR] Something else went wrong\n')).not.toEqual([]);
  });

  it('fails on a failed request to the Cloudflare API', () => {
    expect(deployLogProblems('A request to the Cloudflare API (/accounts/x/y) failed.')).not.toEqual([]);
  });

  it('is not tripped by the word error inside ordinary output', () => {
    expect(deployLogProblems('Read 404 files from the assets directory\n0 errors\n')).toEqual([]);
  });
});

describe('waitForSameDeployment', () => {
  const page = (body: string, status = 200) => ({ status, text: async () => body });
  const noSleep = async () => {};

  it('passes when the domain already serves the same page as the deployment', async () => {
    const fetcher = async () => page('<html>new</html>');
    expect(await waitForSameDeployment('https://a.example', 'https://b.example', { fetcher, sleep: noSleep, attempts: 3 })).toEqual({ same: true, attempts: 1 });
  });

  it('keeps waiting while the domain still serves another site, then passes when it changes', async () => {
    let calls = 0;
    const fetcher = async (url: string) => {
      if (url.startsWith('https://deployed.example')) return page('<html>new</html>');
      calls += 1;
      return page(calls < 3 ? '<html>the old site</html>' : '<html>new</html>');
    };
    const result = await waitForSameDeployment('https://deployed.example', 'https://domain.example', { fetcher, sleep: noSleep, attempts: 10 });
    expect(result).toEqual({ same: true, attempts: 3 });
  });

  it('fails when the domain answers 200 but never serves this deployment', async () => {
    const fetcher = async (url: string) => page(url.startsWith('https://deployed.example') ? '<html>new</html>' : '<html>the old site</html>');
    const result = await waitForSameDeployment('https://deployed.example', 'https://domain.example', { fetcher, sleep: noSleep, attempts: 4 });
    expect(result.same).toBe(false);
    expect(result.attempts).toBe(4);
  });

  it('fails when the domain does not answer at all', async () => {
    const fetcher = async (url: string) => {
      if (url.startsWith('https://deployed.example')) return page('<html>new</html>');
      throw new Error('getaddrinfo ENOTFOUND');
    };
    const result = await waitForSameDeployment('https://deployed.example', 'https://domain.example', { fetcher, sleep: noSleep, attempts: 3 });
    expect(result.same).toBe(false);
  });

  it('fails when the deployment itself does not answer 200', async () => {
    const fetcher = async () => page('<html>not found</html>', 404);
    const result = await waitForSameDeployment('https://deployed.example', 'https://domain.example', { fetcher, sleep: noSleep, attempts: 2 });
    expect(result.same).toBe(false);
  });
});
