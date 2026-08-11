import Link from 'next/link';

export function SiteHeader() {
  return <header><nav aria-label="Primary"><Link href="/">LocalData</Link><Link href="/privacy/">Privacy</Link><Link href="/licenses/">Licenses</Link></nav></header>;
}
