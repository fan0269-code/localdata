import type { Metadata } from 'next';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SkipLink } from '../../../components/site/SkipLink';

export const metadata: Metadata = { title: 'Licenses — LocalData', description: 'Current installed LocalData direct dependencies and license status.', alternates: { canonical: '/licenses/' } };

const caniuseNotice = "Browser compatibility data: Can I Use (https://caniuse.com/), created and maintained by Alexis Deveria, and packaged as caniuse-lite 1.0.30001809 (package author metadata: Ben Briggs). The data is available under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). LocalData's current static output does not include the caniuse-lite database or a modified database. The source data is supplied AS IS, without warranties, and this attribution does not imply endorsement.";
const axeNotice = 'Test-only accessibility tooling: @axe-core/playwright 4.12.1 and axe-core 4.12.1 are licensed under MPL-2.0 (https://www.mozilla.org/MPL/2.0/). Both packages are test-only and not included in the current static output.';
const sharpNotice = "Build-only optional tooling: Next.js may install sharp 0.35.3 platform packages and prebuilt libvips 1.3.2 libraries for the build host. These native packages are not included in LocalData's current static output. Any future distribution of a sharp/libvips package or binary requires a new component-level license review before release.";
const lightningNotice = 'Lightning CSS 1.32.0 and 1.33.0 (MPL-2.0). Project: https://github.com/parcel-bundler/lightningcss. Registry records: https://registry.npmjs.org/lightningcss/1.32.0 and https://registry.npmjs.org/lightningcss/1.33.0. License: https://www.mozilla.org/MPL/2.0/. Roles: 1.32.0 build-only via @tailwindcss/node; 1.33.0 test-only via Vitest/Vite. Lightning CSS is not included in the current static output; generated CSS is output of the tool, not Lightning CSS source or executable code.';

export default function LicensesPage() {
  return <><SkipLink /><SiteHeader /><main id="main-content" tabIndex={-1}><h1>Licenses</h1><h2>Installed and locked now</h2><p>Runtime: Next.js 16.3.0, React 19.2.8, React DOM 19.2.8, and Zod 4.4.3 — MIT.</p><p>Build, test, and deployment tooling is exactly locked in package-lock.json. Permissive packages remain subject to their exact upstream license terms.</p><p>{caniuseNotice}</p><p>{axeNotice}</p><p>{sharpNotice}</p><p>{lightningNotice}</p><h2>Approved for later, not installed</h2><p>Future packages recorded in the phased dependency policy remain approval records only. They are not in package.json, the current static output, or browser requests.</p><p>This inventory is an engineering record, not legal approval or release authorization.</p></main><SiteFooter /></>;
}
