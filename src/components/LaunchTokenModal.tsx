"use client";

import React, { useState } from 'react';
import { X, Rocket } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useKino } from './KinoProvider';
import toast from 'react-hot-toast';

import { BACKEND_URL } from '../lib/config';

interface Props {
  open: boolean;
  onClose: () => void;
  onLaunched?: (tokenAddress: string) => void;
}

export default function LaunchTokenModal({ open, onClose, onLaunched }: Props) {
  const { launchToken, address, isTransacting } = useKino();
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');

  const handleLaunch = async () => {
    if (!name.trim() || !symbol.trim()) {
      toast.error('Name and symbol required');
      return;
    }
    const tokenAddr = await launchToken(name.trim(), symbol.trim().toUpperCase());
    if (tokenAddr && address) {
      try {
        await fetch(`${BACKEND_URL}/api/creators`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            wallet_address: address,
            token_address: tokenAddr,
            name: name.trim(),
            symbol: symbol.trim().toUpperCase(),
            chain: 'sepolia',
            bio: '',
          }),
        });
      } catch {
        toast.error('Token launched on-chain; backend sync failed');
      }
      onLaunched?.(tokenAddr);
      onClose();
      setName('');
      setSymbol('');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: 24,
          }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="glass-panel"
            style={{ padding: 32, maxWidth: 420, width: '100%' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
                <Rocket size={24} style={{ color: 'var(--accent-green)' }} />
                Deploy Channel
              </h2>
              <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>CHANNEL NAME</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Tribe Gaming"
                  style={{
                    width: '100%',
                    marginTop: 6,
                    padding: '12px 14px',
                    borderRadius: 8,
                    border: '1px solid var(--border-glass)',
                    background: 'rgba(0,0,0,0.5)',
                    color: '#fff',
                    fontSize: 15,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>TICKER ($)</label>
                <input
                  value={symbol}
                  onChange={e => setSymbol(e.target.value.toUpperCase().slice(0, 8))}
                  placeholder="TRIBE"
                  className="mono"
                  style={{
                    width: '100%',
                    marginTop: 6,
                    padding: '12px 14px',
                    borderRadius: 8,
                    border: '1px solid var(--border-glass)',
                    background: 'rgba(0,0,0,0.5)',
                    color: '#fff',
                    fontSize: 15,
                  }}
                />
              </div>
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleLaunch}
              disabled={isTransacting}
            >
              {isTransacting ? 'Deploying…' : 'Launch on Bonding Curve'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}