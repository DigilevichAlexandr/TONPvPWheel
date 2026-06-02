'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';

export default function ProfilePage() {
  const { token, user } = useAuthStore();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [referral, setReferral] = useState<{ url: string } | null>(null);

  useEffect(() => {
    if (!token) return;
    api.profile(token).then(setProfile).catch(console.error);
    api.referralLink(token).then(setReferral).catch(console.error);
  }, [token]);

  const p = (profile || user) as Record<string, unknown> | null;
  const balances = p?.balances as { ton: number; stars: number; gifts: number } | undefined;

  return (
    <div>
      <h1>Профиль</h1>
      {p && (
        <div className="profile-header">
          {typeof p.avatarUrl === 'string' && <img src={p.avatarUrl} alt="" />}
          <div>
            <h2>{String(p.username || p.firstName || 'Player')}</h2>
            <p>ID {String(p.telegramId)}</p>
          </div>
        </div>
      )}
      {balances && (
        <div className="stats-bar">
          <div className="stat">
            <span>TON</span>
            <strong>{balances.ton}</strong>
          </div>
          <div className="stat">
            <span>Stars</span>
            <strong>{balances.stars}</strong>
          </div>
          <div className="stat">
            <span>Gifts</span>
            <strong>{balances.gifts}</strong>
          </div>
        </div>
      )}
      {p && (
        <ul className="sector-list">
          <li>Побед: {String(p.gamesWon)} / {String(p.gamesPlayed)}</li>
          <li>Винрейт: {Number(p.winRate || 0).toFixed(1)}%</li>
          <li>Оборот: {Number(p.turnover || p.totalBet || 0).toFixed(2)} TON</li>
        </ul>
      )}
      {referral && (
        <p>
          Реферальная ссылка: <a href={referral.url}>{referral.url}</a>
        </p>
      )}
    </div>
  );
}
