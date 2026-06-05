import { VAULT_DISPLAY_TARGET_ETH, vaultMilestonePercent } from './vault';

/** Growth per 10% milestone stage (8% → up to ~1.8× at graduation). */
export const STAGE_GROWTH_K = 0.08;
export const MAX_IMPLIED_MULTIPLIER = 1 + STAGE_GROWTH_K * 10;

/** Smooth curve: α overall gain, β steepness. */
export const SMOOTH_ALPHA = 0.8;
export const SMOOTH_BETA = 1.5;

export function vaultStageFromProgress(progressPercent: number): number {
  return Math.min(10, Math.floor(Math.max(0, progressPercent) / 10));
}

/** Staged multiplier: 1 + k × stage (0–10). */
export function stagedImpliedMultiplier(progressPercent: number): number {
  const stage = vaultStageFromProgress(progressPercent);
  return 1 + STAGE_GROWTH_K * stage;
}

/** Smooth curve multiplier at current vault fill. */
export function smoothImpliedMultiplier(vaultEth: number, targetEth = VAULT_DISPLAY_TARGET_ETH): number {
  const p = Math.min(1, Math.max(0, vaultEth / targetEth));
  return 1 + SMOOTH_ALPHA * Math.pow(p, SMOOTH_BETA);
}

export function impliedValueUsd(
  initialSupportUsd: number,
  progressPercent: number,
  mode: 'staged' | 'smooth' = 'staged',
  vaultEth?: number
): number {
  const mult =
    mode === 'smooth' && vaultEth != null
      ? smoothImpliedMultiplier(vaultEth)
      : stagedImpliedMultiplier(progressPercent);
  return initialSupportUsd * mult;
}

export function formatMultiplier(mult: number): string {
  return `${mult.toFixed(2)}×`;
}

export function formatGainPct(initial: number, current: number): string {
  if (initial <= 0) return '+0%';
  const pct = ((current - initial) / initial) * 100;
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(0)}%`;
}

export function ethToDisplayUsd(eth: number, ethUsd = 3200): number {
  return eth * ethUsd;
}

export function getSupportStorageKey(tokenAddress: string, wallet: string): string {
  return `kino_support_${tokenAddress.toLowerCase()}_${wallet.toLowerCase()}`;
}

export interface StoredSupport {
  initialEth: number;
  initialStage: number;
  updatedAt: number;
}

export function loadStoredSupport(tokenAddress: string, wallet: string): StoredSupport | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getSupportStorageKey(tokenAddress, wallet));
    return raw ? (JSON.parse(raw) as StoredSupport) : null;
  } catch {
    return null;
  }
}

export function saveStoredSupport(tokenAddress: string, wallet: string, initialEth: number, progressPercent: number) {
  if (typeof window === 'undefined') return;
  const data: StoredSupport = {
    initialEth,
    initialStage: vaultStageFromProgress(progressPercent),
    updatedAt: Date.now(),
  };
  localStorage.setItem(getSupportStorageKey(tokenAddress, wallet), JSON.stringify(data));
}