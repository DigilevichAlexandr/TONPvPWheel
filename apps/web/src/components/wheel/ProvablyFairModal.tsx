'use client';

import { useState } from 'react';
import { verifyProvablyFair } from '@tonpvp/shared';
import { api } from '@/lib/api';

interface Props {
  hash?: string;
  reveal?: {
    serverSeed?: string;
    clientSeed?: string;
    nonce?: number;
    roll?: number;
  };
  onClose: () => void;
}

export function ProvablyFairModal({ hash, reveal, onClose }: Props) {
  const [form, setForm] = useState({
    serverSeed: reveal?.serverSeed || '',
    serverSeedHash: hash || '',
    clientSeed: reveal?.clientSeed || '',
    nonce: reveal?.nonce ?? 0,
  });
  const [result, setResult] = useState<{ valid: boolean; roll: number } | null>(null);

  const verifyLocal = () => {
    setResult(verifyProvablyFair({ ...form, expectedRoll: reveal?.roll }));
  };

  const verifyServer = async () => {
    const res = await api.verifyFair(form);
    setResult(res as { valid: boolean; roll: number });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Provably Fair</h3>
        <p className="hash">SHA256 Server Seed (до раунда):</p>
        <code>{hash}</code>
        {reveal?.serverSeed && (
          <>
            <p>После раунда:</p>
            <pre>
              serverSeed: {reveal.serverSeed}
              {'\n'}clientSeed: {reveal.clientSeed}
              {'\n'}nonce: {reveal.nonce}
              {'\n'}roll: {reveal.roll}
            </pre>
          </>
        )}
        <div className="verify-form">
          <input
            placeholder="Server Seed"
            value={form.serverSeed}
            onChange={(e) => setForm({ ...form, serverSeed: e.target.value })}
          />
          <input
            placeholder="Server Seed Hash"
            value={form.serverSeedHash}
            onChange={(e) => setForm({ ...form, serverSeedHash: e.target.value })}
          />
          <input
            placeholder="Client Seed"
            value={form.clientSeed}
            onChange={(e) => setForm({ ...form, clientSeed: e.target.value })}
          />
          <input
            type="number"
            placeholder="Nonce"
            value={form.nonce}
            onChange={(e) => setForm({ ...form, nonce: Number(e.target.value) })}
          />
          <button type="button" onClick={verifyLocal}>
            Проверить локально
          </button>
          <button type="button" onClick={verifyServer}>
            Проверить через API
          </button>
        </div>
        {result && (
          <p className={result.valid ? 'ok' : 'fail'}>
            {result.valid ? '✓ Честный раунд' : '✗ Не совпадает'} — roll {result.roll}
          </p>
        )}
        <button type="button" className="btn-ghost" onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  );
}
