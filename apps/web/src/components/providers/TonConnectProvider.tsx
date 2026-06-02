'use client';

import { TonConnectUIProvider } from '@tonconnect/ui-react';

export function TonConnectProvider({ children }: { children: React.ReactNode }) {
  const manifest =
    process.env.NEXT_PUBLIC_TON_MANIFEST_URL ||
    'http://localhost:3000/tonconnect-manifest.json';

  return (
    <TonConnectUIProvider manifestUrl={manifest}>
      {children}
    </TonConnectUIProvider>
  );
}
