import type { Metadata } from 'next';

import { SiteFooter } from '../../components/site/SiteFooter';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SkipLink } from '../../components/site/SkipLink';
import { WorkspaceShell } from '../../components/workspace/WorkspaceShell';
import { CANDIDATE_ORIGIN } from '../../seo/tool-metadata';

export const metadata: Metadata = {
  title: 'Data workspace — LocalData',
  description: 'A session-only LocalData workspace for bounded local file-format detection.',
  alternates: { canonical: `${CANDIDATE_ORIGIN}/workspace/` },
  robots: { index: false, follow: false },
};

export default function WorkspacePage() {
  return <><SkipLink /><SiteHeader /><main id="main-content" tabIndex={-1}><WorkspaceShell /></main><SiteFooter /></>;
}
