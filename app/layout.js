import { DM_Sans } from 'next/font/google';
import Image from 'next/image';
import './globals.css';

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata = {
  title: 'Petal Theory — Dashboard',
  description: 'Admin dashboard for managing Petal Theory products.',
};

export default function DashboardLayout({ children }) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="min-h-screen bg-cream antialiased">
        {/* Top Nav */}
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gold/10">
          <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-gold/30 shadow-sm relative shrink-0">
                <Image
                  src="/images/logo.jpg"
                  alt="Petal Theory Logo"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h1 className="font-semibold text-charcoal text-base">
                  Petal Theory
                </h1>
                <p className="text-xs text-charcoal-light">
                  Admin Dashboard
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="http://localhost:3000"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-gold-dark hover:text-gold transition-colors flex items-center gap-1"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                View Site
              </a>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
