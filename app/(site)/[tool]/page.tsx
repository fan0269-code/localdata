import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { SiteFooter } from '../../../components/site/SiteFooter';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SkipLink } from '../../../components/site/SkipLink';
import { ToolPage } from '../../../components/tool-page/ToolPage';
import { buildToolMetadata } from '../../../seo/tool-metadata';
import { getToolDefinition, listToolDefinitions } from '../../../tools/registry';

type ToolRouteProps = { params: Promise<{ tool: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return listToolDefinitions().map((tool) => ({ tool: tool.slug }));
}

export async function generateMetadata({ params }: ToolRouteProps): Promise<Metadata> {
  const tool = getToolDefinition((await params).tool);
  if (!tool) return {};
  return buildToolMetadata(tool);
}

export default async function ToolRoute({ params }: ToolRouteProps) {
  const tool = getToolDefinition((await params).tool);
  if (!tool) notFound();

  return <><SkipLink /><SiteHeader /><main id="main-content" tabIndex={-1}><ToolPage tool={tool} /></main><SiteFooter /></>;
}
