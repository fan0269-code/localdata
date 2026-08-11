import { SiteFooter } from '../../components/site/SiteFooter';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SkipLink } from '../../components/site/SkipLink';

export default function HomePage() {
  return <><SkipLink /><SiteHeader /><main id="main-content" tabIndex={-1}><h1>LocalData</h1><p>A static, privacy-conscious foundation. No data engine or file processing is available yet.</p></main><SiteFooter /></>;
}
