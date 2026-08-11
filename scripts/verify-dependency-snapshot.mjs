import { readFile } from 'node:fs/promises';

const policy = JSON.parse(await readFile(new URL('../config/dependency-policy.json', import.meta.url)));
const args = new Set(process.argv.slice(2));
const registryFlag = process.argv.indexOf('--registry');
const registry = registryFlag >= 0 ? process.argv[registryFlag + 1] : policy.registry;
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
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url)));
  const direct = { ...(manifest.dependencies ?? {}), ...(manifest.devDependencies ?? {}) };
  for (const [name, version] of Object.entries(direct)) {
    const expected = policy.packages[name];
    if (!expected) {
      failures.push(`${name}: direct dependency is not in the approved policy`);
    } else if (version !== expected.version) {
      failures.push(`${name}: package.json version ${version} does not match ${expected.version}`);
    }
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
