"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useKino } from '../../components/KinoProvider';
import type { CreatorToken } from '../../components/KinoProvider';
import { Plus, Loader2, Send, LayoutGrid, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import BetaGate from '../../components/BetaGate';
import GatedStreamPlayer from '../../components/GatedStreamPlayer';
import CreatorStudio from '../../components/CreatorStudio';
import LaunchTokenModal from '../../components/LaunchTokenModal';
import VaultProgress from '../../components/VaultProgress';
import VaultSupportToast from '../../components/VaultSupportToast';
import SupportValueCard from '../../components/SupportValueCard';
import StreamEffectsOverlay, { type TipEffect } from '../../components/StreamEffectsOverlay';
import VaultMilestoneToast from '../../components/VaultMilestoneToast';
import BindAgentPanel from '../../components/BindAgentPanel';
import { TIP_SPLIT_LABEL, combinedVaultProgress } from '../../lib/vault';
import { saveStoredSupport } from '../../lib/vaultValuation';
import { BACKEND_URL, wsChatUrl } from '../../lib/config';

/* ─── CHAT COMPONENT (WEBSOCKET) ────────────────────────────── */
function LiveChat({
  roomId,
  onTipMessage,
}: {
  roomId: string;
  onTipMessage?: (msg: { content: string; displayName: string }) => void;
}) {
  const { address, isAuthenticated, login } = useKino();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!roomId) return;
    const ws = new WebSocket(wsChatUrl(roomId));
    wsRef.current = ws;
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        setMessages(prev => [...prev.slice(-99), msg]);
        if (msg.type === 'tip' && onTipMessage) onTipMessage(msg);
      } catch {}
    };
    return () => { ws.close(); wsRef.current = null; };
  }, [roomId, onTipMessage]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(() => {
    if (!input.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    if (!isAuthenticated) { login(); return; }

    wsRef.current.send(JSON.stringify({
      wallet: address || '0x0000',
      displayName: address ? `${address.slice(0, 6)}…${address.slice(-4)}` : 'anon',
      content: input.trim(),
      type: 'text'
    }));
    setInput('');
  }, [input, address, isAuthenticated, login]);

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border-glass)' }}>
        <span style={{ fontSize: 14, fontWeight: 700 }}>Live Chat</span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} ref={scrollRef}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, fontSize: 14, lineHeight: 1.5 }}>
            <span className="mono" style={{ fontWeight: 600, color: msg.type === 'tip' ? 'var(--accent-green)' : 'var(--text-muted)', flexShrink: 0 }}>{msg.displayName}</span>
            <span style={{ color: msg.type === 'tip' ? 'var(--accent-green)' : '#fff', fontWeight: msg.type === 'tip' ? 600 : 400 }}>{msg.content}</span>
          </div>
        ))}
      </div>
      <div style={{ padding: 12, borderTop: '1px solid var(--border-glass)' }}>
        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: '8px 12px', border: '1px solid #333' }}>
          <input
            style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: 14, outline: 'none' }}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder={isAuthenticated ? "Send a message…" : "Sign in to chat"}
            disabled={!isAuthenticated}
          />
          <button style={{ background: 'transparent', border: 'none', color: input.trim() ? 'var(--accent-green)' : '#555', cursor: 'pointer' }} onClick={sendMessage} disabled={!input.trim() || !isAuthenticated}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── SUPPORT PANEL (VAULT + TIPS) ───────────────────────────── */
function SupportPanel({
  creator,
  onTipEffect,
}: {
  creator: CreatorToken;
  onTipEffect?: (gift: { icon: string; name: string; tip: string; color: string }) => void;
}) {
  const { tipAndBuyCreator, isTransacting, isAuthenticated, login, address } = useKino();
  const [toastActive, setToastActive] = useState(false);
  const supplyWhole = Number(creator.totalSupply) || 0;
  const progress = combinedVaultProgress(supplyWhole, parseFloat(creator.vaultEth));

  const handleSupport = async (
    tipEth: string,
    tokensToBuy: number,
    gift: { icon: string; name: string; tip: string; color: string }
  ) => {
    if (!isAuthenticated) { login(); return; }
    setToastActive(true);
    try {
      await tipAndBuyCreator(creator.tokenAddress, tipEth, tokensToBuy);
      if (address) saveStoredSupport(creator.tokenAddress, address, parseFloat(tipEth), progress);
      onTipEffect?.(gift);
      const displayName = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : 'anon';
      await fetch(`${BACKEND_URL}/api/chat/${creator.tokenAddress}/tip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet: address,
          displayName,
          amount: tipEth,
          gift: `${gift.name} ${gift.icon}`,
        }),
      });
    } catch {
      setToastActive(false);
    }
  };

  return (
    <>
      <VaultSupportToast active={toastActive} onDone={() => setToastActive(false)} />
      <VaultMilestoneToast progressPercent={progress} />
      <SupportValueCard
        tokenAddress={creator.tokenAddress}
        wallet={address}
        vaultEth={creator.vaultEth}
        supplyWhole={supplyWhole}
      />
      <div className="glass-panel" style={{ padding: 24, marginTop: 16 }}>
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, marginBottom: 6 }}>Support Creator</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>{TIP_SPLIT_LABEL}</p>
        </div>

        {creator.isGraduated ? (
          <div style={{ padding: 16, background: 'rgba(255, 215, 0, 0.1)', border: '1px solid rgba(255, 215, 0, 0.3)', borderRadius: 12, textAlign: 'center' }}>
            <h4 style={{ color: '#FFD700', margin: 0, fontSize: 16 }}>Graduated</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 8 }}>
              Vault unlocked. Trade ${creator.symbol} inside kin-o — positions stay private.
            </p>
            {creator.priceEth !== '—' && (
              <p className="mono" style={{ marginTop: 12, color: 'var(--accent-green)', fontSize: 18 }}>
                {creator.priceEth} ETH
              </p>
            )}
          </div>
        ) : (
          <>
            <VaultProgress
              vaultEth={creator.vaultEth}
              supplyWhole={supplyWhole}
              isGraduated={false}
              size="md"
            />
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12, marginBottom: 20, lineHeight: 1.5 }}>
              Shares stay in your account until graduation — no external transfers. Curve price hidden; vault momentum only.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { id: 'star', icon: '⭐', name: 'Star', price: 'Tip only', shares: 0, tip: '0.001', color: '#fff' },
                { id: 'fire', icon: '🔥', name: 'Fire', price: 'Tip + vault', shares: 1, tip: '0.005', color: '#FF9500' },
                { id: 'gem', icon: '💎', name: 'Diamond', price: 'Tip + vault', shares: 5, tip: '0.01', color: '#00C7BE' },
                { id: 'rocket', icon: '🚀', name: 'Rocket', price: 'Tip + vault', shares: 25, tip: '0.05', color: '#AF52DE' },
              ].map((gift) => (
                <motion.button
                  key={gift.id}
                  className="support-commit-btn"
                  whileHover={{ scale: 1.02, borderColor: gift.color }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSupport(gift.tip, gift.shares, gift)}
                  disabled={isTransacting || toastActive}
                  style={{
                    background: 'rgba(0,0,0,0.5)',
                    border: '1px solid var(--border-glass)',
                    padding: 16,
                    borderRadius: 12,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 28 }}>{gift.icon}</span>
                  <span style={{ color: '#fff', fontSize: 14, fontWeight: 700 }}>{gift.name}</span>
                  <span className="mono" style={{ color: 'var(--text-muted)', fontSize: 11 }}>{gift.price}</span>
                </motion.button>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

/* ─── SPARKLINE ────────────────────────────────────────────── */
const Sparkline = () => (
  <svg width="60" height="20" viewBox="0 0 60 20" style={{ overflow: 'visible' }}>
    <path d="M0 20 Q 15 20, 30 10 T 60 0" fill="none" stroke="var(--accent-green)" strokeWidth="2" />
    <circle cx="60" cy="0" r="3" fill="var(--accent-green)" />
  </svg>
);

/* ─── DASHBOARD GRID (DIRECTORY) ────────────────────────────────── */
function DashboardGrid({ creators, loading }: { creators: CreatorToken[]; loading?: boolean }) {
  return (
    <div style={{ padding: '40px 60px' }}>
      {loading && creators.length === 0 && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent-green)' }} />
        </div>
      )}
      {!loading && creators.length === 0 && (
        <div className="glass-panel" style={{ padding: 40, textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
          <p style={{ color: 'var(--text-muted)' }}>No live channels on Sepolia yet. Deploy yours to get started.</p>
        </div>
      )}
      
      {/* Top Bar: Search & Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '12px 20px', borderRadius: 100, width: 400, border: '1px solid var(--border-glass)' }}>
          <Search size={18} style={{ color: 'var(--text-muted)', marginRight: 12 }} />
          <input placeholder="Search creators, tokens..." style={{ background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 15, width: '100%' }} />
        </div>
        
        <div style={{ display: 'flex', gap: 12 }}>
          {['Live Now', 'Rising', 'Graduated', 'Gaming'].map((tag, i) => (
            <button key={i} style={{ background: i === 0 ? 'rgba(204,255,0,0.1)' : 'transparent', color: i === 0 ? 'var(--accent-green)' : 'var(--text-muted)', border: `1px solid ${i===0 ? 'var(--accent-green)' : 'var(--border-glass)'}`, padding: '8px 20px', borderRadius: 100, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 32 }}>
        {creators.map((c) => {
          const supplyWhole = Number(c.totalSupply) || 0;
          return (
            <Link key={c.tokenAddress} href={`/live?token=${c.tokenAddress}`} style={{ textDecoration: 'none' }}>
              <motion.div whileHover={{ y: -6, borderColor: 'rgba(255,255,255,0.2)' }} className="glass-panel" style={{ overflow: 'hidden', cursor: 'pointer' }}>
                <div style={{ width: '100%', aspectRatio: '16/9', position: 'relative', background: '#111' }}>
                  <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${c.tokenAddress}&backgroundColor=111111`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                  <div style={{ position: 'absolute', top: 16, left: 16 }} className="live-badge">LIVE</div>
                  {c.isGraduated && (
                    <div style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,215,0,0.2)', border: '1px solid rgba(255,215,0,0.4)', padding: '4px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700, color: '#FFD700' }}>
                      GRADUATED
                    </div>
                  )}
                </div>

                <div style={{ padding: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <h3 style={{ fontSize: 18, marginBottom: 4 }}>{c.name}</h3>
                      <span className="mono" style={{ fontSize: 13, color: 'var(--text-muted)' }}>${c.symbol}</span>
                    </div>
                    {!c.isGraduated ? (
                      <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>Vault {c.vaultEth} ETH</span>
                    ) : (
                      <div style={{ textAlign: 'right' }}>
                        <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-green)' }}>{c.priceEth} ETH</div>
                        <Sparkline />
                      </div>
                    )}
                  </div>
                  <VaultProgress vaultEth={c.vaultEth} supplyWhole={supplyWhole} isGraduated={c.isGraduated} size="sm" showAmount={!c.isGraduated} />
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/* ─── MAIN LIVE PAGE INNER ──────────────────────────────────── */
function LivePageInner() {
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get('token');
  const actionCreate = searchParams.get('action') === 'create';
  const {
    creators,
    creatorsLoading,
    chainReady,
    chainError,
    isAuthenticated,
    login,
    logout,
    address,
    isTransacting,
    refreshCreators,
  } = useKino();
  
  const [agentOpen, setAgentOpen] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(actionCreate);
  const [tipEffects, setTipEffects] = useState<TipEffect[]>([]);
  const [ttsOn, setTtsOn] = useState(true);

  const selectedCreator = tokenParam ? creators.find(c => c.tokenAddress.toLowerCase() === tokenParam.toLowerCase()) : null;
  const isMyChannel = selectedCreator?.creatorAddress.toLowerCase() === address?.toLowerCase();
  const streamMilestone = selectedCreator?.vaultMilestone ?? 0;

  const pushTipEffect = useCallback(
    (gift: { icon: string; name: string; tip: string; color: string }) => {
      setTipEffects((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          icon: gift.icon,
          label: gift.name,
          amount: gift.tip,
          color: gift.color,
        },
      ]);
    },
    []
  );

  const onChatTip = useCallback(
    (msg: { content: string; displayName: string }) => {
      const icon = msg.content.includes('🚀') ? '🚀' : msg.content.includes('💎') ? '💎' : msg.content.includes('🔥') ? '🔥' : '⭐';
      setTipEffects((prev) => [
        ...prev,
        {
          id: `chat-${Date.now()}`,
          icon,
          label: msg.displayName,
          color: 'var(--accent-green)',
        },
      ]);
    },
    []
  );

  const tokenNotFound =
    !!tokenParam && chainReady && !creatorsLoading && !selectedCreator;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      
      {/* Sidebar Navigation */}
      <div style={{ width: 260, borderRight: '1px solid var(--border-glass)', display: 'flex', flexDirection: 'column', background: 'var(--bg-obsidian)' }}>
        <div style={{ padding: '32px 24px', marginBottom: 16 }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
            <div style={{ width: 28, height: 28, background: 'var(--accent-green)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              <div style={{ width: 12, height: 12, border: '2px solid #000', borderRadius: '50%' }} />
            </div>
            <span style={{ fontSize: 24, fontWeight: 900, color: '#fff', letterSpacing: '-0.04em' }}>kin-o</span>
          </Link>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 16px', flex: 1 }}>
          <Link href="/live" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', borderRadius: 12, color: !tokenParam ? '#000' : 'var(--text-muted)', background: !tokenParam ? 'var(--accent-green)' : 'transparent', textDecoration: 'none', fontWeight: 600, fontSize: 15 }}>
            <LayoutGrid size={18} /> Discover
          </Link>
          {isAuthenticated && (
            <button
              onClick={() => setLaunchOpen(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', borderRadius: 12, color: 'var(--text-muted)', background: 'transparent', border: '1px solid var(--border-glass)', cursor: 'pointer', fontWeight: 600, fontSize: 15 }}
            >
              <Plus size={18} /> Deploy Channel
            </button>
          )}
        </nav>

        <div style={{ padding: 24, borderTop: '1px solid var(--border-glass)' }}>
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(204,255,0,0.2)', border: '1px solid var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="mono" style={{ fontSize: 10, color: 'var(--accent-green)' }}>0x</span>
                </div>
                <div>
                  <div className="mono" style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{address ? `${address.slice(0,6)}…${address.slice(-4)}` : ''}</div>
                  <button onClick={logout} style={{ fontSize: 12, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}>Disconnect</button>
                </div>
              </div>
            </div>
          ) : (
            <button onClick={login} className="btn btn-primary" style={{ width: '100%' }}>Sign in to support</button>
          )}
        </div>
      </div>

      {/* Main Area */}
      <div style={{ flex: 1, position: 'relative', overflowY: 'auto', background: 'radial-gradient(circle at top right, rgba(204,255,0,0.03) 0%, rgba(10,10,10,1) 100%)' }}>
        {chainError && (
          <div className="live-chain-banner">
            {chainError}
            <button
              type="button"
              className="btn btn-outline"
              style={{ marginLeft: 12, padding: '6px 12px', fontSize: 12 }}
              onClick={() => refreshCreators()}
            >
              Retry
            </button>
          </div>
        )}
        {tokenNotFound ? (
          <div className="glass-panel live-channel-missing">
            <h2>Channel not found</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: 12, lineHeight: 1.6 }}>
              No creator token matches <span className="mono">{tokenParam?.slice(0, 10)}…</span> on Sepolia.
              Deploy a channel or pick one from Discover.
            </p>
            <Link href="/live" className="btn btn-primary" style={{ display: 'inline-block', marginTop: 24 }}>
              Back to Discover
            </Link>
          </div>
        ) : !selectedCreator ? (
          <DashboardGrid creators={creators} loading={creatorsLoading} />
        ) : (
          <div style={{ display: 'flex', height: '100%', padding: 24, gap: 24 }}>
            {/* Stream View (Left 70%) */}
            <div style={{ flex: '7', display: 'flex', flexDirection: 'column', gap: 24 }}>
              
              {/* Creator Info Top Bar */}
              <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${selectedCreator.tokenAddress}&backgroundColor=111111`} style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid var(--border-glass)' }} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                      <h2 style={{ fontSize: 24 }}>{selectedCreator.name}</h2>
                      <div className="live-badge">LIVE</div>
                    </div>
                    <div className="mono" style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                      ${selectedCreator.symbol} • {Number(selectedCreator.totalSupply)} Holders
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', minWidth: 140 }}>
                  {selectedCreator.isGraduated ? (
                    <>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>PRICE</div>
                      <div className="mono" style={{ fontSize: 24, color: 'var(--accent-green)', fontWeight: 700 }}>
                        {selectedCreator.priceEth} ETH
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>VAULT MILESTONE</div>
                      <div className="mono" style={{ fontSize: 24, color: 'var(--accent-green)', fontWeight: 700 }}>
                        {streamMilestone}%
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Video Player */}
              <div style={{ width: '100%', background: '#000', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border-glass)', aspectRatio: '16/9', position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                <GatedStreamPlayer creator={selectedCreator} isOwner={!!isMyChannel} />
                <StreamEffectsOverlay effects={tipEffects} ttsEnabled={ttsOn} />
                <button
                  type="button"
                  onClick={() => setTtsOn((v) => !v)}
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    zIndex: 25,
                    fontSize: 11,
                    padding: '6px 12px',
                    borderRadius: 100,
                    border: '1px solid var(--border-glass)',
                    background: 'rgba(0,0,0,0.6)',
                    color: ttsOn ? 'var(--accent-green)' : 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  TTS {ttsOn ? 'ON' : 'OFF'}
                </button>
              </div>

            </div>

            {/* Right Sidebar 30% (Chat & Economics) */}
            <div style={{ flex: '3', display: 'flex', flexDirection: 'column', gap: 24 }}>
              {isMyChannel && address && <CreatorStudio creator={selectedCreator} walletAddress={address} />}
              <SupportPanel creator={selectedCreator} onTipEffect={pushTipEffect} />
              <LiveChat roomId={selectedCreator.tokenAddress} onTipMessage={onChatTip} />
            </div>

            {/* Floating Bind Agent Pill */}
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setAgentOpen(true)}
              style={{ position: 'fixed', bottom: 32, right: 32, background: 'rgba(10,10,10,0.8)', backdropFilter: 'blur(10px)', border: '1px solid var(--accent-green)', borderRadius: 100, padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', boxShadow: '0 8px 32px rgba(204,255,0,0.15)', zIndex: 50 }}
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-green)', animation: 'pulse-green 2s infinite' }} />
              <span style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>Agent Active — {isMyChannel ? 'Looking for Sponsors' : 'Propose Deal'}</span>
            </motion.button>

            <BindAgentPanel
              isOpen={agentOpen}
              onClose={() => setAgentOpen(false)}
              creator={selectedCreator}
              isCreator={!!isMyChannel}
            />
            <LaunchTokenModal
              open={launchOpen}
              onClose={() => setLaunchOpen(false)}
              onLaunched={(addr) => { window.location.href = `/live?token=${addr}`; }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function LivePage() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} /></div>}>
      <BetaGate>
        <LivePageInner />
      </BetaGate>
    </Suspense>
  );
}
