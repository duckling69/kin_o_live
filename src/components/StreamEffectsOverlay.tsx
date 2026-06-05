"use client";

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface TipEffect {
  id: string;
  icon: string;
  label: string;
  amount?: string;
  color: string;
}

interface Props {
  effects: TipEffect[];
  ttsEnabled?: boolean;
}

function speakTip(label: string, amount?: string) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const text = amount ? `${label} sent ${amount}` : label;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.05;
  u.pitch = 1.1;
  window.speechSynthesis.speak(u);
}

export default function StreamEffectsOverlay({ effects, ttsEnabled = true }: Props) {
  const [visible, setVisible] = useState<TipEffect[]>([]);

  useEffect(() => {
    if (effects.length === 0) return;
    const latest = effects[effects.length - 1];
    setVisible((v) => [...v.slice(-4), latest]);
    if (ttsEnabled) speakTip(latest.label, latest.amount);

    const timer = setTimeout(() => {
      setVisible((v) => v.filter((e) => e.id !== latest.id));
    }, 4200);
    return () => clearTimeout(timer);
  }, [effects, ttsEnabled]);

  return (
    <div
      className="stream-effects-overlay"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 20,
      }}
    >
      <AnimatePresence>
        {visible.map((fx, i) => (
          <motion.div
            key={fx.id}
            initial={{ opacity: 0, y: 80, x: `${20 + i * 15}%`, scale: 0.5 }}
            animate={{ opacity: 1, y: -40, scale: 1.2 }}
            exit={{ opacity: 0, y: -120, scale: 0.8 }}
            transition={{ duration: 2.8, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              bottom: '18%',
              left: `${15 + i * 18}%`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              filter: `drop-shadow(0 0 12px ${fx.color})`,
            }}
          >
            <span style={{ fontSize: 56 }}>{fx.icon}</span>
            <span
              style={{
                background: 'rgba(0,0,0,0.75)',
                border: `1px solid ${fx.color}`,
                padding: '6px 14px',
                borderRadius: 100,
                fontSize: 13,
                fontWeight: 700,
                color: '#fff',
              }}
            >
              {fx.label}
              {fx.amount ? ` · ${fx.amount} ETH` : ''}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}