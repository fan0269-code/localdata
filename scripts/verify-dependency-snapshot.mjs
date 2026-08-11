import { readFile } from 'node:fs/promises';

const valueAfter = (flag, fallback) => { const index = process.argv.indexOf(flag); return index === -1 ? fallback : process.argv[index + 1]; };
const policyPath = valueAfter('--policy', new URL('../config/dependency-policy.json', import.meta.url));
const manifestPath = valueAfter('--manifest', new URL('../package.json', import.meta.url));
const lockPath = valueAfter('--lockfile', new URL('../package-lock.json', import.meta.url));
const policy = JSON.parse(await readFile(policyPath));
const args = new Set(process.argv.slice(2));
const registry = valueAfter('--registry', policy.registry);
const checkAll = args.has('--all-direct');
const checkInstalled = args.has('--installed-direct');

if (checkAll === checkInstalled || !registry?.startsWith('https://registry.npmjs.org')) {
  throw new Error('Use exactly one of --all-direct or --installed-direct with the official npm registry.');
}

const stableRepository = (value) => (typeof value === 'string' ? value : value?.url ?? null);
const same = (actual, expected) => JSON.stringify(actual ?? {}) === JSON.stringify(expected ?? {});
const failures = [];

async function verifyRegistry(name, expected) {
  const response = await fetch(`${registry}/${encodeURIComponent(name)}/${expected.version}`, {
    headers: { accept: 'application/json' },
  });
  if (!response.ok) {
    failures.push(`${name}: registry returned ${response.status}`);
    return;
  }

  const actual = await response.json();
  for (const [field, value] of Object.entries({
    version: actual.version,
    license: actual.license,
    engines: actual.engines ?? {},
    repository: stableRepository(actual.repository),
    tarball: actual.dist?.tarball,
    integrity: actual.dist?.integrity,
  })) {
    if (!same(value, expected[field])) failures.push(`${name}: ${field} does not match policy`);
  }
}

if (checkAll) {
  await Promise.all(Object.entries(policy.packages).map(([name, expected]) => verifyRegistry(name, expected)));
} else {
  const [manifest, lock] = await Promise.all([manifestPath, lockPath].map(async (path) => JSON.parse(await readFile(path))));
  const direct = { ...(manifest.dependencies ?? {}), ...(manifest.devDependencies ?? {}) };
  const root = lock.packages?.[''] ?? {};
  for (const group of ['dependencies', 'devDependencies']) {
    const names = new Set([...Object.keys(manifest[group] ?? {}), ...Object.keys(root[group] ?? {})]);
    for (const name of names) if (manifest[group]?.[name] !== root[group]?.[name]) failures.push(`${name}: package-lock root ${group} does not match package.json`);
  }
  for (const [name, version] of Object.entries(direct)) {
    const expected = policy.packages[name];
    if (!expected) {
      failures.push(`${name}: direct dependency is not in the approved policy`);
      continue;
    }
    if (version !== expected.version) failures.push(`${name}: package.json version ${version} does not match ${expected.version}`);
    const group = Object.hasOwn(manifest.devDependencies ?? {}, name) ? 'development' : 'runtime';
    if (expected.role !== group) failures.push(`${name}: package.json role ${group} does not match ${expected.role}`);
    const locked = lock.packages?.[`node_modules/${name}`];
    if (!locked) { failures.push(`${name}: package-lock direct row is missing`); continue; }
    for (const [field, actual, approved] of [
      ['version', locked.version, expected.version],
      ['license', locked.license, expected.license],
      ['resolved', locked.resolved, expected.tarball],
      ['integrity', locked.integrity, expected.integrity],
    ]) if (actual !== approved) failures.push(`${name}: lock ${field} ${actual ?? '(missing)'} does not match ${approved ?? '(missing)'}`);
  }
  for (const [name, expected] of Object.entries(policy.packages)) {
    if (expected.firstInstallTask === 1 && direct[name] !== expected.version) {
      failures.push(`${name}: Task 1 direct dependency is missing or mismatched`);
    }
  }
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Dependency snapshot verified (${checkAll ? 'all approved packages' : 'installed Task 1 direct packages'}).`);
}
