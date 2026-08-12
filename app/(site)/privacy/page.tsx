import type { Metadata } from 'next';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SkipLink } from '../../../components/site/SkipLink';

export const metadata: Metadata = { title: 'Privacy — LocalData', description: 'Current LocalData static-foundation privacy behavior and verification limits.', alternates: { canonical: '/privacy/' } };
export default function PrivacyPage() {
  return <><SkipLink /><SiteHeader /><main id="main-content" tabIndex={-1}><h1>Privacy</h1><p>After you explicitly choose a file, this candidate reads only a bounded prefix of at most 64 KiB in your browser to combine format evidence. This scoped file-selection flow does not upload or persist the selected file.</p><p>There is still no data engine, dataset parsing, query, conversion, result, export, account, analytics, advertising, telemetry, or error reporting. Reset, replace, and cancel release the in-memory file reference owned by this flow.</p><p>The browser requests the HTML, CSS, and JavaScript needed to render and navigate these pages from the site host. Hosting access logs may contain ordinary request metadata.</p><p>This local file-selection audit is not evidence for a future data engine. Any broader browser-local processing or no-egress claim remains separately verification-gated.</p></main><SiteFooter /></>;
}
