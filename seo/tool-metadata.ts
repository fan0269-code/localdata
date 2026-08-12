import type { Metadata } from 'next';

import type { ToolDefinition } from '../tools/types';

export const CANDIDATE_ORIGIN = 'https://localdata-preview.fan13519996230.workers.dev';

export function buildToolMetadata(tool: ToolDefinition): Metadata {
  const canonical = `${CANDIDATE_ORIGIN}${tool.route}`;
  return {
    title: tool.metaTitle,
    description: tool.metaDescription,
    alternates: { canonical },
    robots: { index: false, follow: false },
    openGraph: {
      title: tool.metaTitle,
      description: tool.metaDescription,
      url: canonical,
      type: 'website',
    },
    twitter: {
      title: tool.metaTitle,
      description: tool.metaDescription,
      card: 'summary',
    },
  };
}
