"use client";

import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useWallet } from './WalletProvider';
import { Contract, formatEther } from 'ethers';
import { CREATOR_FACTORY_ABI, CREATOR_FACTORY_ADDRESS } from '../utils/abi';
import { Loader2 } from 'lucide-react';

export default function PriceChart() {
  const { provider, currentTokenAddress, tokenPriceEth } = useWallet();
  const [data, setData] = useState<{name: string, price: number}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!provider || !currentTokenAddress) return;
      try {
        const factory = new Contract(CREATOR_FACTORY_ADDRESS, CREATOR_FACTORY_ABI, provider);
        // Look up to 10000 blocks in the past (simplified for Sepolia/Hardhat)
        const filter = factory.filters.TokensBought(currentTokenAddress);
        const events = await factory.queryFilter(filter, -10000);
        
        let chartData = events.map((e: any, index: number) => {
          const cost = Number(formatEther(e.args[3]));
          const amount = Number(formatEther(e.args[2]));
          // average price for this transaction
          const avgPrice = cost / amount;
          return {
            name: `Tx ${index + 1}`,
            price: Number(avgPrice.toFixed(6))
          };
        });

        // If no events, just show the current price as a flat line
        if (chartData.length === 0) {
          chartData = [
            { name: 'Launch', price: Number(tokenPriceEth) },
            { name: 'Current', price: Number(tokenPriceEth) }
          ];
        } else {
          // append current price
          chartData.push({ name: 'Current', price: Number(tokenPriceEth) });
        }

        setData(chartData);
      } catch (err) {
        console.error("Error fetching price history", err);
        // Fallback
        setData([
          { name: 'Launch', price: Number(tokenPriceEth) },
          { name: 'Current', price: Number(tokenPriceEth) }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [provider, currentTokenAddress, tokenPriceEth]);

  if (loading) {
    return <div className="h-48 flex items-center justify-center"><Loader2 className="w-8 h-8 text-kick-accent animate-spin" /></div>;
  }

  return (
    <div className="h-48 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#53fc18" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#53fc18" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="name" hide />
          <YAxis domain={['auto', 'auto']} hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#191b1f', borderColor: '#2d3136', borderRadius: '4px', fontSize: '12px' }}
            itemStyle={{ color: '#53fc18', fontWeight: 'bold' }}
            formatter={(value) => [`${value} ETH`, 'Price']}
            labelStyle={{ color: '#fff' }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke="#53fc18" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorPrice)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
