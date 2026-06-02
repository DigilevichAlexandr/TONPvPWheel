'use client';

import dynamic from 'next/dynamic';

const TonConnectProvider = dynamic(
  () => import('./TonConnectProvider').then((m) => m.TonConnectProvider),
  { ssr: false },
);

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <TonConnectProvider>{children}</TonConnectProvider>;
}
