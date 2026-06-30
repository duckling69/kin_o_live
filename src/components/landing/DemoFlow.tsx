"use client";

import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

/* ─── Mock Stream Screen ────────────────────────────────────── */
function MockStreamScreen() {
  const [msgs, setMsgs] = useState<{ name: string; msg: string; id: number }[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (!inView) return;
    const chat = [
      { name: 'alex_v', msg: 'this stream is insane 🔥' },
      { name: 'maya.eth', msg: 'just backed 0.05 ETH — vault moving!' },
      { name: 'cryptokid', msg: 'LFG graduation soon' },
      { name: 'jade_w', msg: 'early supporters eating good' },
      { name: 'streamer_fan', msg: 'chat is on fire tonight' },
    ];
    let i = 0;
    const id = setInterval(() => {
      if (i < chat.length) {
        setMsgs((prev) => [...prev.slice(-3), { ...chat[i], id: Date.now() }]);
        i++;
      } else {
        i = 0;
        setMsgs([]);
      }
    }, 1400);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div ref={ref} className="l-demo-visual">
      <div className="l-demo-screen-bar">
        <div className="l-demo-screen-dot" />
        <div className="l-demo-screen-dot" />
        <div className="l-demo-screen-dot" />
        <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--l-text3)', fontFamily: 'var(--l-mono)' }}>
          kin-o.live/live
        </span>
      </div>
      <div className="l-demo-screen-body">
        <div className="l-mock-stream">
          <div className="l-mock-live-badge">LIVE</div>
          <div className="l-mock-stream-overlay">
            <div className="l-mock-play" />
            <span style={{ fontSize: 11, color: 'var(--l-text3)' }}>2.4k watching</span>
          </div>
        </div>
        <div className="l-mock-chat">
          {msgs.map((m, idx) => (
            <div
              key={m.id}
              className="l-mock-chat-msg"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              <span className="name">{m.name}</span>
              <span className="msg">{m.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Mock Vault Screen ─────────────────────────────────────── */
function MockVaultScreen() {
  const [progress, setProgress] = useState(32);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => {
      setProgress((p) => (p >= 78 ? 32 : p + Math.random() * 8));
    }, 2000);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div ref={ref} className="l-demo-visual">
      <div className="l-demo-screen-bar">
        <div className="l-demo-screen-dot" />
        <div className="l-demo-screen-dot" />
        <div className="l-demo-screen-dot" />
        <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--l-text3)', fontFamily: 'var(--l-mono)' }}>
          vault overview
        </span>
      </div>
      <div className="l-demo-screen-body">
        <div className="l-mock-vault">
          <div className="l-mock-vault-bar-wrap">
            <div className="l-mock-vault-label">
              <span style={{ color: 'var(--l-text3)' }}>Vault Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="l-mock-vault-track">
              <div className="l-mock-vault-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="l-mock-split">
            <div className="l-mock-split-card">
              <div className="val">50%</div>
              <div className="lab">Creator gets</div>
            </div>
            <div className="l-mock-split-card">
              <div className="val">50%</div>
              <div className="lab">Vault reserve</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--l-text3)' }}>
              <span>Total reserve</span>
              <span style={{ fontFamily: 'var(--l-mono)', color: 'var(--l-lime)' }}>
                {(progress * 0.065).toFixed(2)} ETH
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--l-text3)' }}>
              <span>Graduation at</span>
              <span style={{ fontFamily: 'var(--l-mono)' }}>5.00 ETH</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Mock Bind Screen ──────────────────────────────────────── */
function MockBindScreen() {
  const [step, setStep] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => {
      setStep((s) => (s >= 4 ? 0 : s + 1));
    }, 1800);
    return () => clearInterval(id);
  }, [inView]);

  const steps = [
    'Brand discovers streamer',
    'AI matches audience fit',
    'Deal terms proposed',
    'Overlay goes live',
    'Proof verified & settled',
  ];

  return (
    <div ref={ref} className="l-demo-visual">
      <div className="l-demo-screen-bar">
        <div className="l-demo-screen-dot" />
        <div className="l-demo-screen-dot" />
        <div className="l-demo-screen-dot" />
        <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--l-text3)', fontFamily: 'var(--l-mono)' }}>
          bind agent
        </span>
      </div>
      <div className="l-demo-screen-body">
        <div className="l-mock-bind">
          <div className="l-mock-bind-header">
            <div className="l-mock-bind-icon">⚡</div>
            <div>
              <div className="l-mock-bind-title">Bind Agent</div>
              <div className="l-mock-bind-sub">Live sponsorship engine</div>
            </div>
          </div>
          <div className="l-mock-bind-steps">
            {steps.map((s, i) => (
              <div
                key={s}
                className={`l-mock-bind-step ${i <= step ? 'l-mock-bind-step--done' : ''}`}
              >
                <div className="l-mock-bind-check">{i <= step ? '✓' : ''}</div>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Demo Flow Component ──────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

interface StepConfig {
  num: string;
  title: string;
  desc: string;
  visual: React.ReactNode;
}

export default function DemoFlow() {
  const steps: StepConfig[] = [
    {
      num: '01',
      title: 'Watch & support live',
      desc: 'Discover live streams, chat with the community, and support creators you believe in. No wallet needed to start watching — sign up with Google or email.',
      visual: <MockStreamScreen />,
    },
    {
      num: '02',
      title: 'Tips build the vault',
      desc: 'Every tip splits 50/50 on-chain: half goes directly to the creator, half fills their vault. Your early support is tracked and vested inside the platform.',
      visual: <MockVaultScreen />,
    },
    {
      num: '03',
      title: 'Brands meet creators live',
      desc: 'The Bind Agent matches brands to streamers during broadcasts, negotiates deals, verifies proof-of-performance with HLS analysis, and settles transparently on Sepolia.',
      visual: <MockBindScreen />,
    },
  ];

  return (
    <section className="l-demo" id="how-it-works">
      <div className="l-demo-header">
        <span className="l-label">How it works</span>
        <h2>From first watch to vault graduation</h2>
        <p>Three steps. No hidden mechanics. Every ETH move is visible on Sepolia.</p>
      </div>

      <div className="l-demo-timeline">
        <div className="l-demo-line" aria-hidden="true">
          <div className="l-demo-line-fill" style={{ height: '100%' }} />
        </div>
        {steps.map((s, idx) => (
          <motion.div
            key={s.num}
            className="l-demo-step l-demo-step--active"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            <div className="l-demo-dot" />
            <div className="l-demo-text">
              <div className="l-demo-num">STEP {s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
            {s.visual}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
