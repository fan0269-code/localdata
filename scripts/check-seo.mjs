import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const index = process.argv.indexOf('--out');
const out = index === -1 ? 'out' : process.argv[index + 1];
const routes = [
  ['/', 'index.html', 'https://localdata.example/'],
  ['/privacy/', 'privacy/index.html', 'https://localdata.example/privacy/'],
  ['/licenses/', 'licenses/index.html', 'https://localdata.example/licenses/'],
];
const failures = [];
const attribute = (tag, name) => tag.match(new RegExp(`(?:^|\\s)${name}\\s*=["']([^"']*)["']`, 'i'))?.[1];

for (const [route, file, expectedCanonical] of routes) {
  let html;
  try { html = (await readFile(join(out, file), 'utf8')).replace(/<!--[\s\S]*?-->/g, ''); } catch { failures.push(`${route}: missing exported HTML`); continue; }
  const h1s = html.match(/<h1(?:\s[^>]*)?>/gi) ?? [];
  if (h1s.length !== 1) failures.push(`${route}: expected one H1, found ${h1s.length}`);
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${route}: missing title`);
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) failures.push(`${route}: missing description`);

  const canonicals = (html.match(/<link\b[^>]*>/gi) ?? [])
    .filter((tag) => attribute(tag, 'rel')?.split(/\s+/).includes('canonical'))
    .map((tag) => attribute(tag, 'href'));
  if (canonicals.length !== 1) failures.push(`${route}: expected one canonical, found ${canonicals.length}`);
  else if (canonicals[0] !== expectedCanonical) failures.push(`${route}: canonical ${canonicals[0]} does not match ${expectedCanonical}`);

  const robots = (html.match(/<meta\b[^>]*>/gi) ?? [])
    .filter((tag) => attribute(tag, 'name')?.toLowerCase() === 'robots')
    .map((tag) => attribute(tag, 'content'));
  if (robots.length !== 1) failures.push(`${route}: expected one robots directive, found ${robots.length}`);
  else {
    const tokens = new Set(robots[0]?.toLowerCase().split(/[\s,]+/).filter(Boolean));
    if (tokens.size !== 2 || !tokens.has('noindex') || !tokens.has('nofollow')) failures.push(`${route}: robots must be exactly noindex,nofollow`);
  }
}

if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(`SEO verified (${routes.length} static routes).`);
