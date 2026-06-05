"use client";

import React from 'react';
import { motion } from 'framer-motion';
import {
  combinedVaultProgress,
  formatVaultEth,
  vaultMilestonePercent,
} from '../lib/vault';

interface VaultProgressProps {
  vaultEth: string | number;
  supplyWhole?: number;
  isGraduated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showAmount?: boolean;
  animate?: boolean;
}

export default function VaultProgress({
  vaultEth,
  supplyWhole = 0,
  isGraduated = false,
  size = 'md',
  showAmount = true,
  animate = true,
}: VaultProgressProps) {
  const reserve = typeof vaultEth === 'string' ? parseFloat(vaultEth) : vaultEth;
  const rawProgress = combinedVaultProgress(supplyWhole, reserve);
  const milestone = vaultMilestonePercent(rawProgress);
  const barWidth = isGraduated ? 100 : milestone;

  const heights = { sm: 6, md: 8, lg: 14 };
  const trackH = heights[size];

  return (
    <div className="vault-progress-wrap">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: size === 'sm' ? 6 : 10,
          gap: 8,
        }}
      >
        <span
          style={{
            fontSize: size === 'sm' ? 10 : 12,
            color: 'var(--text-muted)',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          {isGraduated ? 'Graduated' : 'Vault'}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {showAmount && !isGraduated && (
            <span className="mono" style={{ fontSize: size === 'sm' ? 11 : 13, color: 'var(--accent-green)' }}>
              {formatVaultEth(reserve)} ETH locked
            </span>
          )}
          <span className="mono" style={{ fontSize: size === 'sm' ? 11 : 12, color: 'var(--text-muted)' }}>
            {isGraduated ? 'Trading open' : `${milestone}%`}
          </span>
        </div>
      </div>

      <div className="progress-track vault-track" style={{ height: trackH }}>
        {animate ? (
          <motion.div
            className="progress-fill vault-fill"
            initial={false}
            animate={{ width: `${barWidth}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        ) : (
          <div className="progress-fill vault-fill" style={{ width: `${barWidth}%` }} />
        )}
      </div>

      {!isGraduated && size !== 'sm' && (
        <div className="vault-milestones">
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((m) => (
            <span
              key={m}
              className={m <= milestone ? 'vault-milestone vault-milestone--on' : 'vault-milestone'}
            />
          ))}
        </div>
      )}
    </div>
  );
}