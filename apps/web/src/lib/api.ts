const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function headers(token?: string): HeadersInit {
  const h: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function request<T>(path: string, opts: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(`${API}/api/v1${path}`, { ...opts, headers: { ...headers(token), ...opts.headers } });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || res.statusText);
  }
  return res.json();
}

export interface AuthResponse {
  accessToken: string;
  user: Record<string, unknown>;
  testMode?: boolean;
  balances?: { ton: number; stars: number; gifts: number };
}

export const api = {
  health: () => request<{ status: string }>('/health'),
  config: () =>
    request<{ testMode: boolean; testBalances?: { ton: number; stars: number; gifts: number } }>(
      '/config',
    ),
  authTelegram: (initData: string, refCode?: string) =>
    request<AuthResponse>('/auth/telegram', {
      method: 'POST',
      body: JSON.stringify({ initData, refCode }),
    }),
  authTest: (guestId: string) =>
    request<AuthResponse>('/auth/test', {
      method: 'POST',
      body: JSON.stringify({ guestId }),
    }),
  testRefill: (token: string) =>
    request<{ ok: boolean; balances: { ton: number; stars: number; gifts: number } }>(
      '/balance/test-refill',
      { method: 'POST' },
      token,
    ),
  wheelCurrent: () => request<RoundDto>('/wheel/current'),
  wheelHistory: () => request<RoundDto[]>('/wheel/history'),
  wheelBet: (amount: number, currency: string, token: string) =>
    request('/wheel/bet', { method: 'POST', body: JSON.stringify({ amount, currency }) }, token),
  profile: (token: string) => request<Record<string, unknown>>('/users/me', {}, token),
  balance: (token: string) =>
    request<{ ton: number; stars: number; gifts: number }>('/balance', {}, token),
  balanceHistory: (token: string) => request('/balance/history', {}, token),
  verifyFair: (body: Record<string, unknown>) =>
    request('/provably-fair/verify', { method: 'POST', body: JSON.stringify(body) }),
  shopItems: () => request<ShopItemDto[]>('/shop/items'),
  referralLink: (token: string) => request<{ url: string; code: string }>('/referrals/link', {}, token),
  depositInfo: (token: string) => request('/payments/ton/deposit-info', {}, token),
};

export interface ShopItemDto {
  id: string;
  name: string;
  category: string;
  priceTon?: string;
  priceStars?: string;
  assetUrl: string;
}

export interface WheelSector {
  userId: string;
  username: string;
  avatarUrl?: string;
  amount: number;
  currency: string;
  chancePercent: number;
}

export interface RoundDto {
  id: string;
  status: string;
  bank: number;
  currency: string;
  endsAt: string;
  sectors: WheelSector[];
  onlinePlayers: number;
  provablyFair: {
    serverSeedHash: string;
    serverSeed?: string;
    clientSeed?: string;
    nonce?: number;
    roll?: number;
  };
  winnerId?: string;
}
