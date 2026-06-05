"use client";

import React from 'react';
import { useWallet } from './WalletProvider';
import { Wallet } from 'lucide-react';

export default function Navbar() {
  const { address, isConnecting, connectWallet, balance, tokenSymbol } = useWallet();

  return (
    <nav className="h-16 border-b border-kick-border bg-kick-surface flex items-center justify-between px-6 z-10 sticky top-0">
      <div className="flex items-center gap-2">
        <span className="text-kick-accent font-black text-2xl tracking-tighter">kin-o.live</span>
        <span className="text-kick-bg bg-kick-accent px-2 py-0.5 rounded text-xs font-bold uppercase tracking-widest">Web3</span>
      </div>
      <div className="flex items-center gap-4">
        {address ? (
          <div className="flex items-center gap-4">
            <div className="text-xs font-bold text-kick-text-muted bg-kick-bg px-3 py-1.5 rounded border border-kick-border">
              {balance} <span className="text-kick-accent">{tokenSymbol}</span>
            </div>
            <div className="px-4 py-2 bg-kick-border text-white font-bold rounded text-sm shadow-inner flex items-center gap-2">
              <Wallet className="w-4 h-4 text-kick-accent" />
              {address.slice(0,6)}...{address.slice(-4)}
            </div>
          </div>
        ) : (
          <button 
            onClick={connectWallet}
            disabled={isConnecting}
            className="px-4 py-2 bg-kick-accent hover:bg-kick-accent-hover text-black font-bold rounded transition-all duration-200 shadow-glow hover:scale-105 text-sm disabled:opacity-50 disabled:scale-100 flex items-center gap-2"
          >
            <Wallet className="w-4 h-4" />
            {isConnecting ? 'Connecting...' : 'Connect Wallet'}
          </button>
        )}
      </div>
    </nav>
  );
}
