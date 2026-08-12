import type { MetadataRoute } from 'next';

import { CANDIDATE_ORIGIN } from '../seo/tool-metadata';
import { listToolDefinitions } from '../tools/registry';
import type { ToolDefinition } from '../tools/types';

export const dynamic = 'force-static';

export function buildSitemap(definitions: readonly ToolDefinition[]): MetadataRoute.Sitemap {
  return definitions
    .filter((tool) => tool.status === 'ready' && tool.indexable)
    .map((tool) => ({ url: `${CANDIDATE_ORIGIN}${tool.route}` }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(listToolDefinitions());
}
