import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const index = process.argv.indexOf('--out');
const out = index === -1 ? 'out' : process.argv[index + 1];
const candidateOrigin = 'https://localdata-preview.fan13519996230.workers.dev';
const routes = [
  ['/', 'index.html', `${candidateOrigin}/`],
  ['/privacy/', 'privacy/index.html', `${candidateOrigin}/privacy/`],
  ['/licenses/', 'licenses/index.html', `${candidateOrigin}/licenses/`],
];
const failures = [];

const stripComments = (source) => {
  let result = '';
  let cursor = 0;
  while (cursor < source.length) {
    const start = source.indexOf('<!--', cursor);
    if (start === -1) return result + source.slice(cursor);
    result += source.slice(cursor, start);
    const end = source.indexOf('-->', start + 4);
    if (end === -1) return result;
    cursor = end + 3;
  }
  return result;
};

const tags = (source) => {
  const parsed = [];
  let cursor = 0;
  while (cursor < source.length) {
    const open = source.indexOf('<', cursor);
    if (open === -1) break;
    cursor = open + 1;
    const name = /^[A-Za-z][A-Za-z0-9:-]*/.exec(source.slice(cursor));
    if (!name) continue;
    cursor += name[0].length;
    const attributes = {};
    let closed = false;
    while (cursor < source.length) {
      while (/\s/.test(source[cursor] ?? '')) cursor += 1;
      if (source[cursor] === '>') { cursor += 1; closed = true; break; }
      if (source[cursor] === '/' && source[cursor + 1] === '>') { cursor += 2; closed = true; break; }
      const start = cursor;
      while (cursor < source.length && !/[\s=/>]/.test(source[cursor])) cursor += 1;
      if (start === cursor) { cursor += 1; continue; }
      const attribute = source.slice(start, cursor).toLowerCase();
      while (/\s/.test(source[cursor] ?? '')) cursor += 1;
      let value = '';
      if (source[cursor] === '=') {
        cursor += 1;
        while (/\s/.test(source[cursor] ?? '')) cursor += 1;
        const quote = source[cursor];
        if (quote === '"' || quote === "'") {
          cursor += 1;
          const valueStart = cursor;
          while (cursor < source.length && source[cursor] !== quote) cursor += 1;
          value = source.slice(valueStart, cursor);
          if (source[cursor] === quote) cursor += 1;
        } else {
          const valueStart = cursor;
          while (cursor < source.length && !/[\s>]/.test(source[cursor])) cursor += 1;
          value = source.slice(valueStart, cursor);
        }
      }
      if (!Object.hasOwn(attributes, attribute)) attributes[attribute] = value;
    }
    if (closed) parsed.push({ name: name[0].toLowerCase(), attributes });
  }
  return parsed;
};

for (const [route, file, expectedCanonical] of routes) {
  let html;
  try { html = stripComments(await readFile(join(out, file), 'utf8')); } catch { failures.push(`${route}: missing exported HTML`); continue; }
  const parsed = tags(html);
  const h1s = html.match(/<h1(?:\s[^>]*)?>/gi) ?? [];
  if (h1s.length !== 1) failures.push(`${route}: expected one H1, found ${h1s.length}`);
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${route}: missing title`);
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) failures.push(`${route}: missing description`);

  const canonicals = parsed
    .filter((tag) => tag.name === 'link' && tag.attributes.rel?.split(/\s+/).includes('canonical'))
    .map((tag) => tag.attributes.href);
  if (canonicals.length !== 1) failures.push(`${route}: expected one canonical, found ${canonicals.length}`);
  else if (canonicals[0] !== expectedCanonical) failures.push(`${route}: canonical ${canonicals[0]} does not match ${expectedCanonical}`);

  const robots = parsed
    .filter((tag) => tag.name === 'meta' && tag.attributes.name?.toLowerCase() === 'robots')
    .map((tag) => tag.attributes.content);
  if (robots.length !== 1) failures.push(`${route}: expected one robots directive, found ${robots.length}`);
  else {
    const tokens = new Set(robots[0]?.toLowerCase().split(/[\s,]+/).filter(Boolean));
    if (tokens.size !== 2 || !tokens.has('noindex') || !tokens.has('nofollow')) failures.push(`${route}: robots must be exactly noindex,nofollow`);
  }
}

if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(`SEO verified (${routes.length} static routes).`);
