import { CANDIDATE_ORIGIN } from './tool-metadata';
import type { ToolDefinition } from '../tools/types';

export function buildToolStructuredData(tool: ToolDefinition): readonly Record<string, unknown>[] {
  if (tool.status !== 'ready' || !tool.indexable) return [];

  return [{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANDIDATE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: tool.name, item: `${CANDIDATE_ORIGIN}${tool.route}` },
    ],
  }];
}

export function serializeStructuredData(value: unknown) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}
