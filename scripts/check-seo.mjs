import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const index = process.argv.indexOf('--out');
const out = index === -1 ? 'out' : process.argv[index + 1];
const allowMissingTools = process.argv.includes('--allow-missing-tools');
const candidateOrigin = 'https://localdata-preview.fan13519996230.workers.dev';
const routes = [
  ['/', 'index.html', `${candidateOrigin}/`],
  ['/privacy/', 'privacy/index.html', `${candidateOrigin}/privacy/`],
  ['/licenses/', 'licenses/index.html', `${candidateOrigin}/licenses/`],
  ['/workspace/', 'workspace/index.html', `${candidateOrigin}/workspace/`],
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

let homeHtml = '';
for (const [route, file, expectedCanonical] of routes) {
  let html;
  try { html = stripComments(await readFile(join(out, file), 'utf8')); } catch { failures.push(`${route}: missing exported HTML`); continue; }
  if (route === '/') homeHtml = html;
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

const discoveredToolHrefs = tags(homeHtml)
  .filter((tag) => tag.name === 'a' && Object.hasOwn(tag.attributes, 'data-tool-route'))
  .map((tag) => tag.attributes.href);
const phase3Enabled = discoveredToolHrefs.length > 0;
if (!phase3Enabled && !allowMissingTools) failures.push('Phase 3: complete static tool route set is missing');
if (phase3Enabled && discoveredToolHrefs.length !== 7) failures.push(`Phase 3: expected seven Registry-derived Home routes, found ${discoveredToolHrefs.length}`);
if (new Set(discoveredToolHrefs).size !== discoveredToolHrefs.length) failures.push('Phase 3: Home contains a duplicate Registry-derived tool route');

const toolRoutes = [];
for (const route of discoveredToolHrefs) {
  const match = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)\/$/.exec(route ?? '');
  if (!match) failures.push(`Phase 3: invalid Registry-derived tool route ${String(route)}`);
  else toolRoutes.push({ route, slug: match[1] });
}

if (phase3Enabled) {
  const observedH1s = new Set();

  for (const tool of toolRoutes) {
    const { route } = tool;
    let html;
    try {
      html = stripComments(await readFile(join(out, tool.slug, 'index.html'), 'utf8'));
    } catch {
      failures.push(`${route}: missing exported HTML`);
      continue;
    }

    const parsed = tags(html);
    if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${route}: missing title`);
    if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) failures.push(`${route}: missing description`);
    const h1Matches = [...html.matchAll(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/gi)];
    if (h1Matches.length !== 1) failures.push(`${route}: expected one H1, found ${h1Matches.length}`);
    else {
      const h1 = h1Matches[0][1].replace(/<[^>]+>/g, '').trim();
      if (!h1) failures.push(`${route}: H1 is empty`);
      if (observedH1s.has(h1)) failures.push(`${route}: duplicate H1 ${h1}`);
      observedH1s.add(h1);
    }

    const expectedCanonical = `${candidateOrigin}${route}`;
    const canonicals = parsed
      .filter((tag) => tag.name === 'link' && tag.attributes.rel?.split(/\s+/).includes('canonical'))
      .map((tag) => tag.attributes.href);
    if (canonicals.length !== 1 || canonicals[0] !== expectedCanonical) failures.push(`${route}: canonical must be ${expectedCanonical}`);

    const robots = parsed
      .filter((tag) => tag.name === 'meta' && tag.attributes.name?.toLowerCase() === 'robots')
      .map((tag) => tag.attributes.content);
    const robotTokens = new Set(robots[0]?.toLowerCase().split(/[\s,]+/).filter(Boolean));
    if (robots.length !== 1 || robotTokens.size !== 2 || !robotTokens.has('noindex') || !robotTokens.has('nofollow')) {
      failures.push(`${route}: robots must be exactly noindex,nofollow`);
    }

    if (!html.includes('Not available in this candidate') || !html.includes('>Planned<')) failures.push(`${route}: missing planned/unavailable status`);
    if (!html.includes('>Current limitations<')) failures.push(`${route}: missing current limitations`);
    const unsupportedClaims = [
      /\bsupports?\s+(?:files?\s+(?:up to\s+)?)?\d+(?:\.\d+)?\s*(?:mb|gb|tb)\b/i,
      /\bsupports?\s+(?:large|big|huge)\s+files?\b/i,
      /\b(?:instant|instantly|any size|100% private|zero network)\b/i,
      /\bfiles?\s+(?:are\s+)?processed locally(?:\s+without uploads?)?\b/i,
      /\byour files? never leave (?:your |this )?(?:browser|device)\b/i,
      /\b(?:data|files?) (?:never leaves?|stays?) (?:on )?(?:your |this )?(?:browser|device)\b/i,
      /\byour data remains on (?:your|this) device\b/i,
      /\brun\s+sql\b/i,
      /\bexecute\s+sql\s+quer(?:y|ies)\s+in\s+(?:your|the)\s+browser\b/i,
    ];
    if (unsupportedClaims.some((pattern) => pattern.test(html))) failures.push(`${route}: contains an unsupported availability, capacity, or privacy claim`);
    if (!parsed.some((tag) => tag.name === 'a' && tag.attributes.href === '/privacy/')) failures.push(`${route}: missing Privacy link`);
    if (!parsed.some((tag) => tag.name === 'a' && tag.attributes.href === '/licenses/')) failures.push(`${route}: missing Licenses link`);
    if (parsed.some((tag) => tag.name === 'script' && tag.attributes.type?.toLowerCase() === 'application/ld+json')) {
      failures.push(`${route}: planned page must not emit JSON-LD`);
    }

    const relatedSection = /<section\b[^>]*data-section=["']related-tools["'][^>]*>([\s\S]*?)<\/section>/i.exec(html)?.[1];
    if (!relatedSection) failures.push(`${route}: missing Related Tools section`);
    else {
      const hrefs = tags(relatedSection)
        .filter((tag) => tag.name === 'a')
        .map((tag) => tag.attributes.href);
      if (hrefs.length < 2) failures.push(`${route}: expected at least two related tools`);
      if (new Set(hrefs).size !== hrefs.length) failures.push(`${route}: duplicate related route`);
      for (const href of hrefs) {
        if (href === route) failures.push(`${route}: related tools must not link to itself`);
        const target = toolRoutes.find((entry) => entry.route === href);
        if (!target) failures.push(`${route}: dead related route ${href}`);
        else {
          try { await readFile(join(out, target.slug, 'index.html'), 'utf8'); }
          catch { failures.push(`${route}: missing related route output ${href}`); }
        }
      }
    }
  }

  let robotsText = '';
  try { robotsText = await readFile(join(out, 'robots.txt'), 'utf8'); }
  catch { failures.push('/robots.txt: missing exported file'); }
  if (!/^user-agent:\s*\*$/im.test(robotsText) || !/^disallow:\s*\/$/im.test(robotsText)) {
    failures.push('/robots.txt: candidate must globally disallow crawling');
  }

  let sitemap = '';
  try { sitemap = await readFile(join(out, 'sitemap.xml'), 'utf8'); }
  catch { failures.push('/sitemap.xml: missing exported file'); }
  for (const tool of toolRoutes) {
    if (sitemap.includes(`${candidateOrigin}${tool.route}`)) failures.push(`/sitemap.xml: planned route must be omitted: ${tool.route}`);
  }
  if (sitemap.includes(`${candidateOrigin}/workspace/`)) failures.push('/sitemap.xml: workspace route must be omitted');
}

if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(`SEO verified (${routes.length + (phase3Enabled ? toolRoutes.length : 0)} static routes).`);
