import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Balances {
  ton: number;
  stars: number;
  gifts: number;
}

interface AuthState {
  token: string | null;
  user: Record<string, unknown> | null;
  testMode: boolean;
  balances: Balances | null;
  setAuth: (
    token: string,
    user: Record<string, unknown>,
    opts?: { testMode?: boolean; balances?: Balances },
  ) => void;
  setBalances: (balances: Balances) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      testMode: false,
      balances: null,
      setAuth: (token, user, opts) =>
        set({
          token,
          user,
          testMode: opts?.testMode ?? false,
          balances: opts?.balances ?? null,
        }),
      setBalances: (balances) => set({ balances }),
      logout: () => set({ token: null, user: null, testMode: false, balances: null }),
    }),
    { name: 'tonpvp-auth' },
  ),
);
