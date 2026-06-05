"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Lock, Loader2 } from 'lucide-react';
import Hls from 'hls.js';
import type { CreatorToken } from './KinoProvider';
import VaultProgress from './VaultProgress';

import { BACKEND_URL, STREAM_URL } from '../lib/config';

interface GateConfig {
  isPrivate: boolean;
  minBalance: number;
  hasAccess: boolean;
}

interface Props {
  creator: CreatorToken;
  isOwner: boolean;
}

function HlsVideo({ streamKey, blurred }: { streamKey: string; blurred: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const src = `${STREAM_URL}/${streamKey}.m3u8`;
    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
      return () => hls.destroy();
    }
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.addEventListener('loadedmetadata', () => video.play().catch(() => {}));
    }
  }, [streamKey]);

  return (
    <video
      ref={videoRef}
      controls
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        filter: blurred ? 'blur(24px)' : 'none',
        transition: 'filter 300ms ease',
      }}
    />
  );
}

export default function GatedStreamPlayer({ creator, isOwner }: Props) {
  const [gate, setGate] = useState<GateConfig>({ isPrivate: false, minBalance: 1, hasAccess: true });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const balance = parseFloat(creator.userBalance) || 0;
    const wallet = ''; // gate-check uses balance from client
    const params = new URLSearchParams({ balance: String(balance) });
    fetch(`${BACKEND_URL}/api/creators/${creator.tokenAddress}/gate-check?${params}`)
      .then(r => r.json())
      .then(data => setGate({
        isPrivate: data.isPrivate,
        minBalance: data.minBalance ?? 1,
        hasAccess: isOwner || data.hasAccess,
      }))
      .catch(() => setGate({ isPrivate: false, minBalance: 1, hasAccess: true }))
      .finally(() => setLoading(false));
  }, [creator.tokenAddress, creator.userBalance, isOwner]);

  const showBlur = gate.isPrivate && !gate.hasAccess && !isOwner;

  if (loading) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent-green)' }} />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#000' }}>
      <HlsVideo streamKey={creator.tokenAddress} blurred={showBlur} />

      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px 16px', background: 'linear-gradient(transparent, rgba(0,0,0,0.9))', pointerEvents: 'none' }}>
        <VaultProgress
          vaultEth={creator.vaultEth}
          supplyWhole={Number(creator.totalSupply) || 0}
          isGraduated={creator.isGraduated}
          size="sm"
        />
      </div>

      {showBlur && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(2px)',
          }}
        >
          <Lock size={40} style={{ color: 'var(--accent-green)', marginBottom: 16 }} />
          <h3 style={{ color: '#fff', marginBottom: 8 }}>Token-Gated Stream</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20, textAlign: 'center', maxWidth: 280 }}>
            Hold at least {gate.minBalance} ${creator.symbol} to unlock this broadcast.
          </p>
          <p className="mono" style={{ fontSize: 12, color: 'var(--accent-green)', pointerEvents: 'auto' }}>
            Use the support panel to buy shares →
          </p>
        </div>
      )}
    </div>
  );
}