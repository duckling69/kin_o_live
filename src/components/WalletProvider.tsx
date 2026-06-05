"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserProvider, Contract, formatEther, parseEther } from 'ethers';
import toast from 'react-hot-toast';
import { CREATOR_FACTORY_ABI, CREATOR_FACTORY_ADDRESS, CREATOR_TOKEN_ABI } from '../utils/abi';

interface WalletContextType {
  address: string | null;
  balance: number; // Token balance
  ethBalance: string;
  currentTokenAddress: string | null;
  creatorAddress: string | null;
  tokenSymbol: string;
  tokenPriceEth: string;
  connectWallet: () => Promise<void>;
  buyTokens: (amount: number) => Promise<void>;
  tipCreator: (amountEth: string) => Promise<void>;
  isConnecting: boolean;
  isTransacting: boolean;
  refreshTokenData: () => Promise<void>;
  provider: BrowserProvider | null;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [ethBalance, setEthBalance] = useState<string>("0");
  const [currentTokenAddress, setCurrentTokenAddress] = useState<string | null>(null);
  const [creatorAddress, setCreatorAddress] = useState<string | null>(null);
  const [tokenSymbol, setTokenSymbol] = useState<string>("TOKEN");
  const [tokenPriceEth, setTokenPriceEth] = useState<string>("0.0001");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isTransacting, setIsTransacting] = useState(false);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      setProvider(new BrowserProvider((window as any).ethereum));
    }
  }, []);

  const refreshTokenData = async () => {
    if (!provider) return;
    try {
      // Get the first token launched from the factory
      const factory = new Contract(CREATOR_FACTORY_ADDRESS, CREATOR_FACTORY_ABI, provider);
      let tokenAddress;
      try {
        tokenAddress = await factory.allTokens(0);
        setCurrentTokenAddress(tokenAddress);
      } catch (e) {
        console.log("No tokens launched yet or wrong network.");
        return;
      }

      const tokenContract = new Contract(tokenAddress, CREATOR_TOKEN_ABI, provider);
      
      const symbol = await tokenContract.symbol();
      setTokenSymbol(symbol);

      const totalSupply = await tokenContract.totalSupply();
      
      const creatorData = await factory.creators(tokenAddress);
      setCreatorAddress(creatorData.creatorAddress);

      // Calculate price for buying 1 token (1e18 wei)
      const { cost } = await factory.calculateBuyCost(totalSupply, parseEther("1"));
      setTokenPriceEth(Number(formatEther(cost)).toFixed(6));

      if (address) {
        const bal = await tokenContract.balanceOf(address);
        setBalance(Number(formatEther(bal)));
        
        const ethBal = await provider.getBalance(address);
        setEthBalance(Number(formatEther(ethBal)).toFixed(4));
      }
    } catch (err) {
      console.log("Could not fetch token data.", err);
    }
  };

  useEffect(() => {
    if (provider) {
      refreshTokenData();
      const interval = setInterval(refreshTokenData, 15000);
      return () => clearInterval(interval);
    }
  }, [provider, address]);

  const connectWallet = async () => {
    if (!provider) {
      toast.error('MetaMask is not installed!');
      return;
    }
    
    setIsConnecting(true);
    try {
      const accounts = await provider.send("eth_requestAccounts", []);
      setAddress(accounts[0]);
      
      toast.success('Wallet Connected!');
    } catch (err: any) {
      toast.error('Failed to connect wallet');
      console.error(err);
    } finally {
      setIsConnecting(false);
    }
  };

  const buyTokens = async (amount: number) => {
    if (!provider || !address || !currentTokenAddress) {
      toast.error("Not connected or no token exists.");
      return;
    }
    setIsTransacting(true);
    
    try {
      const signer = await provider.getSigner();
      const factory = new Contract(CREATOR_FACTORY_ADDRESS, CREATOR_FACTORY_ABI, signer);
      const token = new Contract(currentTokenAddress, CREATOR_TOKEN_ABI, provider);
      
      const buyAmount = parseEther(amount.toString());
      const currentSupply = await token.totalSupply();
      const { cost, fee } = await factory.calculateBuyCost(currentSupply, buyAmount);
      const totalRequired = cost + fee;
      
      toast.loading('Confirm transaction in MetaMask...', { id: 'tx' });
      
      const tx = await factory.buy(currentTokenAddress, buyAmount, { value: totalRequired });
      
      toast.loading('Transaction pending...', { id: 'tx' });
      await tx.wait();
      
      toast.success(`Successfully bought ${amount} ${tokenSymbol}!`, { id: 'tx' });
      await refreshTokenData();
      
    } catch (err: any) {
      console.error(err);
      if (err.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected by user', { id: 'tx' });
      } else {
        toast.error('Transaction failed. Make sure you are on Sepolia.', { id: 'tx' });
      }
    } finally {
      setIsTransacting(false);
    }
  };

  const tipCreator = async (amountEth: string) => {
    if (!provider || !address || !creatorAddress) {
      toast.error("Not connected or creator address unknown.");
      return;
    }
    setIsTransacting(true);
    try {
      const signer = await provider.getSigner();
      toast.loading('Confirm tip in MetaMask...', { id: 'tip' });
      const tx = await signer.sendTransaction({
        to: creatorAddress,
        value: parseEther(amountEth)
      });
      toast.loading('Tip transaction pending...', { id: 'tip' });
      await tx.wait();
      toast.success(`Tipped ${amountEth} ETH!`, { id: 'tip' });
      await refreshTokenData();
    } catch (err: any) {
      console.error(err);
      toast.error('Tip failed', { id: 'tip' });
    } finally {
      setIsTransacting(false);
    }
  };

  return (
    <WalletContext.Provider value={{ address, balance, ethBalance, currentTokenAddress, creatorAddress, tokenSymbol, tokenPriceEth, connectWallet, buyTokens, tipCreator, isConnecting, isTransacting, refreshTokenData, provider }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
