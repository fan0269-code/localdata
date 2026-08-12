import Link from 'next/link';

export function SiteHeader() {
  return <header className="site-header"><nav aria-label="Primary" className="site-nav"><Link className="site-brand" href="/"><span aria-hidden="true" className="site-brand__mark">L</span>LocalData</Link><div className="site-nav__links"><Link href="/#popular-workflows">Workflows</Link><Link href="/#tool-directory">Directory</Link><Link href="/privacy/">Privacy</Link><Link href="/licenses/">Licenses</Link></div></nav></header>;
}
