import { describe, expect, it } from 'vitest';

import robots from '../../app/robots';
import { buildSitemap } from '../../app/sitemap';
import { CANDIDATE_ORIGIN, buildToolMetadata } from '../../seo/tool-metadata';
import { buildToolStructuredData, serializeStructuredData } from '../../seo/structured-data';
import { toolDefinitions } from '../../tools/registry';

describe('tool page SEO builders', () => {
  it('builds candidate canonical and noindex,nofollow metadata for every planned route', () => {
    for (const tool of toolDefinitions) {
      expect(buildToolMetadata(tool)).toMatchObject({
        title: tool.metaTitle,
        description: tool.metaDescription,
        alternates: { canonical: `${CANDIDATE_ORIGIN}${tool.route}` },
        robots: { index: false, follow: false },
        openGraph: { title: tool.metaTitle, description: tool.metaDescription, url: `${CANDIDATE_ORIGIN}${tool.route}`, type: 'website' },
        twitter: { title: tool.metaTitle, description: tool.metaDescription, card: 'summary' },
      });
    }
  });

  it('omits structured data unless a tool is both ready and indexable', () => {
    const planned = toolDefinitions[0];
    expect(buildToolStructuredData(planned)).toEqual([]);
    expect(buildToolStructuredData({ ...planned, status: 'ready', indexable: true })[0]).toMatchObject({ '@type': 'BreadcrumbList' });
  });

  it('serializes approved structured data without a closing-script sequence', () => {
    const serialized = serializeStructuredData({ value: '</script>\u2028next' });
    expect(serialized).not.toContain('</script>');
    expect(JSON.parse(serialized)).toEqual({ value: '</script>\u2028next' });
  });

  it('globally disallows crawling on the candidate origin', () => {
    expect(robots()).toEqual({ rules: [{ userAgent: '*', disallow: '/' }] });
  });

  it('derives sitemap membership only from ready and indexable registry tools', () => {
    expect(buildSitemap(toolDefinitions)).toEqual([]);
    expect(buildSitemap([{ ...toolDefinitions[0], status: 'ready', indexable: true }])).toEqual([
      { url: `${CANDIDATE_ORIGIN}/csv-viewer/` },
    ]);
  });
});
