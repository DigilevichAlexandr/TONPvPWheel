import { api } from './api';

export function isTestModeClient(): boolean {
  return process.env.NEXT_PUBLIC_TEST_MODE === 'true';
}

/** Проверяет тестовый режим на клиенте и на API */
export async function isTestModeEnabled(): Promise<boolean> {
  if (isTestModeClient()) return true;
  try {
    const cfg = await api.config();
    return cfg.testMode;
  } catch {
    return false;
  }
}

export function getTestGuestId(): string {
  if (typeof window === 'undefined') return 'ssr';
  let id = localStorage.getItem('tonpvp-test-guest-id');
  if (!id) {
    id = Math.random().toString(36).slice(2, 10);
    localStorage.setItem('tonpvp-test-guest-id', id);
  }
  return id;
}
