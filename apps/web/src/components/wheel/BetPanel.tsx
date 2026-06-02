'use client';

import { useState } from 'react';
import { TonConnectButton, useTonConnectUI } from '@tonconnect/ui-react';

type Currency = 'TON' | 'STARS' | 'GIFTS';

interface Props {
  onBet: (amount: number, currency: Currency) => Promise<void>;
  loading?: boolean;
  disabled?: boolean;
  error?: string | null;
}

export function BetPanel({ onBet, loading, disabled, error }: Props) {
  const [amount, setAmount] = useState('0.5');
  const [currency, setCurrency] = useState<Currency>('TON');
  const [tonConnectUI] = useTonConnectUI();

  const submit = async () => {
    const n = parseFloat(amount);
    if (n > 0) await onBet(n, currency);
  };

  return (
    <div className="bet-panel">
      <div className="currency-tabs">
        {(['TON', 'STARS', 'GIFTS'] as Currency[]).map((c) => (
          <button
            key={c}
            type="button"
            className={currency === c ? 'active' : ''}
            onClick={() => setCurrency(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <input
        type="number"
        min="0.01"
        step="0.1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button
        type="button"
        className="btn-primary"
        disabled={loading || disabled}
        onClick={submit}
      >
        {loading ? '…' : disabled ? 'Вход…' : 'Поставить'}
      </button>
      {error && <p className="bet-error">{error}</p>}
      {currency === 'TON' && (
        <div className="ton-connect">
          <TonConnectButton />
          <button
            type="button"
            className="btn-ghost"
            onClick={() => tonConnectUI?.openModal()}
          >
            Пополнить TON
          </button>
        </div>
      )}
    </div>
  );
}
