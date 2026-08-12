import Link from 'next/link';

export function PrivacyBadge({ href = '/privacy/' }: { href?: string }) {
  return <Link className="privacy-badge" href={href}>
    <span aria-hidden="true">●</span>
    Bounded local detection · No upload in this flow
  </Link>;
}
