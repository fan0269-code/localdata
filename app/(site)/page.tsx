import Link from 'next/link';

import { HomeHero } from '../../components/site/HomeHero';
import { HowLocalWorks } from '../../components/site/HowLocalWorks';
import { PopularWorkflows } from '../../components/site/PopularWorkflows';
import { SiteFooter } from '../../components/site/SiteFooter';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SkipLink } from '../../components/site/SkipLink';
import { ToolDirectoryPreview, type DirectoryGroup } from '../../components/site/ToolDirectoryPreview';
import { listToolDefinitions } from '../../tools/registry';
import type { ToolCategory } from '../../tools/types';

const directoryCategories: ReadonlyArray<{ category: ToolCategory; label: string }> = [
  { category: 'view', label: 'Inspect' },
  { category: 'query', label: 'Query' },
  { category: 'convert', label: 'Convert' },
];

const directoryGroups: DirectoryGroup[] = directoryCategories.map(({ category, label }) => ({
  label,
  tools: listToolDefinitions()
    .filter((tool) => tool.category === category)
    .map((tool) => ({ label: tool.name, route: tool.route, status: tool.status })),
}));

export default function HomePage() {
  return <><SkipLink /><SiteHeader /><main id="main-content" tabIndex={-1}>
    <HomeHero />
    <PopularWorkflows />
    <HowLocalWorks />
    <ToolDirectoryPreview groups={directoryGroups} />
    <section aria-labelledby="privacy-trust" className="page-section trust-section" data-section="trust-links">
      <div><p className="eyebrow">Trust is inspectable</p><h2 id="privacy-trust">Privacy you can verify</h2><p>Read the current limits, installed dependency inventory, and the checks that must pass before a local engine can ship.</p></div>
      <div className="trust-links"><Link href="/privacy/">Privacy and verification limits <span aria-hidden="true">→</span></Link><Link href="/licenses/">Dependency licenses <span aria-hidden="true">→</span></Link></div>
    </section>
  </main><SiteFooter /></>;
}
