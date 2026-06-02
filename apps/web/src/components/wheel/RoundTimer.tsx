'use client';

import { useEffect, useState } from 'react';

export function RoundTimer({ endsAt, status }: { endsAt: string; status: string }) {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    const tick = () => {
      const ms = new Date(endsAt).getTime() - Date.now();
      setLeft(Math.max(0, Math.floor(ms / 1000)));
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [endsAt]);

  const m = Math.floor(left / 60);
  const s = left % 60;

  return (
    <div className="round-timer">
      <span className="label">{status === 'betting' ? 'До конца раунда' : status}</span>
      <span className="time">
        {m}:{s.toString().padStart(2, '0')}
      </span>
    </div>
  );
}
