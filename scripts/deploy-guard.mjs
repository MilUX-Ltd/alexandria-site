// Two checks for the deploy steps in the pipeline.
//
//   node scripts/deploy-guard.mjs log <wrangler-output-file>
//     Fails when wrangler's output shows a deploy that did not fully succeed.
//     Wrangler can upload the Worker, fail to bind the domain, print an error
//     and still leave a usable workers.dev address behind.
//
//   node scripts/deploy-guard.mjs same <deployed-url> <domain-url>
//     Waits until the domain serves the same front page as the deployment
//     just made, and fails if it never does. An answer of 200 from the domain
//     proves nothing on its own: another site may still be answering there.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;]*m/g;

const PROBLEM_PATTERNS = [
  /\[\s*ERROR\s*\]/,
  /partially updated/i,
  /A request to the Cloudflare API .* failed/i,
  /were not rolled back/i,
];

/** The lines of a wrangler log that show the deploy did not fully succeed. */
export function deployLogProblems(log) {
  return log
    .replace(ANSI, '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => PROBLEM_PATTERNS.some((pattern) => pattern.test(line)));
}

const digest = (text) => createHash('sha256').update(text).digest('hex');

async function frontPage(url, fetcher) {
  try {
    const response = await fetcher(url, { redirect: 'follow', headers: { 'Cache-Control': 'no-cache' } });
    if (response.status !== 200) return null;
    return digest(await response.text());
  } catch {
    return null;
  }
}

/**
 * Poll until the domain's front page is byte for byte the deployment's.
 * Returns { same, attempts }: attempts is how many times the domain was asked.
 */
export async function waitForSameDeployment(deployedUrl, domainUrl, options = {}) {
  const fetcher = options.fetcher ?? fetch;
  const sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  const attempts = options.attempts ?? 30;
  const intervalMs = options.intervalMs ?? 10000;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    const wanted = await frontPage(deployedUrl, fetcher);
    const served = wanted === null ? null : await frontPage(domainUrl, fetcher);
    if (wanted !== null && served === wanted) return { same: true, attempts: attempt };
    if (attempt < attempts) await sleep(intervalMs);
    else return { same: false, attempts: attempt };
  }
  return { same: false, attempts: 0 };
}

async function main(argv) {
  const [mode, first, second] = argv;
  if (mode === 'log' && first) {
    const problems = deployLogProblems(readFileSync(first, 'utf8'));
    if (problems.length === 0) {
      console.log('Deploy log: no errors.');
      return 0;
    }
    console.error('The deploy did not fully succeed:');
    for (const problem of problems) console.error(`  ${problem}`);
    return 1;
  }
  if (mode === 'same' && /^https:\/\//.test(first ?? '') && /^https:\/\//.test(second ?? '')) {
    const result = await waitForSameDeployment(first, second);
    if (result.same) {
      console.log(`${second} serves this deployment (checked ${result.attempts} time(s)).`);
      return 0;
    }
    console.error(`${second} did not serve the same front page as ${first} after ${result.attempts} attempts.`);
    return 1;
  }
  console.error('Usage: node scripts/deploy-guard.mjs log <file> | same <https deployed-url> <https domain-url>');
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exit(await main(process.argv.slice(2)));
}
