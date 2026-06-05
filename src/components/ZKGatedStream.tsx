"use client";

import React, { useState } from 'react';
import { Lock, Unlock, ShieldCheck, ShieldAlert, Loader2 } from 'lucide-react';
import { useWallet } from './WalletProvider';
import toast from 'react-hot-toast';

interface Props {
  creatorName: string;
  tokenSymbol: string;
  requiredBalance: number;
}

export default function TokenGatedStream({ creatorName, tokenSymbol, requiredBalance }: Props) {
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'failed'>('idle');
  const { address, balance, refreshTokenData } = useWallet();

  const handleUnlock = async () => {
    if (!address) {
      toast.error("Please connect your wallet first.");
      return;
    }
    
    setStatus('verifying');
    
    // Fetch the absolute latest balance to ensure we have the most up-to-date state
    await refreshTokenData();
    
    if (balance >= requiredBalance) {
      setStatus('success');
    } else {
      setStatus('failed');
    }
  };

  const reset = () => setStatus('idle');

  if (status === 'success') {
    return (
      <div className="flex flex-col h-full bg-black overflow-hidden relative shadow-[0_0_30px_rgba(83,252,24,0.2)]">
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-kick-accent">
          <ShieldCheck className="text-kick-accent w-4 h-4" />
          <span className="text-xs font-bold text-kick-accent uppercase tracking-widest">Access Granted</span>
        </div>
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-red-600/80 backdrop-blur-md px-3 py-1.5 rounded text-white text-xs font-bold uppercase animate-pulse">
          Live VIP
        </div>
        <div className="flex-1 flex items-center justify-center bg-zinc-900 relative">
          <div className="text-center space-y-4">
             <Unlock className="w-16 h-16 text-kick-accent mx-auto mb-4 drop-shadow-[0_0_15px_rgba(83,252,24,0.5)]" />
             <h2 className="text-2xl font-black text-white">{creatorName}'s VIP Lounge</h2>
             <p className="text-kick-text-muted max-w-sm mx-auto text-sm">Welcome to the inner circle. Your token balance has been verified on-chain.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full items-center justify-center bg-kick-surface overflow-hidden p-8 text-center relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-kick-surface via-kick-accent to-kick-surface opacity-30"></div>
      
      {status === 'idle' && (
        <>
          <div className="w-20 h-20 rounded-full bg-black/50 border border-kick-border flex items-center justify-center mb-6">
            <Lock className="w-8 h-8 text-kick-text-muted" />
          </div>
          <h2 className="text-2xl font-black text-white mb-2">Private VIP Stream</h2>
          <p className="text-kick-text-muted text-sm max-w-md mb-8">
            Access to this broadcast requires holding at least <span className="text-kick-accent font-bold">{requiredBalance} {tokenSymbol}</span>.
          </p>
          
          <button 
            onClick={handleUnlock}
            className="px-8 py-3 bg-kick-border hover:bg-kick-border/80 border border-kick-border hover:border-kick-accent/50 text-white font-bold rounded transition-all duration-300 flex items-center gap-3"
          >
            <ShieldCheck className="w-5 h-5 text-kick-accent" />
            Verify Token Balance
          </button>
        </>
      )}

      {status === 'verifying' && (
        <div className="space-y-6 flex flex-col items-center">
          <div className="relative">
             <Loader2 className="w-12 h-12 text-kick-accent animate-spin" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white uppercase tracking-widest">
              Verifying On-Chain...
            </h3>
            <p className="text-xs font-mono text-kick-accent max-w-xs opacity-80">
              Querying smart contract for {tokenSymbol} balance
            </p>
          </div>
        </div>
      )}

      {status === 'failed' && (
        <div className="space-y-6 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-red-900/30 border border-red-500/50 flex items-center justify-center mb-2">
            <ShieldAlert className="w-10 h-10 text-red-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white uppercase">Verification Failed</h3>
            <p className="text-sm text-kick-text-muted max-w-sm">
              Your local wallet does not hold the required <span className="text-white font-bold">{requiredBalance} {tokenSymbol}</span> tokens.
            </p>
          </div>
          <button 
            onClick={reset}
            className="px-6 py-2 bg-kick-border hover:bg-kick-border/80 text-white font-bold rounded transition-all"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
