"use client";

import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';

/* ─── Mock Stream Screen ────────────────────────────────────── */
function MockStreamScreen() {
  const [msgs, setMsgs] = useState<{ name: string; msg: string; id: number }[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (!inView) return;
    const chat = [
      { name: 'alex_v', msg: 'this stream is insane 🔥' },
      { name: 'maya', msg: 'just supported — vault moving!' },
      { name: 'cryptokid', msg: 'community milestone getting close' },
      { name: 'jade_w', msg: 'love the supporter rewards' },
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
              <div className="lab">Streamer gets</div>
            </div>
            <div className="l-mock-split-card">
              <div className="val">50%</div>
              <div className="lab">Streamer vault</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--l-text3)' }}>
              <span>Vault momentum</span>
              <span style={{ fontFamily: 'var(--l-mono)', color: 'var(--l-lime)' }}>Growing</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--l-text3)' }}>
              <span>Next community unlock</span>
              <span style={{ fontFamily: 'var(--l-mono)' }}>Live drop</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Mock Campaign Screen ──────────────────────────────────── */
function MockCampaignScreen() {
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
          kin-o campaigns
        </span>
      </div>
      <div className="l-demo-screen-body">
        <div className="l-mock-campaign">
          <div className="l-mock-campaign-header">
            <div className="l-mock-campaign-icon">⚡</div>
            <div>
              <div className="l-mock-campaign-title">AI-assisted match</div>
              <div className="l-mock-campaign-sub">Native sponsorship workflow</div>
            </div>
          </div>
          <div className="l-mock-campaign-steps">
            {steps.map((s, i) => (
              <div
                key={s}
                className={`l-mock-campaign-step ${i <= step ? 'l-mock-campaign-step--done' : ''}`}
              >
                <div className="l-mock-campaign-check">{i <= step ? '✓' : ''}</div>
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
const fadeUp: Variants = {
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
      desc: 'Discover live streams, chat with the community, and support streamers you believe in. No wallet knowledge is needed to start watching—sign up with Google or email.',
      visual: <MockStreamScreen />,
    },
    {
      num: '02',
      title: 'Support builds the vault',
      desc: 'Tips and subscriptions follow transparent 50/50 routing: half goes to the streamer and half to the streamer vault. Genuine activity can earn recognition and community rewards.',
      visual: <MockVaultScreen />,
    },
    {
      num: '03',
      title: 'Brands meet streamer communities',
      desc: 'AI-assisted sponsorship matching helps relevant brands and streamers coordinate campaigns, activate live moments, verify delivery, and support transparent settlement.',
      visual: <MockCampaignScreen />,
    },
  ];

  return (
    <section className="l-demo" id="how-it-works">
      <div className="l-demo-header">
        <span className="l-label">How it works</span>
        <h2>From first watch to shared momentum</h2>
        <p>Three clear steps. Streaming stays front and center while settlement technology works in the background.</p>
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
