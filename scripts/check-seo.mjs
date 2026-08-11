import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const index = process.argv.indexOf('--out');
const out = index === -1 ? 'out' : process.argv[index + 1];
const routes = [['/', 'index.html'], ['/privacy/', 'privacy/index.html'], ['/licenses/', 'licenses/index.html']];
const failures = [];
for (const [route, file] of routes) {
  let html;
  try { html = await readFile(join(out, file), 'utf8'); } catch { failures.push(`${route}: missing exported HTML`); continue; }
  const h1s = html.match(/<h1(?:\s[^>]*)?>/gi) ?? [];
  if (h1s.length !== 1) failures.push(`${route}: expected one H1, found ${h1s.length}`);
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${route}: missing title`);
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) failures.push(`${route}: missing description`);
  if (!/<link\s+rel="canonical"\s+href="https:\/\/localdata\.example\/[^"]*"/i.test(html)) failures.push(`${route}: missing absolute canonical`);
  if (!/<meta\s+name="robots"\s+content="[^"]*(?:index|noindex)[^"]*"/i.test(html)) failures.push(`${route}: missing robots directive`);
}
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; } else console.log(`SEO verified (${routes.length} static routes).`);
