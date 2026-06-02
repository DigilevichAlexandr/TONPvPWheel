'use client';

import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api, type RoundDto } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useTelegram } from '@/hooks/useTelegram';
import { PvPWheel } from '@/components/wheel/PvPWheel';
import { RoundTimer } from '@/components/wheel/RoundTimer';
import { BetPanel } from '@/components/wheel/BetPanel';
import { GameHistory } from '@/components/wheel/GameHistory';
import { ProvablyFairModal } from '@/components/wheel/ProvablyFairModal';
import { TestModeBar } from '@/components/TestModeBar';
import { getTestGuestId, isTestModeEnabled } from '@/lib/test-mode';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function HomePage() {
  const tg = useTelegram();
  const { token, setAuth, testMode, balances, setBalances } = useAuthStore();
  const [round, setRound] = useState<RoundDto | null>(null);
  const [history, setHistory] = useState<RoundDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [betLoading, setBetLoading] = useState(false);
  const [showFair, setShowFair] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [betError, setBetError] = useState<string | null>(null);

  const loginTest = useCallback(async () => {
    const res = await api.authTest(getTestGuestId());
    setAuth(res.accessToken, res.user, { testMode: true, balances: res.balances });
    return res.accessToken;
  }, [setAuth]);

  const ensureAuth = useCallback(async (): Promise<string | null> => {
    if (token) return token;
    const testEnabled = await isTestModeEnabled();
    if (!testEnabled) return null;
    setAuthLoading(true);
    try {
      return await loginTest();
    } finally {
      setAuthLoading(false);
    }
  }, [token, loginTest]);

  const load = useCallback(async () => {
    setApiError(null);
    try {
      const [current, hist] = await Promise.all([api.wheelCurrent(), api.wheelHistory()]);
      setRound(current);
      setHistory(hist);
      if (current.status === 'spinning' || current.status === 'finished') {
        setSpinning(current.status === 'spinning');
      }
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'API недоступен. Запустите: npm run dev');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const socket = io(`${API}/wheel`, { transports: ['websocket'] });
    socket.on('round:update', (payload: RoundDto) => {
      setRound(payload);
      if (payload.status === 'spinning') setSpinning(true);
    });
    socket.on('round:spin', () => {
      setSpinning(true);
      setTimeout(() => {
        setSpinning(false);
        load();
      }, 5500);
    });
    return () => {
      socket.disconnect();
    };
  }, [load]);

  useEffect(() => {
    if (token) return;
    let cancelled = false;

    (async () => {
      if (tg?.initData) {
        const ref = tg.initDataUnsafe.start_param;
        try {
          const res = await api.authTelegram(tg.initData, ref);
          if (!cancelled) {
            setAuth(res.accessToken, res.user, {
              testMode: res.testMode,
              balances: res.balances,
            });
          }
        } catch (e) {
          console.error(e);
        }
        return;
      }

      if (await isTestModeEnabled()) {
        setAuthLoading(true);
        try {
          await loginTest();
        } catch (e) {
          console.error(e);
        } finally {
          if (!cancelled) setAuthLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tg, token, setAuth, loginTest]);

  const refreshBalances = useCallback(async () => {
    if (!token) return;
    const b = await api.balance(token);
    setBalances(b as { ton: number; stars: number; gifts: number });
  }, [token, setBalances]);

  const onBet = async (amount: number, currency: 'TON' | 'STARS' | 'GIFTS') => {
    setBetError(null);
    const authToken = await ensureAuth();
    if (!authToken) {
      setBetError('Откройте приложение в Telegram или включите TEST_MODE на сервере');
      return;
    }
    setBetLoading(true);
    try {
      await api.wheelBet(amount, currency, authToken);
      await load();
      await refreshBalances();
    } catch (e) {
      setBetError(e instanceof Error ? e.message : 'Ошибка ставки');
    } finally {
      setBetLoading(false);
    }
  };

  const winnerIndex =
    round?.winnerId && round.sectors
      ? round.sectors.findIndex((s) => s.userId === round.winnerId)
      : undefined;

  return (
    <>
      <header>
        <h1>TON PvP Wheel</h1>
        <button type="button" className="btn-ghost" onClick={() => setShowFair(true)}>
          Provably Fair
        </button>
      </header>

      {testMode && token && balances && (
        <TestModeBar
          balances={balances}
          token={token}
          onRefill={(b) => setBalances(b)}
        />
      )}

      {loading && <p className="status-msg">Загрузка раунда…</p>}

      {apiError && (
        <div className="api-error">
          <p>{apiError}</p>
          <p className="hint">
            В корне проекта: <code>npm run dev</code> (нужны API :3001 и USE_SQLITE=true в .env)
          </p>
          <button type="button" className="btn-primary" onClick={() => { setLoading(true); load(); }}>
            Повторить
          </button>
        </div>
      )}

      {round && !apiError && (
        <>
          <div className="stats-bar">
            <div className="stat">
              <span>Онлайн</span>
              <strong>{round.onlinePlayers}</strong>
            </div>
            <div className="stat">
              <span>Банк</span>
              <strong>
                {round.bank.toFixed(2)} {round.currency}
              </strong>
            </div>
          </div>
          <RoundTimer endsAt={round.endsAt} status={round.status} />
          <PvPWheel sectors={round.sectors} spinning={spinning} winnerIndex={winnerIndex} />
          <BetPanel
            onBet={onBet}
            loading={betLoading || authLoading}
            disabled={authLoading}
            error={betError}
          />
        </>
      )}

      {!round && !loading && !apiError && (
        <PvPWheel sectors={[]} spinning={false} />
      )}

      <GameHistory rounds={history} />

      {showFair && (
        <ProvablyFairModal
          hash={round?.provablyFair.serverSeedHash}
          reveal={round?.provablyFair}
          onClose={() => setShowFair(false)}
        />
      )}
    </>
  );
}
