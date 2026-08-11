import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const valueAfter = (flag, fallback) => { const index = process.argv.indexOf(flag); return index === -1 ? fallback : process.argv[index + 1]; };
const out = valueAfter('--out', 'out');
const manifestPath = valueAfter('--external-manifest');
const limit = 26_214_400;
const files = [];
async function walk(dir) { for (const entry of await readdir(dir, { withFileTypes: true })) { const path = join(dir, entry.name); if (entry.isDirectory()) await walk(path); else files.push(path); } }
await walk(out);
const failures = [];
for (const path of files) { const bytes = (await stat(path)).size; const name = relative(out, path); if (bytes > limit) failures.push(`${name}: ${bytes} bytes exceeds ${limit}`); if (/\.(?:node|dylib|so|dll|wasm)$/i.test(name)) failures.push(`${name}: forbidden static binary`); if (/\.wasm$|worker|extension|index\.html$/i.test(name)) console.log(`asset: ${name} (${bytes} bytes)`); }
if (manifestPath) { const manifest = JSON.parse(await readFile(manifestPath, 'utf8')); for (const asset of manifest.assets ?? []) { if (asset.hosting !== 'external') failures.push(`${asset.path}: external manifest entry is not external`); else console.log(`external: ${asset.path} (${asset.bytes} bytes)`); } }
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; } else console.log(`Static assets verified (${files.length} files, limit ${limit} bytes).`);
