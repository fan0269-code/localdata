import Link from 'next/link';

export function SiteFooter() {
  return <footer className="site-footer"><div><Link className="site-brand" href="/"><span aria-hidden="true" className="site-brand__mark">L</span>LocalData</Link><p>Quiet, transparent interfaces for browser-local data work.</p></div><nav aria-label="Footer"><Link href="/privacy/">Privacy</Link><Link href="/licenses/">Licenses</Link><Link href="/#tool-directory">Directory</Link></nav><p className="site-footer__boundary">Phase 2 interface · No data engine</p></footer>;
}
