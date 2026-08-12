import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const rootFlag = args.indexOf('--root');
const root = resolve(rootFlag >= 0 && args[rootFlag + 1] ? args[rootFlag + 1] : process.cwd());

const expectedHeaders = `/*
  X-Robots-Tag: noindex, nofollow, noarchive
  Content-Security-Policy: default-src 'none'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; worker-src 'none'; connect-src 'self'; media-src 'none'; manifest-src 'self'; upgrade-insecure-requests
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Permissions-Policy: accelerometer=(), autoplay=(), browsing-topics=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()
`;

const failures = [];
const read = async (path) => {
  try {
    return await readFile(resolve(root, path), 'utf8');
  } catch (error) {
    failures.push(`${path}: ${error.code === 'ENOENT' ? 'missing' : error.message}`);
    return undefined;
  }
};

const configText = await read('wrangler.jsonc');
let config;
if (configText !== undefined) {
  try {
    config = JSON.parse(configText);
  } catch (error) {
    failures.push(`wrangler.jsonc: invalid JSON: ${error.message}`);
  }
}

if (config) {
  const topLevelKeys = Object.keys(config).sort();
  const assetKeys = config.assets && typeof config.assets === 'object' ? Object.keys(config.assets).sort() : [];
  if (JSON.stringify(topLevelKeys) !== JSON.stringify(['assets', 'compatibility_date', 'name'])) {
    failures.push('wrangler.jsonc: only name, compatibility_date, and assets are allowed');
  }
  if (config.name !== 'localdata-preview') failures.push('wrangler.jsonc: name must be localdata-preview');
  if (config.compatibility_date !== '2026-08-12') failures.push('wrangler.jsonc: compatibility_date must be 2026-08-12');
  if (JSON.stringify(assetKeys) !== JSON.stringify(['directory', 'not_found_handling'])) {
    failures.push('wrangler.jsonc: assets may contain only directory and not_found_handling');
  }
  if (config.assets?.directory !== './out') failures.push('wrangler.jsonc: assets.directory must be ./out');
  if (config.assets?.not_found_handling !== '404-page') failures.push('wrangler.jsonc: native 404-page handling is required');
}

const sourceHeaders = await read('public/_headers');
const outputHeaders = await read('out/_headers');
await read('out/404.html');

if (sourceHeaders !== undefined && sourceHeaders !== expectedHeaders) {
  failures.push('public/_headers: candidate header policy does not match the approved static-only policy');
}
if (sourceHeaders !== undefined && outputHeaders !== undefined && outputHeaders !== sourceHeaders) {
  failures.push('out/_headers: build output does not exactly match public/_headers');
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log('Candidate static hosting verified: static 404 output, copied headers, same-origin-only CSP connections, and no configured Worker script, bindings, or application runtime logic.');
