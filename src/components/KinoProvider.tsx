"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usePrivy, useWallets } from '@privy-io/react-auth';
import { ethers, Contract, formatEther, parseEther, JsonRpcProvider, BrowserProvider } from 'ethers';
import toast from 'react-hot-toast';
import { CREATOR_FACTORY_ABI, CREATOR_TOKEN_ABI } from '../utils/abi';
import { combinedVaultProgress, vaultMilestonePercent } from '../lib/vault';
import { BACKEND_URL, FACTORY_ADDRESS, SEPOLIA_RPC } from '../lib/config';

const CHAIN_FETCH_TIMEOUT_MS = 15_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Chain request timed out')), ms)
    ),
  ]);
}

/* ─── TYPES ─────────────────────────────────────────────────────── */
export interface CreatorToken {
  tokenAddress: string;
  symbol: string;
  name: string;
  creatorAddress: string;
  priceEth: string;          // price for 1 token
  totalSupply: string;       // formatted ETH-units
  userBalance: string;       // user's holding, '0' if not connected
  isGraduated: boolean;
  totalReserveEth: string;
  /** Liquidity locked in vault until graduation */
  vaultEth: string;
  vaultMilestone: number;
  graduationProgress: number;
  followerCount: number;
  isFollowing: boolean;
}

export interface TickerEvent {
  type: 'BUY' | 'SELL';
  symbol: string;
  amount: string;
  priceEth: string;
  buyer: string;
  timestamp: number;
}

interface KinoContextType {
  /* Auth (from Privy) */
  user: ReturnType<typeof usePrivy>['user'];
  login: () => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAuthLoading: boolean;

  /* Wallet */
  address: string | null;
  ethBalance: string;

  /* On-chain creator data */
  creators: CreatorToken[];
  creatorsLoading: boolean;
  chainReady: boolean;
  chainError: string | null;
  tickerEvents: TickerEvent[];

  /* Per-creator actions (supply tokenAddress) */
  tipAndBuyCreator: (tokenAddress: string, tipEth: string, tokensToBuy: number) => Promise<void>;
  followCreator: (tokenAddress: string) => Promise<void>;
  unfollowCreator: (tokenAddress: string) => Promise<void>;
  launchToken: (name: string, symbol: string) => Promise<string | null>;
  refreshCreators: () => Promise<void>;

  isTransacting: boolean;
}

/* ─── CONTEXT ────────────────────────────────────────────────────── */
const KinoContext = createContext<KinoContextType | undefined>(undefined);

/* ─── PROVIDER ───────────────────────────────────────────────────── */
export function KinoProvider({ children }: { children: React.ReactNode }) {
  const { user, login, logout, authenticated, ready } = usePrivy();
  const { wallets } = useWallets();

  const [address, setAddress]         = useState<string | null>(null);
  const [ethBalance, setEthBalance]   = useState('0');
  const [creators, setCreators]       = useState<CreatorToken[]>([]);
  const [creatorsLoading, setCreatorsLoading] = useState(!!FACTORY_ADDRESS);
  const [chainReady, setChainReady] = useState(!FACTORY_ADDRESS);
  const [chainError, setChainError] = useState<string | null>(
    FACTORY_ADDRESS ? null : 'Missing NEXT_PUBLIC_FACTORY_ADDRESS'
  );
  const [tickerEvents, setTickerEvents]       = useState<TickerEvent[]>([]);
  const chainErrorShown = React.useRef(false);
  const [isTransacting, setIsTransacting]     = useState(false);

  /* ── Use a ref for address so callbacks don't re-create ─────── */
  const addressRef = React.useRef<string | null>(null);
  addressRef.current = address;

  /* ── Derive address from Privy wallet ─────────────────────────── */
  useEffect(() => {
    if (!ready) return;
    if (authenticated && wallets.length > 0) {
      setAddress(wallets[0].address);
    } else {
      setAddress(null);
      setEthBalance('0');
    }
  }, [authenticated, wallets, ready]);

  /* ── Read-only provider (public RPC — works without wallet) ───── */
  const getReadProvider = () => new JsonRpcProvider(SEPOLIA_RPC);

  /* ── Write provider (Privy embedded/external wallet) ─────────── */
  const getWriteSigner = async () => {
    if (!wallets.length) throw new Error('No wallet connected');
    const wallet = wallets[0];
    await wallet.switchChain(11155111); // ensure Sepolia
    const privyProvider = await wallet.getEthereumProvider();
    const ethersProvider = new BrowserProvider(privyProvider as any);
    return ethersProvider.getSigner();
  };

  /* ── Fetch all creators from factory ─────────────────────────── */
  const refreshCreators = useCallback(async () => {
    if (!FACTORY_ADDRESS || !SEPOLIA_RPC) {
      setChainError('Set NEXT_PUBLIC_FACTORY_ADDRESS and NEXT_PUBLIC_SEPOLIA_RPC in .env.local');
      setCreators([]);
      setChainReady(true);
      setCreatorsLoading(false);
      return;
    }
    setCreatorsLoading(true);
    setChainError(null);
    try {
      const provider = getReadProvider();
      const factory  = new Contract(FACTORY_ADDRESS, CREATOR_FACTORY_ABI, provider);
      const currentAddress = addressRef.current;

      const lenStr = await withTimeout(factory.getAllTokensLength(), CHAIN_FETCH_TIMEOUT_MS);
      const length = Number(lenStr);

      const tokenList: CreatorToken[] = [];

      for (let i = 0; i < length; i++) {
        try {
          const tokenAddr = await factory.allTokens(i);
          const token    = new Contract(tokenAddr, CREATOR_TOKEN_ABI, provider);
          const symbol   = await token.symbol();
          const name     = await token.name?.().catch(() => symbol); // name() may not exist
          const supply   = await token.totalSupply();
          const creator  = await factory.creators(tokenAddr);
          const fCount   = await factory.followerCount(tokenAddr);

          // Price for buying 1 full token (for display)
          let priceEth = '0.000000';
          if (!creator.isGraduated) {
            const { cost } = await factory.calculateBuyCost(supply, parseEther('1'));
            priceEth = Number(formatEther(cost)).toFixed(6);
          }

          // User balance
          let userBalance = '0';
          let isFollowing = false;
          if (currentAddress) {
            const bal  = await token.balanceOf(currentAddress);
            userBalance = Number(formatEther(bal)).toFixed(2);
            isFollowing = await factory.followers(tokenAddr, currentAddress);
          }

          const supplyWhole = Number(formatEther(supply));
          const vaultEth = Number(formatEther(creator.totalReserve)).toFixed(4);
          const gradProgress = combinedVaultProgress(supplyWhole, parseFloat(vaultEth));

          tokenList.push({
            tokenAddress: tokenAddr,
            symbol,
            name: name || symbol,
            creatorAddress: creator.creatorAddress,
            priceEth: creator.isGraduated ? priceEth : '—',
            totalSupply: supplyWhole.toFixed(0),
            userBalance,
            isGraduated: creator.isGraduated,
            totalReserveEth: vaultEth,
            vaultEth,
            vaultMilestone: vaultMilestonePercent(gradProgress),
            graduationProgress: gradProgress,
            followerCount: Number(fCount),
            isFollowing,
          });
        } catch (err) {
          console.warn(`Could not load token index ${i}`, err);
        }
      }

      setCreators(tokenList);
      setChainReady(true);

      if (currentAddress) {
        const bal = await provider.getBalance(currentAddress);
        setEthBalance(Number(formatEther(bal)).toFixed(4));
      }
    } catch (err) {
      console.error('refreshCreators error', err);
      setCreators([]);
      setChainReady(true);
      const msg = err instanceof Error ? err.message : 'Could not load creators from Sepolia';
      setChainError(msg);
      if (!chainErrorShown.current) {
        chainErrorShown.current = true;
        toast.error('Could not reach creator contracts on Sepolia');
      }
    } finally {
      setCreatorsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Fetch recent buy events for ticker ──────────────────────── */
  const fetchTickerEvents = useCallback(async () => {
    try {
      const provider = getReadProvider();
      const factory  = new Contract(FACTORY_ADDRESS, CREATOR_FACTORY_ABI, provider);
      const latest   = await provider.getBlockNumber();
      const from     = Math.max(0, latest - 2000);

      const events = await factory.queryFilter('TipAndBuy', from, latest);
      const items: TickerEvent[] = await Promise.all(
        events.slice(-20).reverse().map(async (e: any) => {
          const block = await e.getBlock();
          let symbol = 'TOKEN';
          try {
            const tok = new Contract(e.args.token, CREATOR_TOKEN_ABI, provider);
            symbol = await tok.symbol();
          } catch {}
          return {
            type: 'BUY' as const,
            symbol,
            amount: Number(e.args.tokensBought.toString()),
            priceEth: Number(formatEther(e.args.tokenCost + e.args.tipAmount)).toFixed(6),
            buyer: `${e.args.sender.slice(0, 6)}...${e.args.sender.slice(-4)}`,
            timestamp: block?.timestamp || Date.now() / 1000,
          };
        })
      );
      setTickerEvents(items);
    } catch (err) {
      console.warn('fetchTickerEvents error', err);
    }
  }, []);

  /* ── Initial load + refresh interval ────────────────────────── */
  useEffect(() => {
    if (FACTORY_ADDRESS && SEPOLIA_RPC) {
      refreshCreators();
      fetchTickerEvents();
      const interval = setInterval(() => {
        refreshCreators();
        fetchTickerEvents();
      }, 30000);
      return () => clearInterval(interval);
    } else {
      setCreatorsLoading(false);
      console.error('KinoProvider: Missing FACTORY_ADDRESS or SEPOLIA_RPC');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Tip & Buy ──────────────────────────────────────────────── */
  const tipAndBuyCreator = async (tokenAddress: string, tipEth: string, tokensToBuy: number) => {
    if (!authenticated) { login(); return; }
    setIsTransacting(true);
    try {
      const signer  = await getWriteSigner();
      const factory = new Contract(FACTORY_ADDRESS, CREATOR_FACTORY_ABI, signer);
      const token   = new Contract(tokenAddress, CREATOR_TOKEN_ABI, signer);
      const supply  = await token.totalSupply();
      
      let cost = 0n;
      let fee = 0n;
      const tokensToBuyWei = parseEther(tokensToBuy.toString());

      if (tokensToBuy > 0) {
        const res = await factory.calculateBuyCost(supply, tokensToBuyWei);
        cost = res.cost;
        fee = res.fee;
      }
      const totalRequiredForTokens = cost + fee;
      const totalEth = totalRequiredForTokens + parseEther(tipEth);

      toast.loading('Confirm transaction in wallet…', { id: 'tx' });
      const tx = await factory.tipAndBuy(tokenAddress, tokensToBuyWei, { value: totalEth });
      toast.loading('Waiting for confirmation…', { id: 'tx' });
      await tx.wait();
      
      if (tokensToBuy > 0) {
        toast.success(`Sent tip & bought ${tokensToBuy} tokens!`, { id: 'tx' });
      } else {
        toast.success(`Sent ${tipEth} ETH tip!`, { id: 'tx' });
      }
      await refreshCreators();
      return true;
    } catch (err: any) {
      console.error(err);
      toast.error(err.code === 'ACTION_REJECTED' ? 'Cancelled' : 'Transaction failed', { id: 'tx' });
      throw err;
    } finally {
      setIsTransacting(false);
    }
  };

  /* ── Follow / Unfollow ───────────────────────────────────────── */
  const followCreator = async (tokenAddress: string) => {
    if (!authenticated) { login(); return; }
    setIsTransacting(true);
    try {
      const signer = await getWriteSigner();
      const factory = new Contract(FACTORY_ADDRESS, CREATOR_FACTORY_ABI, signer);
      const tx = await factory.follow(tokenAddress);
      toast.loading('Following...', { id: 'follow' });
      await tx.wait();
      toast.success('Followed!', { id: 'follow' });
      await refreshCreators();
    } catch (err) {
      toast.error('Follow failed', { id: 'follow' });
    } finally {
      setIsTransacting(false);
    }
  };

  const unfollowCreator = async (tokenAddress: string) => {
    if (!authenticated) { login(); return; }
    setIsTransacting(true);
    try {
      const signer = await getWriteSigner();
      const factory = new Contract(FACTORY_ADDRESS, CREATOR_FACTORY_ABI, signer);
      const tx = await factory.unfollow(tokenAddress);
      toast.loading('Unfollowing...', { id: 'follow' });
      await tx.wait();
      toast.success('Unfollowed!', { id: 'follow' });
      await refreshCreators();
    } catch (err) {
      toast.error('Unfollow failed', { id: 'follow' });
    } finally {
      setIsTransacting(false);
    }
  };

  /* ── Launch new creator token ────────────────────────────────── */
  const launchToken = async (name: string, symbol: string): Promise<string | null> => {
    if (!authenticated) { login(); return null; }
    setIsTransacting(true);
    try {
      const signer  = await getWriteSigner();
      const factory = new Contract(FACTORY_ADDRESS, CREATOR_FACTORY_ABI, signer);
      toast.loading('Creating your creator token…', { id: 'launch' });
      const tx = await factory.launchToken(name, symbol);
      const receipt = await tx.wait();
      const tokenAddr = receipt.logs[0]?.address ?? null;
      toast.success('Creator token launched!', { id: 'launch' });

      const backendUrl = BACKEND_URL;
      const wallet = addressRef.current;
      if (tokenAddr && wallet) {
        fetch(`${backendUrl}/api/creators`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            wallet_address: wallet,
            token_address: tokenAddr,
            name,
            symbol: symbol.toUpperCase(),
            chain: 'sepolia',
            bio: '',
          }),
        }).catch(() => {});
      }

      await refreshCreators();
      return tokenAddr;
    } catch (err: any) {
      toast.error('Launch failed', { id: 'launch' });
      return null;
    } finally {
      setIsTransacting(false);
    }
  };

  return (
    <KinoContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: authenticated,
      isAuthLoading: !ready,
      address,
      ethBalance,
      creators,
      creatorsLoading,
      chainReady,
      chainError,
      tickerEvents,
      tipAndBuyCreator,
      followCreator,
      unfollowCreator,
      launchToken,
      refreshCreators,
      isTransacting,
    }}>
      {children}
    </KinoContext.Provider>
  );
}

export function useKino() {
  const ctx = useContext(KinoContext);
  if (!ctx) throw new Error('useKino must be used within KinoProvider');
  return ctx;
}

// Legacy alias so /live/page.tsx components still work without changes
export { useKino as useWallet };
