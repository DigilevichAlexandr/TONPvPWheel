'use client';

import { useEffect, useState } from 'react';

export interface TgWebApp {
  initData: string;
  initDataUnsafe: { start_param?: string; user?: { id: number } };
  expand: () => void;
  ready: () => void;
  themeParams: Record<string, string>;
  MainButton: { text: string; show: () => void; hide: () => void; onClick: (cb: () => void) => void };
}

declare global {
  interface Window {
    Telegram?: { WebApp: TgWebApp };
  }
}

export function useTelegram() {
  const [webApp, setWebApp] = useState<TgWebApp | null>(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      setWebApp(tg);
    }
  }, []);

  return webApp;
}
