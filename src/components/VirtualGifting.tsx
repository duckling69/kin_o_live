"use client";

import React from 'react';
import { useWallet } from './WalletProvider';

const GIFTS = [
  { name: 'Rose', ethPrice: '0.001', icon: '🌹' },
  { name: 'Rocketship', ethPrice: '0.005', icon: '🚀' },
  { name: 'Diamond', ethPrice: '0.01', icon: '💎' },
  { name: 'Crown', ethPrice: '0.05', icon: '👑' },
  { name: 'Trophy', ethPrice: '0.1', icon: '🏆' },
  { name: 'Aura Blast', ethPrice: '0.25', icon: '✨' },
];

export default function VirtualGifting() {
  const { tipCreator, isTransacting } = useWallet();

  return (
    <div className="grid grid-cols-3 gap-2">
      {GIFTS.map((gift) => (
        <button
          key={gift.name}
          disabled={isTransacting}
          onClick={() => tipCreator(gift.ethPrice)}
          className="bg-black border border-kick-border hover:border-kick-accent/50 rounded flex flex-col items-center justify-center p-3 transition-colors disabled:opacity-50"
        >
          <div className="text-3xl mb-1">{gift.icon}</div>
          <div className="text-[10px] font-bold text-white uppercase">{gift.name}</div>
          <div className="text-[10px] text-kick-accent font-mono">{gift.ethPrice} ETH</div>
        </button>
      ))}
    </div>
  );
}
