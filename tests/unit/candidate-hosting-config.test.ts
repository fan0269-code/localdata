import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const checker = join(process.cwd(), 'scripts', 'check-candidate-hosting.mjs');

const config = {
  name: 'localdata-preview',
  compatibility_date: '2026-08-12',
  assets: {
    directory: './out',
    not_found_handling: '404-page',
  },
};

const headers = `/*
  X-Robots-Tag: noindex, nofollow, noarchive
  Content-Security-Policy: default-src 'none'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; worker-src 'none'; connect-src 'self'; media-src 'none'; manifest-src 'self'; upgrade-insecure-requests
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Permissions-Policy: accelerometer=(), autoplay=(), browsing-topics=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()
`;

const makeCandidate = (overrides: { config?: unknown; publicHeaders?: string; outputHeaders?: string; include404?: boolean } = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'localdata-candidate-hosting-'));
  mkdirSync(join(root, 'public'), { recursive: true });
  mkdirSync(join(root, 'out'), { recursive: true });
  writeFileSync(join(root, 'wrangler.jsonc'), JSON.stringify(overrides.config ?? config, null, 2));
  writeFileSync(join(root, 'public', '_headers'), overrides.publicHeaders ?? headers);
  writeFileSync(join(root, 'out', '_headers'), overrides.outputHeaders ?? overrides.publicHeaders ?? headers);
  if (overrides.include404 !== false) writeFileSync(join(root, 'out', '404.html'), '<!doctype html><title>Not found</title>');
  return root;
};

const run = (root: string) => spawnSync(process.execPath, [checker, '--root', root], { encoding: 'utf8' });

describe('candidate static hosting policy', () => {
  it('accepts the static 404 candidate and the exact headers copied into out', () => {
    const result = run(makeCandidate());
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('same-origin-only CSP connections');
    expect(result.stdout).toContain('no configured Worker script, bindings, or application runtime logic');
  });

  it('rejects an SPA fallback or Worker/runtime configuration', () => {
    const spa = { ...config, main: 'worker.ts', assets: { ...config.assets, not_found_handling: 'single-page-application' } };
    expect(run(makeCandidate({ config: spa })).status).not.toBe(0);
  });

  it('rejects an external connection source in the candidate CSP', () => {
    const external = headers.replace("connect-src 'self'", "connect-src 'self' https://api.example.com");
    expect(run(makeCandidate({ publicHeaders: external })).status).not.toBe(0);
  });

  it('rejects a missing generated 404 document with a precise diagnostic', () => {
    const result = run(makeCandidate({ include404: false }));
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('out/404.html: missing');
  });

  it('rejects build output that does not contain the exact source headers', () => {
    expect(run(makeCandidate({ outputHeaders: `${headers}\n# drift` })).status).not.toBe(0);
  });
});
