'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

interface Balances {
  ton: number;
  stars: number;
  gifts: number;
}

interface Props {
  balances: Balances;
  token: string;
  onRefill: (balances: Balances) => void;
}

export function TestModeBar({ balances, token, onRefill }: Props) {
  const [loading, setLoading] = useState(false);

  const refill = async () => {
    setLoading(true);
    try {
      const res = await api.testRefill(token);
      onRefill(res.balances);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="test-mode-bar">
      <span className="badge">ТЕСТ</span>
      <span>
        {balances.ton.toFixed(1)} TON · {balances.stars.toFixed(0)} ★ · {balances.gifts} 🎁
      </span>
      <button type="button" className="btn-ghost" disabled={loading} onClick={refill}>
        {loading ? '…' : 'Пополнить'}
      </button>
    </div>
  );
}
