import { readFile } from 'node:fs/promises';

const valueAfter = (flag, fallback) => {
  const index = process.argv.indexOf(flag);
  return index === -1 ? fallback : process.argv[index + 1];
};
const manifestPath = valueAfter('--manifest', 'package.json');
const lockPath = valueAfter('--lockfile', 'package-lock.json');
const policyPath = valueAfter('--policy', 'config/dependency-policy.json');
const [manifest, lock, policy] = await Promise.all([manifestPath, lockPath, policyPath].map(async (path) => JSON.parse(await readFile(path, 'utf8'))));
const direct = { ...(manifest.dependencies ?? {}), ...(manifest.devDependencies ?? {}) };
const failures = [];

for (const [name, version] of Object.entries(direct)) {
  const approved = policy.packages?.[name];
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) failures.push(`${name}: ranged or non-exact direct version ${version}`);
  if (!approved || approved.version !== version) failures.push(`${name}: not approved at ${version}`);
  const locked = lock.packages?.[`node_modules/${name}`]?.version;
  if (locked !== version) failures.push(`${name}: lock drift (${locked ?? 'missing'})`);
}

if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(`Direct dependencies verified (${Object.keys(direct).length}).`);
