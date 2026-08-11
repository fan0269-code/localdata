import Link from 'next/link';

export function SiteFooter() {
  return <footer><p>LocalData static foundation.</p><Link href="/privacy/">Privacy</Link>{' · '}<Link href="/licenses/">Licenses</Link></footer>;
}
