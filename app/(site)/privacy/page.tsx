import type { Metadata } from 'next';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SkipLink } from '../../../components/site/SkipLink';

export const metadata: Metadata = { title: 'Privacy — LocalData', description: 'Current LocalData static-foundation privacy behavior and verification limits.', alternates: { canonical: '/privacy/' } };
export default function PrivacyPage() {
  return <><SkipLink /><SiteHeader /><main id="main-content" tabIndex={-1}><h1>Privacy</h1><p>The browser-native file chooser is a presentation and interaction entry point only. Selecting a file does not read, process, save, or transmit its contents. This static foundation still has no data engine, account, analytics, advertising, telemetry, error reporting, or persistence.</p><p>The browser requests the HTML, CSS, and JavaScript needed to render these pages from the site host. Hosting access logs may contain ordinary request metadata.</p><p>Browser-local file processing is a future, verification-gated capability. No claim about uploaded files applies until a real no-egress browser audit passes.</p></main><SiteFooter /></>;
}
