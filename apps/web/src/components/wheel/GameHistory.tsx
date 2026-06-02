'use client';

import type { RoundDto } from '@/lib/api';

export function GameHistory({ rounds }: { rounds: RoundDto[] }) {
  return (
    <div className="game-history">
      <h3>Последние игры</h3>
      <ul>
        {rounds.map((r) => (
          <li key={r.id}>
            <span>Банк {r.bank.toFixed(2)} {r.currency}</span>
            <span>{r.sectors.length} игроков</span>
            {r.provablyFair.roll != null && (
              <span className="roll">roll {r.provablyFair.roll.toFixed(6)}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
