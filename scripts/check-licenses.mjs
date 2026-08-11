import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

const valueAfter = (flag, fallback) => { const index = process.argv.indexOf(flag); return index === -1 ? fallback : process.argv[index + 1]; };
const lock = JSON.parse(await readFile(valueAfter('--lockfile', 'package-lock.json'), 'utf8'));
const out = valueAfter('--out', 'out');
const allowAtoms = new Set(['MIT', 'MIT-0', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', '0BSD', 'CC0-1.0', 'BlueOak-1.0.0', 'Python-2.0']);
const libvips = new Set(['darwin-arm64', 'darwin-x64', 'linux-arm', 'linux-arm64', 'linux-ppc64', 'linux-riscv64', 'linux-s390x', 'linux-x64', 'linuxmusl-arm64', 'linuxmusl-x64'].map((platform) => `@img/sharp-libvips-${platform}`));
const sharpWindows = new Set(['@img/sharp-win32-arm64', '@img/sharp-win32-ia32', '@img/sharp-win32-x64']);
const lightningPlatforms = new Set(['android-arm64', 'darwin-arm64', 'darwin-x64', 'freebsd-x64', 'linux-arm-gnueabihf', 'linux-arm64-gnu', 'linux-arm64-musl', 'linux-x64-gnu', 'linux-x64-musl', 'win32-arm64-msvc', 'win32-x64-msvc']);
const caniuseNotice = "Browser compatibility data: Can I Use (https://caniuse.com/), created and maintained by Alexis Deveria, and packaged as caniuse-lite 1.0.30001809 (package author metadata: Ben Briggs). The data is available under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). LocalData's current static output does not include the caniuse-lite database or a modified database. The source data is supplied AS IS, without warranties, and this attribution does not imply endorsement.";
const axeNotice = 'Test-only accessibility tooling: @axe-core/playwright 4.12.1 and axe-core 4.12.1 are licensed under MPL-2.0 (https://www.mozilla.org/MPL/2.0/). Both packages are test-only and not included in the current static output.';
const sharpNotice = "Build-only optional tooling: Next.js may install sharp 0.35.3 platform packages and prebuilt libvips 1.3.2 libraries for the build host. These native packages are not included in LocalData's current static output. Any future distribution of a sharp/libvips package or binary requires a new component-level license review before release.";
const lightningNotice = 'Lightning CSS 1.32.0 and 1.33.0 (MPL-2.0). Project: https://github.com/parcel-bundler/lightningcss. Registry records: https://registry.npmjs.org/lightningcss/1.32.0 and https://registry.npmjs.org/lightningcss/1.33.0. License: https://www.mozilla.org/MPL/2.0/. Roles: 1.32.0 build-only via @tailwindcss/node; 1.33.0 test-only via Vitest/Vite. Lightning CSS is not included in the current static output; generated CSS is output of the tool, not Lightning CSS source or executable code.';
const failures = [], inventory = [], noticePackages = [];

const atoms = (expression) => {
  if (typeof expression !== 'string' || !expression.trim() || /\bOR\b/.test(expression)) return null;
  const clean = expression.replace(/[()]/g, '').trim();
  const parts = clean.split(/\s+AND\s+/);
  if (!parts.length || parts.some((part) => !/^[A-Za-z0-9.+-]+$/.test(part))) return null;
  return parts;
};
for (const [path, entry] of Object.entries(lock.packages ?? {})) {
  if (!path.startsWith('node_modules/')) continue;
  const name = path.slice('node_modules/'.length), id = `${name}@${entry.version}`, parsed = atoms(entry.license);
  const installed = existsSync(join('node_modules', name, 'package.json')) ? 'installed' : 'lock-only';
  if (!parsed) { failures.push(`${id}: missing or malformed SPDX ${entry.license ?? '(missing)'}`); continue; }
  if (libvips.has(name) && entry.version === '1.3.2' && entry.license === 'LGPL-3.0-or-later') inventory.push(`BUILD_ONLY_CONDITIONAL  ${id}  ${entry.license}  ${installed}`);
  else if (sharpWindows.has(name) && entry.version === '0.35.3' && entry.license === 'Apache-2.0 AND LGPL-3.0-or-later') inventory.push(`BUILD_ONLY_CONDITIONAL  ${id}  ${entry.license}  ${installed}`);
  else if (name === '@img/sharp-wasm32' && entry.version === '0.35.3' && entry.license === 'Apache-2.0 AND LGPL-3.0-or-later AND MIT') inventory.push(`BUILD_ONLY_CONDITIONAL  ${id}  ${entry.license}  ${installed}`);
  else if (name === 'caniuse-lite' && entry.version === '1.0.30001809' && entry.license === 'CC-BY-4.0') { inventory.push(`NOTICE_REQUIRED  ${id}  CC-BY-4.0  build-data`); noticePackages.push('caniuse'); }
  else if ((name === '@axe-core/playwright' || name === 'axe-core') && entry.version === '4.12.1' && entry.license === 'MPL-2.0' && entry.dev) { inventory.push(`NOTICE_REQUIRED  ${id}  MPL-2.0  test-only; MPL-2.0 notice required`); noticePackages.push(name); }
  else if (name === 'lightningcss' && entry.version === '1.32.0' && entry.license === 'MPL-2.0' && entry.dev === true) { inventory.push(`BUILD_ONLY_CONDITIONAL  ${id}  MPL-2.0  ${installed}`); noticePackages.push('lightning'); }
  else if (name.startsWith('lightningcss-') && lightningPlatforms.has(name.slice('lightningcss-'.length)) && entry.version === '1.32.0' && entry.license === 'MPL-2.0' && entry.dev === true && entry.optional === true) { inventory.push(`BUILD_ONLY_CONDITIONAL  ${id}  MPL-2.0  ${installed}`); noticePackages.push('lightning'); }
  else if (name === 'vite/node_modules/lightningcss' && entry.version === '1.33.0' && entry.license === 'MPL-2.0' && entry.dev === true) { inventory.push(`TEST_ONLY_NOTICE  ${id}  MPL-2.0  ${installed}`); noticePackages.push('lightning'); }
  else if (name.startsWith('vite/node_modules/lightningcss-') && lightningPlatforms.has(name.slice('vite/node_modules/lightningcss-'.length)) && entry.version === '1.33.0' && entry.license === 'MPL-2.0' && entry.dev === true && entry.optional === true) { inventory.push(`TEST_ONLY_NOTICE  ${id}  MPL-2.0  ${installed}`); noticePackages.push('lightning'); }
  else if (parsed.every((atom) => allowAtoms.has(atom))) inventory.push(`ALLOW_NO_NOTICE  ${id}  ${entry.license}`);
  else failures.push(`${id}: prohibited or unreviewed license ${entry.license}`);
}

const outputFiles = [];
async function walk(dir) { for (const entry of await readdir(dir, { withFileTypes: true })) { const path = join(dir, entry.name); if (entry.isDirectory()) await walk(path); else outputFiles.push(path); } }
try { await walk(out); } catch { failures.push(`OUT DISTRIBUTION: missing ${out}`); }
let licenseHtml = '';
const decodeNoticeText = (text) => text.replaceAll('&#x27;', "'").replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&').replaceAll('\\/', '/');
const stripExactLicenseNotices = (name, text) => {
  if (!name.startsWith('licenses/')) return text;
  let remainder = decodeNoticeText(text);
  for (const notice of [caniuseNotice, axeNotice, sharpNotice, lightningNotice]) remainder = remainder.replaceAll(notice, '');
  return remainder;
};
for (const path of outputFiles) {
  const name = relative(out, path);
  if (/\.(?:node|dylib|so|dll|wasm)$/i.test(name)) failures.push(`OUT DISTRIBUTION: forbidden binary ${name}`);
  const text = await readFile(path, 'utf8').catch(() => '');
  if (name === 'licenses/index.html') licenseHtml = decodeNoticeText(text);
  const scanned = `${name}\n${stripExactLicenseNotices(name, text)}`;
  if (/sharp|libvips|LGPL-3\.0/i.test(scanned)) failures.push(`OUT DISTRIBUTION: sharp/libvips marker ${name}`);
  if (/caniuse-lite|caniuse\.com|feature[\s_-]*data[\s_-]*unpacker/i.test(scanned)) failures.push(`OUT DISTRIBUTION: caniuse database marker ${name}`);
  if (/axe-core/i.test(scanned)) failures.push(`OUT DISTRIBUTION: MPL test package marker ${name}`);
  if (/lightningcss\.[a-z0-9-]+\.node|browserslistToTargets|composeVisitors|bundleAsync|transformStyleAttribute|parcel[_-]css|parcel-bundler\/lightningcss\/(?:src|blob|tree)/i.test(scanned)) failures.push(`OUT DISTRIBUTION: Lightning CSS code/runtime marker ${name}`);
  else if (/Lightning CSS|lightningcss|parcel-bundler\/lightningcss|MPL-2\.0/i.test(scanned)) failures.push(`OUT DISTRIBUTION: unapproved Lightning CSS/MPL notice marker ${name}`);
}
const required = [];
if (noticePackages.includes('caniuse')) required.push('Can I Use', 'https://caniuse.com/', 'Alexis Deveria', 'caniuse-lite', '1.0.30001809', 'Ben Briggs', 'Creative Commons Attribution 4.0 International', 'https://creativecommons.org/licenses/by/4.0/', 'does not include the caniuse-lite database or a modified database', 'AS IS', 'without warranties', 'does not imply endorsement');
if (noticePackages.includes('@axe-core/playwright')) required.push('@axe-core/playwright');
if (noticePackages.includes('axe-core')) required.push('axe-core');
if (noticePackages.some((name) => name.includes('axe-core'))) required.push('4.12.1', 'MPL-2.0', 'https://www.mozilla.org/MPL/2.0/', 'test-only', 'not included in the current static output');
if (noticePackages.includes('lightning')) required.push('Lightning CSS', '1.32.0', '1.33.0', 'MPL-2.0', 'https://github.com/parcel-bundler/lightningcss', 'https://registry.npmjs.org/lightningcss/1.32.0', 'https://registry.npmjs.org/lightningcss/1.33.0', 'https://www.mozilla.org/MPL/2.0/', '1.32.0 build-only via @tailwindcss/node; 1.33.0 test-only via Vitest/Vite', 'not included in the current static output; generated CSS is output of the tool, not Lightning CSS source or executable code');
for (const field of required) if (!licenseHtml.includes(field)) failures.push(`OUT DISTRIBUTION: required attribution missing: ${field}`);

console.log(`LOCK INVENTORY\n${inventory.join('\n')}\n\nOUT DISTRIBUTION`);
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log('PASS  no conditional packages, binaries, or runtime markers detected\nPASS  required exported attribution/notices present');
