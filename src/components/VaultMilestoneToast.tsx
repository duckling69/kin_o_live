"use client";

import React, { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { vaultStageFromProgress } from '../lib/vaultValuation';

interface Props {
  progressPercent: number;
  enabled?: boolean;
}

export default function VaultMilestoneToast({ progressPercent, enabled = true }: Props) {
  const lastStage = useRef(-1);

  useEffect(() => {
    if (!enabled) return;
    const stage = vaultStageFromProgress(progressPercent);
    if (lastStage.current >= 0 && stage > lastStage.current) {
      const pctGain = 8 * (stage - lastStage.current);
      toast.success(`Vault crossed ${stage * 10}% → your implied support value +${pctGain}%`, {
        icon: '📈',
        duration: 5000,
      });
    }
    lastStage.current = stage;
  }, [progressPercent, enabled]);

  return null;
}