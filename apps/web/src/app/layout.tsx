import type { Metadata } from 'next';
import Script from 'next/script';
import { AppProviders } from '@/components/providers/AppProviders';
import { BottomNav } from '@/components/layout/BottomNav';
import './globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'TON PvP Wheel',
  description: 'Telegram Mini App — PvP колесо на TON',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        <AppProviders>
          <main>{children}</main>
          <BottomNav />
        </AppProviders>
      </body>
    </html>
  );
}
