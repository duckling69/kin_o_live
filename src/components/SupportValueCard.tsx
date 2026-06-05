"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import {
  ethToDisplayUsd,
  formatGainPct,
  formatMultiplier,
  impliedValueUsd,
  loadStoredSupport,
  stagedImpliedMultiplier,
  vaultStageFromProgress,
} from '../lib/vaultValuation';
import { combinedVaultProgress } from '../lib/vault';

interface Props {
  tokenAddress: string;
  wallet: string | null;
  vaultEth: string | number;
  supplyWhole: number;
  ethUsd?: number;
}

export default function SupportValueCard({ tokenAddress, wallet, vaultEth, supplyWhole, ethUsd = 3200 }: Props) {
  const [pulse, setPulse] = useState(false);
  const reserve = typeof vaultEth === 'string' ? parseFloat(vaultEth) : vaultEth;
  const progress = combinedVaultProgress(supplyWhole, reserve);
  const stage = vaultStageFromProgress(progress);
  const mult = stagedImpliedMultiplier(progress);

  const stored = wallet ? loadStoredSupport(tokenAddress, wallet) : null;
  const initialEth = stored?.initialEth ?? 0;

  useEffect(() => {
    if (!stored || !wallet) return;
    if (stage > stored.initialStage) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 2400);
      return () => clearTimeout(t);
    }
  }, [stage, stored, wallet]);

  if (!wallet || initialEth <= 0) {
    return (
      <div className="glass-panel support-value-card" style={{ padding: 16 }}>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
          Support this channel to track your <strong style={{ color: 'var(--accent-green)' }}>implied value</strong> as the
          vault crosses each 10% milestone (up to {formatMultiplier(1 + 0.08 * 10)} at graduation). Not cashable until graduation.
        </p>
      </div>
    );
  }

  const initialUsd = ethToDisplayUsd(initialEth, ethUsd);
  const currentUsd = impliedValueUsd(initialUsd, progress, 'staged');
  const gain = formatGainPct(initialUsd, currentUsd);

  return (
    <motion.div
      className="glass-panel support-value-card"
      style={{ padding: 16, borderColor: pulse ? 'var(--accent-green)' : undefined }}
      animate={pulse ? { boxShadow: ['0 0 0 rgba(204,255,0,0)', '0 0 24px rgba(204,255,0,0.25)', '0 0 0 rgba(204,255,0,0)'] } : {}}
      transition={{ duration: 1.2 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
          YOUR SUPPORT VALUE
        </span>
        <span className="mono" style={{ fontSize: 11, color: 'var(--accent-green)' }}>
          {formatMultiplier(mult)} implied
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>You put in</div>
          <div className="mono" style={{ fontSize: 18, color: '#fff' }}>${initialUsd.toFixed(2)}</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{initialEth.toFixed(4)} ETH</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Implied now</div>
          <div className="mono" style={{ fontSize: 18, color: 'var(--accent-green)', fontWeight: 700 }}>
            ${currentUsd.toFixed(2)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, color: 'var(--accent-green)', fontSize: 12, fontWeight: 600 }}>
            <TrendingUp size={14} />
            {gain}
          </div>
        </div>
      </div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 12, marginBottom: 0, lineHeight: 1.4 }}>
        Paper value only — tradable after graduation. Vault stage {stage}/10.
      </p>
    </motion.div>
  );
}