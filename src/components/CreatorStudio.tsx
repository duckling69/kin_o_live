"use client";

import React, { useState, useEffect } from 'react';
import { Radio, Lock, Unlock } from 'lucide-react';
import toast from 'react-hot-toast';
import type { CreatorToken } from './KinoProvider';

import { BACKEND_URL } from '../lib/config';

interface Props {
  creator: CreatorToken;
  walletAddress: string;
}

export default function CreatorStudio({ creator, walletAddress }: Props) {
  const [isPrivate, setIsPrivate] = useState(false);
  const [minBalance, setMinBalance] = useState(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/creators/${creator.tokenAddress}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) {
          setIsPrivate(!!data.is_private);
          setMinBalance(parseFloat(data.min_token_balance) || 1);
        }
      })
      .catch(() => {});
  }, [creator.tokenAddress]);

  const saveGate = async (nextPrivate: boolean) => {
    setSaving(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/creators/${creator.tokenAddress}/gate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet_address: walletAddress,
          is_private: nextPrivate,
          min_token_balance: minBalance,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update');
      }
      setIsPrivate(nextPrivate);
      toast.success(nextPrivate ? 'Stream is now private' : 'Stream is now public');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <Radio size={18} style={{ color: 'var(--accent-green)' }} />
        <span style={{ fontWeight: 700, fontSize: 14 }}>Creator Studio</span>
      </div>

      <button
        onClick={() => saveGate(!isPrivate)}
        disabled={saving}
        className="btn"
        style={{
          width: '100%',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          background: isPrivate ? 'rgba(204,255,0,0.15)' : 'rgba(255,255,255,0.05)',
          border: `1px solid ${isPrivate ? 'var(--accent-green)' : 'var(--border-glass)'}`,
          color: isPrivate ? 'var(--accent-green)' : '#fff',
        }}
      >
        {isPrivate ? <Lock size={16} /> : <Unlock size={16} />}
        {isPrivate ? 'Private Room (Gated)' : 'Public Room'}
      </button>

      <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
        MIN TOKENS TO WATCH
      </label>
      <input
        type="number"
        min={1}
        value={minBalance}
        onChange={e => setMinBalance(Math.max(1, parseInt(e.target.value, 10) || 1))}
        onBlur={() => saveGate(isPrivate)}
        style={{
          width: '100%',
          padding: '10px 12px',
          borderRadius: 8,
          border: '1px solid var(--border-glass)',
          background: 'rgba(0,0,0,0.5)',
          color: '#fff',
          fontSize: 14,
        }}
      />
    </div>
  );
}