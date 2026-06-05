/** Graduation = bonding curve completes (1M whole tokens on-chain). */
export const GRADUATION_SUPPLY_WHOLE = 1_000_000;

/** Display target for vault fill (ETH in vault toward graduation narrative). */
export const VAULT_DISPLAY_TARGET_ETH = 10;

export const EARLY_SUPPORT_UPSIDE_LABEL = 'Up to 10× at graduation';
export const EARLY_SUPPORT_UPSIDE_HINT =
  'Vault momentum builds in 10% steps — early backers ride the curve to graduation.';

export function vaultProgressFromSupply(totalSupplyWhole: number): number {
  if (!Number.isFinite(totalSupplyWhole) || totalSupplyWhole <= 0) return 0;
  return Math.min(100, (totalSupplyWhole / GRADUATION_SUPPLY_WHOLE) * 100);
}

/** Public milestone only — hides exact curve position (10% steps). */
export function vaultMilestonePercent(progress: number): number {
  const clamped = Math.min(100, Math.max(0, progress));
  return Math.floor(clamped / 10) * 10;
}

export function vaultProgressFromReserve(reserveEth: number): number {
  if (!Number.isFinite(reserveEth) || reserveEth <= 0) return 0;
  return Math.min(100, (reserveEth / VAULT_DISPLAY_TARGET_ETH) * 100);
}

/** Combined progress: max of supply-based graduation and vault liquidity momentum. */
export function combinedVaultProgress(supplyWhole: number, reserveEth: number): number {
  return Math.max(vaultProgressFromSupply(supplyWhole), vaultProgressFromReserve(reserveEth));
}

export function formatVaultEth(amount: string | number): string {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (!Number.isFinite(n) || n === 0) return '0.00';
  if (n < 0.01) return n.toFixed(4);
  if (n < 1) return n.toFixed(3);
  return n.toFixed(2);
}

export const TIP_SPLIT_LABEL = '80% creator · 20% vault';