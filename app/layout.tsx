import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, Poppins } from 'next/font/google';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { getSiteUrl } from '@/lib/site';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const siteDescription =
  'Just Watch is a cinematic streaming demo: browse trending movies, explore by genre and sign in to watch official Hollywood trailers in a full-screen player.';

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: 'Just Watch — Stream movies & official trailers',
    template: '%s · Just Watch',
  },
  description: siteDescription,
  applicationName: 'Just Watch',
  keywords: ['streaming', 'movies', 'official trailers', 'Just Watch', 'OTT demo', 'Next.js'],
  authors: [{ name: 'Just Watch' }],
  creator: 'Just Watch',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Just Watch',
    title: 'Just Watch — Stream movies & official trailers',
    description: siteDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Just Watch — Stream movies & official trailers',
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-video-preview': -1,
      'max-snippet': -1,
    },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#07080b',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${poppins.variable}`}>
      <body>
        <a href="#main" className="skipLink">
          Skip to main content
        </a>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
