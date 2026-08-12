import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://localdata-preview.fan13519996230.workers.dev'),
  title: 'LocalData — Browser-local data tools',
  description: 'LocalData is building transparent browser-local data tools. This static foundation contains no data engine yet.',
  alternates: { canonical: '/' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
