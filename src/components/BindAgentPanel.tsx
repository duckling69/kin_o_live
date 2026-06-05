"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useKino } from './KinoProvider';
import type { CreatorToken } from './KinoProvider';

import { BACKEND_URL } from '../lib/config';

export interface BindDeal {
  id: string;
  tokenAddress: string;
  creatorWallet: string;
  sponsorWallet: string;
  title: string;
  rateEth: string;
  durationHours: number;
  status: string;
  vaultShareBps: number;
  txHash?: string;
  agentNote?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  creator: CreatorToken;
  isCreator: boolean;
}

export default function BindAgentPanel({ isOpen, onClose, creator, isCreator }: Props) {
  const { address, tipAndBuyCreator, isTransacting, login, isAuthenticated } = useKino();
  const [deals, setDeals] = useState<BindDeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [rateEth, setRateEth] = useState('0.05');
  const [title, setTitle] = useState('Live stream sponsorship');
  const [counterMsg, setCounterMsg] = useState('');

  const fetchDeals = useCallback(async () => {
    if (!creator.tokenAddress) return;
    try {
      const q = address ? `?wallet=${address}` : '';
      const res = await fetch(`${BACKEND_URL}/api/bind/deals/${creator.tokenAddress}${q}`);
      if (res.ok) {
        const data = await res.json();
        setDeals(data.deals || []);
      }
    } catch {}
  }, [creator.tokenAddress, address]);

  useEffect(() => {
    if (isOpen) fetchDeals();
  }, [isOpen, fetchDeals]);

  const proposeDeal = async () => {
    if (!isAuthenticated || !address) {
      login();
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/bind/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenAddress: creator.tokenAddress,
          creatorWallet: creator.creatorAddress,
          sponsorWallet: address,
          title,
          rateEth,
          durationHours: 2,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Deal proposed — Bind Agent is negotiating');
      fetchDeals();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to propose');
    } finally {
      setLoading(false);
    }
  };

  const acceptDeal = async (dealId: string) => {
    if (!address) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/bind/deals/${dealId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress: address }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Deal accepted');
      fetchDeals();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Accept failed');
    } finally {
      setLoading(false);
    }
  };

  const settleDeal = async (deal: BindDeal) => {
    if (!address) return;
    const totalEth = (parseFloat(deal.rateEth) * deal.durationHours).toFixed(4);
    setLoading(true);
    try {
      await tipAndBuyCreator(creator.tokenAddress, totalEth, 0);
      const res = await fetch(`${BACKEND_URL}/api/bind/deals/${deal.id}/settle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress: address, txHash: 'sepolia-confirmed' }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      toast.success(`Settled ${totalEth} ETH on Sepolia (80% creator / 20% vault)`);
      fetchDeals();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Settlement failed');
    } finally {
      setLoading(false);
    }
  };

  const negotiate = async (dealId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/bind/negotiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dealId,
          message: counterMsg || 'Can we adjust rate for 2h live placement?',
          role: isCreator ? 'creator' : 'sponsor',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Bind Agent replied');
      setCounterMsg('');
      fetchDeals();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Negotiation failed');
    } finally {
      setLoading(false);
    }
  };

  const activeDeal = deals.find((d) => d.status === 'accepted' || d.status === 'proposed' || d.status === 'negotiating');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            width: 400,
            background: 'var(--bg-obsidian)',
            borderLeft: '1px solid var(--border-glass)',
            zIndex: 1000,
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Bot size={26} style={{ color: 'var(--accent-green)' }} />
              Bind Agent
            </h2>
            <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 24, cursor: 'pointer' }}>
              ×
            </button>
          </div>

          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
            Live deals on <span className="mono">Sepolia</span>. Agent negotiates terms; settlement uses your wallet via the creator factory (80/20 tip split).
          </p>

          {isCreator ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
              {activeDeal ? (
                <div className="glass-panel" style={{ padding: 20 }}>
                  <div className="live-badge" style={{ display: 'inline-block', marginBottom: 12 }}>
                    {activeDeal.status.toUpperCase()}
                  </div>
                  <h3 style={{ fontSize: 17, marginBottom: 8 }}>{activeDeal.title}</h3>
                  <p className="mono" style={{ color: 'var(--accent-green)', fontWeight: 700, marginBottom: 12 }}>
                    {activeDeal.rateEth} ETH / hr · {activeDeal.durationHours}h
                  </p>
                  {activeDeal.agentNote && (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.5 }}>{activeDeal.agentNote}</p>
                  )}
                  {activeDeal.status === 'proposed' || activeDeal.status === 'negotiating' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <input
                        value={counterMsg}
                        onChange={(e) => setCounterMsg(e.target.value)}
                        placeholder="Counter message…"
                        style={{ padding: 12, borderRadius: 8, border: '1px solid #333', background: '#111', color: '#fff' }}
                      />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" className="btn btn-primary" style={{ flex: 1 }} disabled={loading} onClick={() => acceptDeal(activeDeal.id)}>
                          Accept
                        </button>
                        <button type="button" className="btn btn-outline" style={{ flex: 1 }} disabled={loading} onClick={() => negotiate(activeDeal.id)}>
                          Counter
                        </button>
                      </div>
                    </div>
                  ) : activeDeal.status === 'accepted' ? (
                    <p style={{ fontSize: 12, color: 'var(--accent-green)' }}>Waiting for sponsor on-chain settlement…</p>
                  ) : null}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Bind Agent is scouting sponsors for your live stream…</p>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Deal title"
                style={{ padding: 12, borderRadius: 8, border: '1px solid #333', background: '#111', color: '#fff' }}
              />
              <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>RATE (ETH / HR)</label>
              <input
                className="mono"
                value={rateEth}
                onChange={(e) => setRateEth(e.target.value)}
                style={{ padding: 12, borderRadius: 8, border: '1px solid #333', background: '#111', color: '#fff' }}
              />
              <button type="button" className="btn btn-primary" style={{ width: '100%' }} disabled={loading || isTransacting} onClick={proposeDeal}>
                {loading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Propose Deal'}
              </button>
              {deals
                .filter((d) => d.sponsorWallet === address?.toLowerCase() && d.status === 'accepted')
                .map((d) => (
                  <div key={d.id} className="glass-panel" style={{ padding: 16, marginTop: 8 }}>
                    <p style={{ fontSize: 14, marginBottom: 8 }}>{d.title} — ready to settle</p>
                    <button type="button" className="btn btn-primary" style={{ width: '100%' }} disabled={loading || isTransacting} onClick={() => settleDeal(d)}>
                      Settle on Sepolia
                    </button>
                  </div>
                ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}