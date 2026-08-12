import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';

const node = process.execPath;
const script = (name: string) => join(process.cwd(), 'scripts', name);
const fixture = (files: Record<string, unknown>) => {
  const dir = mkdtempSync(join(tmpdir(), 'localdata-policy-'));
  for (const [name, value] of Object.entries(files)) writeFileSync(join(dir, name), JSON.stringify(value));
  return dir;
};
const run = (name: string, args: string[]) => spawnSync(node, [script(name), ...args], { encoding: 'utf8' });
const renamedBinaries = [
  ['renamed-wasm.bin', Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00])],
  ['renamed-elf.bin', Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01])],
  ['renamed-mach-o.bin', Buffer.from([0xcf, 0xfa, 0xed, 0xfe, 0x0c, 0x00])],
  ['renamed-fat-mach-o.bin', Buffer.from([0xca, 0xfe, 0xba, 0xbe, 0x00, 0x00])],
  ['renamed-pe.bin', Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00])],
] as const;

describe('direct dependency policy', () => {
  it('accepts exact approved versions', () => {
    const dir = fixture({ 'package.json': { dependencies: { alpha: '1.0.0' } }, 'package-lock.json': { packages: { 'node_modules/alpha': { version: '1.0.0' } } }, 'policy.json': { packages: { alpha: { version: '1.0.0' } } } });
    const result = run('check-direct-dependencies.mjs', ['--manifest', join(dir, 'package.json'), '--lockfile', join(dir, 'package-lock.json'), '--policy', join(dir, 'policy.json')]);
    expect(result.status).toBe(0); expect(result.stdout).toContain('verified');
  });
  it.each([['^1.0.0', 'ranged'], ['1.0.0', 'lock drift']])('rejects %s as %s', (version, reason) => {
    const dir = fixture({ 'package.json': { dependencies: { alpha: version } }, 'package-lock.json': { packages: { 'node_modules/alpha': { version: '2.0.0' } } }, 'policy.json': { packages: { alpha: { version: '1.0.0' } } } });
    expect(run('check-direct-dependencies.mjs', ['--manifest', join(dir, 'package.json'), '--lockfile', join(dir, 'package-lock.json'), '--policy', join(dir, 'policy.json')]).status).not.toBe(0);
  });
  it('rejects installed-direct lock license drift from the approved snapshot', () => {
    const dir = fixture({
      'package.json': { dependencies: { alpha: '1.0.0' } },
      'package-lock.json': { packages: { '': { dependencies: { alpha: '1.0.0' } }, 'node_modules/alpha': { version: '1.0.0', license: 'Apache-2.0', resolved: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-approved' } } },
      'policy.json': { registry: 'https://registry.npmjs.org', packages: { alpha: { version: '1.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-approved', role: 'runtime', firstInstallTask: 1 } } },
    });
    const result = run('verify-dependency-snapshot.mjs', ['--registry', 'https://registry.npmjs.org', '--installed-direct', '--manifest', join(dir, 'package.json'), '--lockfile', join(dir, 'package-lock.json'), '--policy', join(dir, 'policy.json')]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('alpha: lock license Apache-2.0 does not match MIT');
  });
  it('rejects installed-direct root-map drift from the manifest', () => {
    const dir = fixture({
      'package.json': { devDependencies: { alpha: '1.0.0' } },
      'package-lock.json': { packages: { '': { dependencies: { alpha: '1.0.0' } }, 'node_modules/alpha': { version: '1.0.0', license: 'MIT', resolved: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-approved', dev: true } } },
      'policy.json': { registry: 'https://registry.npmjs.org', packages: { alpha: { version: '1.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-approved', role: 'development', firstInstallTask: 1 } } },
    });
    const result = run('verify-dependency-snapshot.mjs', ['--registry', 'https://registry.npmjs.org', '--installed-direct', '--manifest', join(dir, 'package.json'), '--lockfile', join(dir, 'package-lock.json'), '--policy', join(dir, 'policy.json')]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('alpha: package-lock root devDependencies does not match package.json');
  });
  it('rejects an otherwise exact future Task 5 direct package', () => {
    const dir = fixture({
      'package.json': { dependencies: { alpha: '1.0.0', future: '2.0.0' } },
      'package-lock.json': { packages: { '': { dependencies: { alpha: '1.0.0', future: '2.0.0' } }, 'node_modules/alpha': { version: '1.0.0', license: 'MIT', resolved: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-alpha' }, 'node_modules/future': { version: '2.0.0', license: 'MIT', resolved: 'https://registry.npmjs.org/future/-/future-2.0.0.tgz', integrity: 'sha512-future' } } },
      'policy.json': { registry: 'https://registry.npmjs.org', packages: { alpha: { version: '1.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-alpha', role: 'runtime', firstInstallTask: 1 }, future: { version: '2.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/future/-/future-2.0.0.tgz', integrity: 'sha512-future', role: 'runtime', firstInstallTask: 5 } } },
    });
    const result = run('verify-dependency-snapshot.mjs', ['--registry', 'https://registry.npmjs.org', '--installed-direct', '--manifest', join(dir, 'package.json'), '--lockfile', join(dir, 'package-lock.json'), '--policy', join(dir, 'policy.json')]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('future: direct dependency is not authorized for Task 1');
  });
  it('rejects an otherwise exact future Task 5 optional direct package', () => {
    const dir = fixture({
      'package.json': { dependencies: { alpha: '1.0.0' }, optionalDependencies: { future: '2.0.0' } },
      'package-lock.json': { packages: { '': { dependencies: { alpha: '1.0.0' }, optionalDependencies: { future: '2.0.0' } }, 'node_modules/alpha': { version: '1.0.0', license: 'MIT', resolved: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-alpha' }, 'node_modules/future': { version: '2.0.0', license: 'MIT', resolved: 'https://registry.npmjs.org/future/-/future-2.0.0.tgz', integrity: 'sha512-future', optional: true } } },
      'policy.json': { registry: 'https://registry.npmjs.org', packages: { alpha: { version: '1.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-alpha', role: 'runtime', firstInstallTask: 1 }, future: { version: '2.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/future/-/future-2.0.0.tgz', integrity: 'sha512-future', role: 'runtime', firstInstallTask: 5 } } },
    });
    const result = run('verify-dependency-snapshot.mjs', ['--registry', 'https://registry.npmjs.org', '--installed-direct', '--manifest', join(dir, 'package.json'), '--lockfile', join(dir, 'package-lock.json'), '--policy', join(dir, 'policy.json')]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('future: direct dependency is not authorized for Task 1');
  });
  it('accepts an explicitly approved deployment tool outside Task 1', () => {
    const dir = fixture({
      'package.json': { dependencies: { alpha: '1.0.0' }, devDependencies: { deployer: '3.0.0' } },
      'package-lock.json': { packages: { '': { dependencies: { alpha: '1.0.0' }, devDependencies: { deployer: '3.0.0' } }, 'node_modules/alpha': { version: '1.0.0', license: 'MIT', resolved: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-alpha' }, 'node_modules/deployer': { version: '3.0.0', license: 'MIT', resolved: 'https://registry.npmjs.org/deployer/-/deployer-3.0.0.tgz', integrity: 'sha512-deployer', dev: true } } },
      'policy.json': { registry: 'https://registry.npmjs.org', packages: { alpha: { version: '1.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/alpha/-/alpha-1.0.0.tgz', integrity: 'sha512-alpha', role: 'runtime', firstInstallTask: 1 }, deployer: { version: '3.0.0', license: 'MIT', tarball: 'https://registry.npmjs.org/deployer/-/deployer-3.0.0.tgz', integrity: 'sha512-deployer', role: 'development', deploymentTool: true } } },
    });
    const result = run('verify-dependency-snapshot.mjs', ['--registry', 'https://registry.npmjs.org', '--installed-direct', '--manifest', join(dir, 'package.json'), '--lockfile', join(dir, 'package-lock.json'), '--policy', join(dir, 'policy.json')]);
    expect(result.status).toBe(0);
  });
});

describe('SEO policy', () => {
  const candidateOrigin = 'https://localdata-preview.fan13519996230.workers.dev';
  const html = (canonical: string, robots = 'noindex,nofollow', extraCanonical = '') => `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><meta name="robots" content="${robots}"><link rel="canonical" href="${canonical}">${extraCanonical}</head><body><h1>LocalData</h1></body></html>`;
  const runSeo = (privacyHtml: string) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-seo-'));
    const out = join(dir, 'out');
    for (const [name, contents] of Object.entries({
      'index.html': html(`${candidateOrigin}/`),
      'privacy/index.html': privacyHtml,
      'licenses/index.html': html(`${candidateOrigin}/licenses/`),
      'workspace/index.html': html(`${candidateOrigin}/workspace/`),
    })) {
      mkdirSync(join(out, name, '..'), { recursive: true });
      writeFileSync(join(out, name), contents);
    }
    return run('check-seo.mjs', ['--out', out, '--allow-missing-tools']);
  };
  it('accepts the exact candidate canonicals while retaining noindex,nofollow', () => {
    expect(runSeo(html(`${candidateOrigin}/privacy/`)).status).toBe(0);
  });
  it.each([
    ['the Home canonical on Privacy', html(`${candidateOrigin}/`)],
    ['a canonical without the trailing slash', html(`${candidateOrigin}/privacy`)],
    ['index,follow robots', html(`${candidateOrigin}/privacy/`, 'index,follow')],
    ['noindex without nofollow', html(`${candidateOrigin}/privacy/`, 'noindex,follow')],
    ['a duplicate canonical', html(`${candidateOrigin}/privacy/`, 'noindex,nofollow', `<link rel="canonical" href="${candidateOrigin}/">`)],
  ])('rejects %s', (_case, privacyHtml) => {
    expect(runSeo(privacyHtml).status).not.toBe(0);
  });
  it('rejects data attributes that spoof canonical and robots metadata', () => {
    const spoofed = `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><meta data-name="robots" data-content="noindex,nofollow"><link data-rel="canonical" data-href="${candidateOrigin}/privacy/"></head><body><h1>LocalData</h1></body></html>`;
    expect(runSeo(spoofed).status).not.toBe(0);
  });
  it('rejects attribute-like metadata embedded in quoted attribute values', () => {
    const spoofed = `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><meta data-note=' name="robots" content="noindex,nofollow"'><link data-note=' rel="canonical" href="${candidateOrigin}/privacy/"'></head><body><h1>LocalData</h1></body></html>`;
    expect(runSeo(spoofed).status).not.toBe(0);
  });
  it('uses the first duplicate canonical and robots attributes', () => {
    const spoofed = `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><meta name="robots" content="index,follow" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/" href="${candidateOrigin}/privacy/"></head><body><h1>LocalData</h1></body></html>`;
    const result = runSeo(spoofed);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(`canonical ${candidateOrigin}/ does not match ${candidateOrigin}/privacy/`);
    expect(result.stderr).toContain('robots must be exactly noindex,nofollow');
  });
  it('rejects commented canonical and robots tags', () => {
    const spoofed = `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><!-- <meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/privacy/"> --></head><body><h1>LocalData</h1></body></html>`;
    expect(runSeo(spoofed).status).not.toBe(0);
  });
  it.each([
    ['a malformed --!> comment terminator', `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><!-- <meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/privacy/"> --!></head><body><h1>LocalData</h1></body></html>`],
    ['an EOF-unclosed comment', `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><!-- <meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/privacy/"></head><body><h1>LocalData</h1></body></html>`],
  ])('rejects metadata spoofed inside %s', (_case, spoofed) => {
    expect(runSeo(spoofed).status).not.toBe(0);
  });
});

describe('license policy', () => {
  const attribution = "Browser compatibility data: Can I Use (https://caniuse.com/), created and maintained by Alexis Deveria, and packaged as caniuse-lite 1.0.30001809 (package author metadata: Ben Briggs). The data is available under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). LocalData's current static output does not include the caniuse-lite database or a modified database. The source data is supplied AS IS, without warranties, and this attribution does not imply endorsement.";
  const axeNotice = 'Test-only accessibility tooling: @axe-core/playwright 4.12.1 and axe-core 4.12.1 are licensed under MPL-2.0 (https://www.mozilla.org/MPL/2.0/). Both packages are test-only and not included in the current static output.';
  const lightningNotice = 'Lightning CSS 1.32.0 and 1.33.0 (MPL-2.0). Project: https://github.com/parcel-bundler/lightningcss. Registry records: https://registry.npmjs.org/lightningcss/1.32.0 and https://registry.npmjs.org/lightningcss/1.33.0. License: https://www.mozilla.org/MPL/2.0/. Roles: 1.32.0 build-only via @tailwindcss/node; 1.33.0 test-only via Vitest/Vite. Lightning CSS is not included in the current static output; generated CSS is output of the tool, not Lightning CSS source or executable code.';
  const platforms = ['android-arm64', 'darwin-arm64', 'darwin-x64', 'freebsd-x64', 'linux-arm-gnueabihf', 'linux-arm64-gnu', 'linux-arm64-musl', 'linux-x64-gnu', 'linux-x64-musl', 'win32-arm64-msvc', 'win32-x64-msvc'];
  const sharpRows: Record<string, { version: string; license: string; optional?: boolean; os?: string[]; cpu?: string[]; libc?: string[]; dev?: boolean }> = {
    'node_modules/@img/sharp-darwin-arm64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['darwin'], cpu: ['arm64'] },
    'node_modules/@img/sharp-darwin-x64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['darwin'], cpu: ['x64'] },
    'node_modules/@img/sharp-freebsd-wasm32': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['freebsd'] },
    'node_modules/@img/sharp-linux-arm': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['arm'] },
    'node_modules/@img/sharp-linux-arm64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['arm64'] },
    'node_modules/@img/sharp-linux-ppc64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['ppc64'] },
    'node_modules/@img/sharp-linux-riscv64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['riscv64'] },
    'node_modules/@img/sharp-linux-s390x': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['s390x'] },
    'node_modules/@img/sharp-linux-x64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['x64'] },
    'node_modules/@img/sharp-linuxmusl-arm64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['arm64'] },
    'node_modules/@img/sharp-linuxmusl-x64': { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['linux'], cpu: ['x64'] },
    'node_modules/@img/sharp-webcontainers-wasm32': { version: '0.35.3', license: 'Apache-2.0', optional: true, cpu: ['wasm32'] },
    'node_modules/@img/sharp-wasm32': { version: '0.35.3', license: 'Apache-2.0 AND LGPL-3.0-or-later AND MIT', optional: true },
    'node_modules/@img/sharp-win32-arm64': { version: '0.35.3', license: 'Apache-2.0 AND LGPL-3.0-or-later', optional: true, os: ['win32'], cpu: ['arm64'] },
    'node_modules/@img/sharp-win32-ia32': { version: '0.35.3', license: 'Apache-2.0 AND LGPL-3.0-or-later', optional: true, os: ['win32'], cpu: ['ia32'] },
    'node_modules/@img/sharp-win32-x64': { version: '0.35.3', license: 'Apache-2.0 AND LGPL-3.0-or-later', optional: true, os: ['win32'], cpu: ['x64'] },
    'node_modules/sharp': { version: '0.35.3', license: 'Apache-2.0', optional: true },
  };
  for (const [platform, os, cpu] of [
    ['darwin-arm64', 'darwin', 'arm64'], ['darwin-x64', 'darwin', 'x64'],
    ['linux-arm', 'linux', 'arm', 'glibc'], ['linux-arm64', 'linux', 'arm64', 'glibc'], ['linux-ppc64', 'linux', 'ppc64', 'glibc'], ['linux-riscv64', 'linux', 'riscv64', 'glibc'], ['linux-s390x', 'linux', 's390x', 'glibc'], ['linux-x64', 'linux', 'x64', 'glibc'],
    ['linuxmusl-arm64', 'linux', 'arm64', 'musl'], ['linuxmusl-x64', 'linux', 'x64', 'musl'],
  ] as const) sharpRows[`node_modules/@img/sharp-libvips-${platform}`] = { version: '1.3.2', license: 'LGPL-3.0-or-later', optional: true, os: [os], cpu: [cpu] };
  const miniflareSharpRows: Record<string, { version: string; license: string; optional?: boolean; os?: string[]; cpu?: string[]; libc?: string[]; dev?: boolean }> = {
    'node_modules/miniflare/node_modules/sharp': { version: '0.35.2', license: 'Apache-2.0', dev: true },
    'node_modules/miniflare/node_modules/@img/sharp-darwin-arm64': { version: '0.35.2', license: 'Apache-2.0', dev: true, optional: true, os: ['darwin'], cpu: ['arm64'] },
    'node_modules/miniflare/node_modules/@img/sharp-darwin-x64': { version: '0.35.2', license: 'Apache-2.0', dev: true, optional: true, os: ['darwin'], cpu: ['x64'] },
    'node_modules/miniflare/node_modules/@img/sharp-freebsd-wasm32': { version: '0.35.2', license: 'Apache-2.0', dev: true, optional: true, os: ['freebsd'] },
    'node_modules/miniflare/node_modules/@img/sharp-wasm32': { version: '0.35.2', license: 'Apache-2.0 AND LGPL-3.0-or-later AND MIT', dev: true, optional: true },
    'node_modules/miniflare/node_modules/@img/sharp-webcontainers-wasm32': { version: '0.35.2', license: 'Apache-2.0', dev: true, optional: true, cpu: ['wasm32'] },
    'node_modules/miniflare/node_modules/@img/sharp-win32-arm64': { version: '0.35.2', license: 'Apache-2.0 AND LGPL-3.0-or-later', dev: true, optional: true, os: ['win32'], cpu: ['arm64'] },
    'node_modules/miniflare/node_modules/@img/sharp-win32-ia32': { version: '0.35.2', license: 'Apache-2.0 AND LGPL-3.0-or-later', dev: true, optional: true, os: ['win32'], cpu: ['ia32'] },
    'node_modules/miniflare/node_modules/@img/sharp-win32-x64': { version: '0.35.2', license: 'Apache-2.0 AND LGPL-3.0-or-later', dev: true, optional: true, os: ['win32'], cpu: ['x64'] },
  };
  for (const [platform, os, cpu] of [
    ['arm', 'linux', 'arm'], ['arm64', 'linux', 'arm64'], ['ppc64', 'linux', 'ppc64'], ['riscv64', 'linux', 'riscv64'], ['s390x', 'linux', 's390x'], ['x64', 'linux', 'x64'], ['musl-arm64', 'linux', 'arm64'], ['musl-x64', 'linux', 'x64'],
  ] as const) {
    miniflareSharpRows[`node_modules/miniflare/node_modules/@img/sharp-linux${platform.startsWith('musl') ? '' : '-'}${platform}`] = { version: '0.35.2', license: 'Apache-2.0', dev: true, optional: true, os: [os], cpu: [cpu] };
    miniflareSharpRows[`node_modules/miniflare/node_modules/@img/sharp-libvips-linux${platform.startsWith('musl') ? '' : '-'}${platform}`] = { version: '1.3.1', license: 'LGPL-3.0-or-later', dev: true, optional: true, os: [os], cpu: [cpu] };
  }
  for (const [platform, cpu] of [['darwin-arm64', 'arm64'], ['darwin-x64', 'x64']] as const) miniflareSharpRows[`node_modules/miniflare/node_modules/@img/sharp-libvips-${platform}`] = { version: '1.3.1', license: 'LGPL-3.0-or-later', dev: true, optional: true, os: ['darwin'], cpu: [cpu] };
  const runLicense = (packages: Record<string, unknown>, output: string | Record<string, string | Uint8Array> = '') => {
    const dir = fixture({ 'package-lock.json': { packages } });
    const out = join(dir, 'out');
    const files = typeof output === 'string' ? { 'licenses/index.html': output } : output;
    for (const [name, contents] of Object.entries(files)) {
      mkdirSync(join(out, name, '..'), { recursive: true });
      writeFileSync(join(out, name), contents);
    }
    if (!('licenses/index.html' in files)) {
      mkdirSync(join(out, 'licenses'), { recursive: true });
      writeFileSync(join(out, 'licenses', 'index.html'), '');
    }
    return run('check-licenses.mjs', ['--lockfile', join(dir, 'package-lock.json'), '--out', out]);
  };
  it('allows reviewed permissive licenses', () => expect(runLicense({ 'node_modules/alpha': { version: '1.0.0', license: 'MIT' } }).status).toBe(0));
  it('rejects denied licenses', () => expect(runLicense({ 'node_modules/alpha': { version: '1.0.0', license: 'GPL-3.0-only' } }).status).not.toBe(0));
  it('rejects unknown licenses', () => expect(runLicense({ 'node_modules/alpha': { version: '1.0.0' } }).status).not.toBe(0));
  it('allows exact MIT-0 packages without notice', () => expect(runLicense({ 'node_modules/@csstools/color-helpers': { version: '6.1.0', license: 'MIT-0', dev: true } }).status).toBe(0));
  it('requires the full exact caniuse-lite attribution', () => expect(runLicense({ 'node_modules/caniuse-lite': { version: '1.0.30001809', license: 'CC-BY-4.0' } }, attribution).status).toBe(0));
  it('fails when required attribution is incomplete', () => expect(runLicense({ 'node_modules/caniuse-lite': { version: '1.0.30001809', license: 'CC-BY-4.0' } }, 'Can I Use').status).not.toBe(0));
  it('inventories the complete exact sharp family as build-only conditional', () => {
    const result = runLicense(sharpRows);
    expect(result.status).toBe(0);
    expect(result.stdout.match(/BUILD_ONLY_CONDITIONAL/g)).toHaveLength(27);
  });
  it('inventories the complete exact Miniflare sharp family as deployment-only conditional', () => {
    const result = runLicense(miniflareSharpRows);
    expect(result.status).toBe(0);
    expect(result.stdout.match(/DEPLOYMENT_ONLY_CONDITIONAL/g)).toHaveLength(27);
  });
  it.each(Object.entries(miniflareSharpRows))('rejects Miniflare sharp without dev=true: %s', (path, entry) => {
    expect(runLicense({ [path]: { ...entry, dev: false } }).status).not.toBe(0);
  });
  it.each([
    ['node_modules/miniflare/node_modules/sharp', { ...miniflareSharpRows['node_modules/miniflare/node_modules/sharp'], version: '0.35.3' }],
    ['node_modules/miniflare/node_modules/@img/sharp-linux-x64', { ...miniflareSharpRows['node_modules/miniflare/node_modules/@img/sharp-linux-x64'], cpu: ['arm64'] }],
    ['node_modules/miniflare/node_modules/@img/sharp-libvips-linux-x64', { ...miniflareSharpRows['node_modules/miniflare/node_modules/@img/sharp-libvips-linux-x64'], license: 'Apache-2.0' }],
    ['node_modules/miniflare/node_modules/@img/sharp-wasm32', { ...miniflareSharpRows['node_modules/miniflare/node_modules/@img/sharp-wasm32'], optional: false }],
  ])('rejects Miniflare sharp path/version/license/flag drift: %s', (path, entry) => {
    expect(runLicense({ [path]: entry }).status).not.toBe(0);
  });
  it.each([
    ['node_modules/wrangler', { version: '4.121.0', license: 'MIT OR Apache-2.0', dev: true }],
    ['node_modules/@cloudflare/kv-asset-handler', { version: '0.5.0', license: 'MIT OR Apache-2.0', dev: true }],
    ['node_modules/@cloudflare/unenv-preset', { version: '2.16.1', license: 'MIT OR Apache-2.0', dev: true }],
  ])('accepts exact deployment-only dual license package: %s', (path, entry) => {
    expect(runLicense({ [path]: entry }).status).toBe(0);
  });
  it.each([
    ['node_modules/wrangler', { version: '4.121.1', license: 'MIT OR Apache-2.0', dev: true }],
    ['node_modules/@cloudflare/kv-asset-handler', { version: '0.5.0', license: 'MIT OR Apache-2.0' }],
    ['node_modules/other', { version: '4.121.0', license: 'MIT OR Apache-2.0', dev: true }],
  ])('rejects non-exact deployment-only dual license package: %s', (path, entry) => {
    expect(runLicense({ [path]: entry }).status).not.toBe(0);
  });
  it.each(Object.entries(sharpRows))('rejects sharp family row without optional=true: %s', (path, entry) => {
    expect(runLicense({ [path]: { ...entry, optional: false } }).status).not.toBe(0);
  });
  it.each(Object.entries(sharpRows).filter(([, entry]) => entry.license === 'Apache-2.0'))('rejects unapproved Apache-only sharp family version: %s', (path, entry) => {
    expect(runLicense({ [path]: { ...entry, version: '9.9.9' } }).status).not.toBe(0);
  });
  it.each([
    ['node_modules/sharp', { ...sharpRows['node_modules/sharp'], dev: false }],
    ['node_modules/@img/sharp-darwin-arm64', { ...sharpRows['node_modules/@img/sharp-darwin-arm64'], os: ['linux'] }],
    ['node_modules/@img/sharp-darwin-arm64', { ...sharpRows['node_modules/@img/sharp-darwin-arm64'], cpu: ['x64'] }],
    ['node_modules/@img/sharp-linux-x64', { ...sharpRows['node_modules/@img/sharp-linux-x64'], libc: ['musl'] }],
    ['node_modules/@img/sharp-win32-x64', { ...sharpRows['node_modules/@img/sharp-win32-x64'], version: '0.35.4' }],
    ['node_modules/@img/sharp-wasm32', { ...sharpRows['node_modules/@img/sharp-wasm32'], license: 'Apache-2.0' }],
    ['node_modules/@img/sharp-plan9-x64', { version: '0.35.3', license: 'Apache-2.0', optional: true, os: ['plan9'], cpu: ['x64'] }],
  ])('rejects sharp family path/version/license/flag drift: %s', (path, entry) => {
    expect(runLicense({ [path]: entry }).status).not.toBe(0);
  });
  it('does not exempt an unrelated optional LGPL package', () => expect(runLicense({ 'node_modules/other': { version: '1.0.0', license: 'LGPL-3.0-or-later', optional: true } }).status).not.toBe(0));
  it('fails malformed SPDX expressions', () => expect(runLicense({ 'node_modules/other': { version: '1.0.0', license: 'MIT AND' } }).status).not.toBe(0));
  it('reports MPL notice for exact test-only packages', () => {
    const result = runLicense({ 'node_modules/axe-core': { version: '4.12.1', license: 'MPL-2.0', dev: true } }, axeNotice);
    expect(result.status).toBe(0); expect(result.stdout).toContain('MPL-2.0 notice');
  });
  it('rejects MPL in runtime or output', () => {
    expect(runLicense({ 'node_modules/axe-core': { version: '4.12.1', license: 'MPL-2.0' } }).status).not.toBe(0);
    expect(runLicense({ 'node_modules/axe-core': { version: '4.12.1', license: 'MPL-2.0', dev: true } }, 'axe-core runtime bundle').status).not.toBe(0);
  });
  it('inventories the exact top-level Lightning CSS build package', () => {
    const result = runLicense({ 'node_modules/lightningcss': { version: '1.32.0', license: 'MPL-2.0', dev: true } }, lightningNotice);
    expect(result.status).toBe(0); expect(result.stdout).toContain('BUILD_ONLY_CONDITIONAL');
  });
  it('accepts all exact top-level Lightning CSS optional platform rows', () => {
    const packages = Object.fromEntries(platforms.map((platform) => [`node_modules/lightningcss-${platform}`, { version: '1.32.0', license: 'MPL-2.0', dev: true, optional: true }]));
    expect(runLicense(packages, lightningNotice).status).toBe(0);
  });
  it.each([
    ['node_modules/lightningcss', { version: '1.32.1', license: 'MPL-2.0', dev: true }],
    ['node_modules/lightningcss', { version: '1.32.0', license: 'MPL-2.0' }],
    ['node_modules/lightningcss-darwin-arm64', { version: '1.32.0', license: 'MPL-2.0', dev: true }],
    ['node_modules/lightningcss-plan9-x64', { version: '1.32.0', license: 'MPL-2.0', dev: true, optional: true }],
    ['node_modules/unrelated-mpl', { version: '1.0.0', license: 'MPL-2.0', dev: true }],
  ])('rejects non-exact top-level MPL row %s', (path, entry) => {
    expect(runLicense({ [path]: entry }, lightningNotice).status).not.toBe(0);
  });
  it('inventories the exact nested Vite Lightning CSS test package', () => {
    const result = runLicense({ 'node_modules/vite/node_modules/lightningcss': { version: '1.33.0', license: 'MPL-2.0', dev: true } }, lightningNotice);
    expect(result.status).toBe(0); expect(result.stdout).toContain('TEST_ONLY_NOTICE');
  });
  it('accepts all exact nested Vite Lightning CSS optional platform rows', () => {
    const packages = Object.fromEntries(platforms.map((platform) => [`node_modules/vite/node_modules/lightningcss-${platform}`, { version: '1.33.0', license: 'MPL-2.0', dev: true, optional: true }]));
    expect(runLicense(packages, lightningNotice).status).toBe(0);
  });
  it.each([
    ['node_modules/lightningcss', { version: '1.33.0', license: 'MPL-2.0', dev: true }],
    ['node_modules/vite/node_modules/lightningcss', { version: '1.32.0', license: 'MPL-2.0', dev: true }],
    ['node_modules/other/node_modules/lightningcss', { version: '1.33.0', license: 'MPL-2.0', dev: true }],
    ['node_modules/vite/node_modules/lightningcss', { version: '1.33.0', license: 'MPL-2.0' }],
    ['node_modules/vite/node_modules/lightningcss-darwin-arm64', { version: '1.33.0', license: 'MPL-2.0', dev: true }],
    ['node_modules/vite/node_modules/unrelated-mpl', { version: '1.0.0', license: 'MPL-2.0', dev: true }],
  ])('rejects non-exact nested MPL row %s', (path, entry) => {
    expect(runLicense({ [path]: entry }, lightningNotice).status).not.toBe(0);
  });
  it('accepts exact Lightning CSS notices in exported Licenses artifacts', () => {
    const result = runLicense({}, {
      'licenses/index.html': lightningNotice,
      'licenses/index.txt': lightningNotice,
      'licenses/__next._full.txt': lightningNotice,
      'licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt': lightningNotice,
    });
    expect(result.status).toBe(0);
  });
  it('rejects Lightning CSS notice words outside the Licenses route', () => {
    expect(runLicense({}, { 'licenses/index.html': lightningNotice, 'about/index.html': lightningNotice }).status).not.toBe(0);
  });
  it('rejects an incomplete or altered Lightning CSS notice', () => {
    expect(runLicense({}, lightningNotice.replace('1.33.0', '1.33.x')).status).not.toBe(0);
  });
  it.each(['browserslistToTargets', 'composeVisitors', 'bundleAsync', 'transformStyleAttribute', 'parcel-bundler/lightningcss/src/index.js', 'lightningcss.darwin-arm64.node'])('rejects Lightning CSS code marker %s anywhere', (marker) => {
    expect(runLicense({}, { 'licenses/index.html': lightningNotice, 'bundle.js': marker }).status).not.toBe(0);
    expect(runLicense({}, { 'licenses/index.html': `${lightningNotice}\n${marker}` }).status).not.toBe(0);
  });
  it('allows generated Tailwind CSS without Lightning CSS source markers', () => {
    expect(runLicense({}, { 'licenses/index.html': '', 'styles.css': '/*! tailwindcss v4.3.3 | MIT License | https://tailwindcss.com */' }).status).toBe(0);
  });
  it('allows a normal JavaScript .node property string', () => {
    expect(runLicense({}, { 'licenses/index.html': '', 'bundle.js': 'const value = tree.node?.value;' }).status).toBe(0);
  });
  it.each(['native.node', 'library.dylib', 'library.so', 'library.dll', 'engine.wasm', 'sharp-libvips-marker.js'])('rejects conditional output marker %s', (name) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-license-output-')); const out = join(dir, 'out'); mkdirSync(join(out, 'licenses'), { recursive: true }); writeFileSync(join(out, 'licenses', 'index.html'), ''); writeFileSync(join(out, name), 'sharp libvips'); writeFileSync(join(dir, 'package-lock.json'), JSON.stringify({ packages: {} }));
    expect(run('check-licenses.mjs', ['--lockfile', join(dir, 'package-lock.json'), '--out', out]).status).not.toBe(0);
  });
  it.each(['addon.node', 'library.dylib', 'library.so', 'library.dll', 'engine.wasm'])('rejects forbidden binaries inside Licenses %s', (name) => {
    expect(runLicense({}, { 'licenses/index.html': '', [`licenses/${name}`]: 'x' }).status).not.toBe(0);
  });
  it.each(renamedBinaries)('rejects renamed binary magic in license output: %s', (name, bytes) => {
    expect(runLicense({}, { 'licenses/index.html': '', [name]: bytes }).status).not.toBe(0);
  });
  it.each([
    'WebAssembly.instantiate(bytes)',
    'WebAssembly.compile(bytes)',
    'new WebAssembly.Module(bytes)',
    'const embeddedModule = "AGFzbQAAAAA="',
  ])('rejects embedded browser runtime marker in license output: %s', (marker) => {
    expect(runLicense({}, { 'licenses/index.html': '', 'bundle.js': marker }).status).not.toBe(0);
  });
  it('allows non-executable WebAssembly prose in license output', () => {
    expect(runLicense({}, { 'licenses/index.html': '', 'notes.js': 'const note = "WebAssembly support is not available";' }).status).toBe(0);
  });
  it('rejects an embedded runtime marker in RSC license output', () => {
    expect(runLicense({}, { 'licenses/index.html': '', 'route.rsc': 'WebAssembly.instantiate(bytes)' }).status).not.toBe(0);
  });
  it.each(['loader.mjs', 'loader'])('rejects embedded runtime marker in every license output extension: %s', (name) => {
    expect(runLicense({}, { 'licenses/index.html': '', [name]: 'WebAssembly.instantiate(bytes)' }).status).not.toBe(0);
  });
});

describe('static asset policy', () => {
  const runAsset = (bytes: number, manifest?: unknown) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-assets-'));
    const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, 'asset.bin'), Buffer.alloc(bytes));
    const args = ['--out', out];
    if (manifest) { const path = join(dir, 'external.json'); writeFileSync(path, JSON.stringify(manifest)); args.push('--external-manifest', path); }
    return run('check-static-assets.mjs', args);
  };
  it('accepts an asset at 26,214,400 bytes', () => expect(runAsset(26_214_400).status).toBe(0));
  it('rejects an asset at 26,214,401 bytes', () => expect(runAsset(26_214_401).status).not.toBe(0));
  it('reports external manifest entries separately from out', () => {
    const result = runAsset(1, { assets: [{ path: 'engine.wasm', bytes: 40_000_000, hosting: 'external' }] });
    expect(result.status).toBe(0); expect(result.stdout).toContain('external: engine.wasm');
  });
  it.each(['addon.node', 'library.dylib', 'library.so', 'library.dll', 'engine.wasm'])('rejects forbidden static binary %s', (name) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-binary-')); const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, name), 'x');
    expect(run('check-static-assets.mjs', ['--out', out]).status).not.toBe(0);
  });
  it.each(renamedBinaries)('rejects renamed static binary magic: %s', (name, bytes) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-renamed-binary-')); const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, name), bytes);
    expect(run('check-static-assets.mjs', ['--out', out]).status).not.toBe(0);
  });
  it.each([
    ['bundle.js', 'WebAssembly.instantiate(bytes)'],
    ['bundle.js', 'WebAssembly.compile(bytes)'],
    ['bundle.js', 'new WebAssembly.Module(bytes)'],
    ['route.txt', 'const embeddedModule = "AGFzbQAAAAA="'],
  ])('rejects embedded runtime marker in browser asset %s', (name, marker) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-embedded-runtime-')); const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, name), marker);
    expect(run('check-static-assets.mjs', ['--out', out]).status).not.toBe(0);
  });
  it('allows non-executable WebAssembly prose in a browser asset', () => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-runtime-prose-')); const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, 'notes.js'), 'const note = "WebAssembly support is not available";');
    expect(run('check-static-assets.mjs', ['--out', out]).status).toBe(0);
  });
  it('rejects an embedded runtime marker in an RSC asset', () => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-rsc-runtime-')); const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, 'route.rsc'), 'WebAssembly.instantiate(bytes)');
    expect(run('check-static-assets.mjs', ['--out', out]).status).not.toBe(0);
  });
  it.each(['loader.mjs', 'loader'])('rejects embedded runtime marker in every static asset extension: %s', (name) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-extensionless-runtime-')); const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, name), 'WebAssembly.instantiate(bytes)');
    expect(run('check-static-assets.mjs', ['--out', out]).status).not.toBe(0);
  });
  it('allows a generic JavaScript .node property in a static asset', () => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-node-prose-')); const out = join(dir, 'out'); mkdirSync(out); writeFileSync(join(out, 'bundle.js'), 'const value = tree.node?.value;');
    expect(run('check-static-assets.mjs', ['--out', out]).status).toBe(0);
  });
});

describe('Phase 3 SEO policy', () => {
  const candidateOrigin = 'https://localdata-preview.fan13519996230.workers.dev';
  const tools = [
    ['csv-viewer', 'View a CSV file as a structured table', ['csv-sql-query', 'csv-to-json', 'csv-to-parquet']],
    ['csv-sql-query', 'Plan a restricted SQL analysis for CSV data', ['csv-viewer', 'csv-to-json']],
    ['csv-to-json', 'Convert CSV records into a defined JSON shape', ['json-to-csv', 'csv-viewer']],
    ['json-to-csv', 'Turn JSON records into an explicit CSV table', ['csv-to-json', 'csv-viewer']],
    ['csv-to-parquet', 'Create a verifiable Parquet file from CSV data', ['parquet-viewer', 'csv-viewer']],
    ['parquet-viewer', 'Inspect Parquet schema and bounded row windows', ['csv-to-parquet', 'csv-viewer']],
    ['sqlite-viewer', 'Review a SQLite database in read-only view mode', ['csv-viewer', 'parquet-viewer']],
  ] as const;

  const staticHtml = (route: string, h1: string, related: readonly string[]) => `<!doctype html><html><head><title>${h1} — LocalData</title><meta name="description" content="A complete candidate description for this planned LocalData tool page and its current verification limitations."><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/${route}/"></head><body><h1>${h1}</h1><strong>Not available in this candidate</strong><span>Planned</span><h2>Current limitations</h2><p>No file processing is present.</p><a href="/privacy/">Privacy</a><a href="/licenses/">Licenses</a><section data-section="related-tools">${related.map((slug) => `<a href="/${slug}/">${slug}</a>`).join('')}</section></body></html>`;

  const runPhase3Seo = (overrides: Record<string, string> = {}, includeTools = true) => {
    const dir = mkdtempSync(join(tmpdir(), 'localdata-phase3-seo-'));
    const out = join(dir, 'out');
    const directoryLinks = includeTools
      ? tools.map(([slug]) => `<a data-tool-route="/${slug}/" href="/${slug}/">${slug}</a>`).join('')
      : '';
    const files: Record<string, string> = {
      'index.html': `<!doctype html><html><head><title>LocalData</title><meta name="description" content="Static page"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/"></head><body><h1>LocalData</h1>${directoryLinks}</body></html>`,
      'privacy/index.html': `<!doctype html><html><head><title>Privacy</title><meta name="description" content="Static page"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/privacy/"></head><body><h1>Privacy</h1></body></html>`,
      'licenses/index.html': `<!doctype html><html><head><title>Licenses</title><meta name="description" content="Static page"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/licenses/"></head><body><h1>Licenses</h1></body></html>`,
      'workspace/index.html': `<!doctype html><html><head><title>Workspace</title><meta name="description" content="Static page"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${candidateOrigin}/workspace/"></head><body><h1>Data workspace</h1><p>Choose the file again</p></body></html>`,
      'robots.txt': 'User-Agent: *\nDisallow: /\n',
      'sitemap.xml': '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
    };
    if (includeTools) {
      for (const [slug, h1, related] of tools) files[`${slug}/index.html`] = staticHtml(slug, h1, related);
    }
    Object.assign(files, overrides);
    for (const [name, contents] of Object.entries(files)) {
      mkdirSync(join(out, name, '..'), { recursive: true });
      writeFileSync(join(out, name), contents);
    }
    return run('check-seo.mjs', ['--out', out]);
  };

  it('accepts all seven truthful planned static tool pages', () => {
    expect(runPhase3Seo().status).toBe(0);
  });

  it('accepts revised unique copy and a valid related graph without a checker-side Registry copy', () => {
    const revised = staticHtml('csv-viewer', 'Review the planned CSV table inspection boundary', ['parquet-viewer', 'sqlite-viewer']);
    expect(runPhase3Seo({ 'csv-viewer/index.html': revised }).status).toBe(0);
  });

  it('rejects an output that omits the complete Phase 3 tool route set', () => {
    expect(runPhase3Seo({}, false).status).not.toBe(0);
  });

  it('rejects a planned tool route in the sitemap', () => {
    const sitemap = `<urlset><url><loc>${candidateOrigin}/csv-viewer/</loc></url></urlset>`;
    expect(runPhase3Seo({ 'sitemap.xml': sitemap }).status).not.toBe(0);
  });

  it('rejects structured data on a planned tool page', () => {
    const [slug, h1, related] = tools[0];
    expect(runPhase3Seo({ [`${slug}/index.html`]: staticHtml(slug, h1, related).replace('</body>', '<script type="application/ld+json">{}</script></body>') }).status).not.toBe(0);
  });

  it('rejects unsupported availability, capacity, and absolute privacy claims', () => {
    const [slug, h1, related] = tools[0];
    const unsupportedClaim = '<p>Supports 5 GB files instantly, and your files never leave this device.</p>';
    const invalid = staticHtml(slug, h1, related).replace('</body>', `${unsupportedClaim}</body>`);
    expect(runPhase3Seo({ [`${slug}/index.html`]: invalid }).status).not.toBe(0);
  });

  it.each([
    'Supports large files.',
    'Files are processed locally without uploads.',
    'Execute SQL queries in your browser.',
    'Your data remains on this device.',
  ])('rejects an unverified planned-page claim: %s', (claim) => {
    const [slug, h1, related] = tools[0];
    const invalid = staticHtml(slug, h1, related).replace('</body>', `<p>${claim}</p></body>`);
    expect(runPhase3Seo({ [`${slug}/index.html`]: invalid }).status).not.toBe(0);
  });

  it('rejects a planned page without truthful status or with a dead related route', () => {
    const [slug, h1] = tools[0];
    const invalid = staticHtml(slug, h1, ['not-registered']).replace('Not available in this candidate', 'Available now');
    expect(runPhase3Seo({ [`${slug}/index.html`]: invalid }).status).not.toBe(0);
  });
});
