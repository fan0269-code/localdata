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
});

describe('license policy', () => {
  const attribution = "Browser compatibility data: Can I Use (https://caniuse.com/), created and maintained by Alexis Deveria, and packaged as caniuse-lite 1.0.30001809 (package author metadata: Ben Briggs). The data is available under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). LocalData's current static output does not include the caniuse-lite database or a modified database. The source data is supplied AS IS, without warranties, and this attribution does not imply endorsement.";
  const axeNotice = 'Test-only accessibility tooling: @axe-core/playwright 4.12.1 and axe-core 4.12.1 are licensed under MPL-2.0 (https://www.mozilla.org/MPL/2.0/). Both packages are test-only and not included in the current static output.';
  const lightningNotice = 'Lightning CSS 1.32.0 and 1.33.0 (MPL-2.0). Project: https://github.com/parcel-bundler/lightningcss. Registry records: https://registry.npmjs.org/lightningcss/1.32.0 and https://registry.npmjs.org/lightningcss/1.33.0. License: https://www.mozilla.org/MPL/2.0/. Roles: 1.32.0 build-only via @tailwindcss/node; 1.33.0 test-only via Vitest/Vite. Lightning CSS is not included in the current static output; generated CSS is output of the tool, not Lightning CSS source or executable code.';
  const platforms = ['android-arm64', 'darwin-arm64', 'darwin-x64', 'freebsd-x64', 'linux-arm-gnueabihf', 'linux-arm64-gnu', 'linux-arm64-musl', 'linux-x64-gnu', 'linux-x64-musl', 'win32-arm64-msvc', 'win32-x64-msvc'];
  const runLicense = (packages: Record<string, unknown>, output: string | Record<string, string> = '') => {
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
  it.each([
    ['@img/sharp-win32-x64', '0.35.3', 'Apache-2.0 AND LGPL-3.0-or-later'],
    ['@img/sharp-wasm32', '0.35.3', 'Apache-2.0 AND LGPL-3.0-or-later AND MIT'],
    ['@img/sharp-libvips-linux-x64', '1.3.2', 'LGPL-3.0-or-later'],
  ])('inventories exact build-only conditional %s', (name, version, license) => {
    const result = runLicense({ [`node_modules/${name}`]: { version, license, optional: true } });
    expect(result.status).toBe(0); expect(result.stdout).toContain('BUILD_ONLY_CONDITIONAL');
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
});
