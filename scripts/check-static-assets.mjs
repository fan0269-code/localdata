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
const binaryFormat = (bytes) => {
  const prefix = bytes.subarray(0, 4).toString('hex');
  if (prefix === '0061736d') return 'Wasm';
  if (prefix === '7f454c46') return 'ELF';
  if (['feedface', 'feedfacf', 'cefaedfe', 'cffaedfe'].includes(prefix)) return 'Mach-O';
  if (['cafebabe', 'bebafeca', 'cafebabf', 'bfbafeca'].includes(prefix)) return 'fat Mach-O';
  if (bytes.subarray(0, 2).toString('hex') === '4d5a') return 'PE/MZ';
};
const embeddedRuntime = /\bWebAssembly\s*\.\s*(?:instantiate(?:Streaming)?|compile(?:Streaming)?|Module)\b|AGFzbQ/;
for (const path of files) {
  const contents = await readFile(path);
  const bytes = (await stat(path)).size;
  const name = relative(out, path);
  if (bytes > limit) failures.push(`${name}: ${bytes} bytes exceeds ${limit}`);
  if (/\.(?:node|dylib|so|dll|wasm)$/i.test(name)) failures.push(`${name}: forbidden static binary`);
  const format = binaryFormat(contents);
  if (format) failures.push(`${name}: forbidden ${format} magic bytes`);
  if (/\.(?:js|css|html|txt|rsc)$/i.test(name) && embeddedRuntime.test(contents.toString('utf8'))) failures.push(`${name}: forbidden embedded WebAssembly runtime/module marker`);
  if (/\.wasm$|worker|extension|index\.html$/i.test(name)) console.log(`asset: ${name} (${bytes} bytes)`);
}
if (manifestPath) { const manifest = JSON.parse(await readFile(manifestPath, 'utf8')); for (const asset of manifest.assets ?? []) { if (asset.hosting !== 'external') failures.push(`${asset.path}: external manifest entry is not external`); else console.log(`external: ${asset.path} (${asset.bytes} bytes)`); } }
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; } else console.log(`Static assets verified (${files.length} files, limit ${limit} bytes).`);
