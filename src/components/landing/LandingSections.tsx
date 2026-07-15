"use client";

import React from 'react';
import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import VaultProgress from '../VaultProgress';
import { LANDING_ONLY } from '../../lib/config';
import { BRAND } from '../../lib/brand';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

export function ProblemStrip() {
  return (
    <section className="landing-section">
      <motion.div
        className="landing-problem-grid"
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        {[
          { stat: '$157B+', label: 'Live streaming market', sub: 'Fans fuel it — they rarely share upside.' },
          { stat: '0%', label: 'Viewer return on gifts', sub: 'Tips vanish. Platforms and creators keep the value.' },
          { stat: '???', label: 'Brand ROI on live ads', sub: 'No real-time proof. Deals take weeks to settle.' },
        ].map((item) => (
          <motion.div key={item.label} variants={fadeUp} className="glass-panel landing-stat-card">
            <div className="mono landing-stat-num">{item.stat}</div>
            <h3 style={{ fontSize: 18, margin: '12px 0 8px' }}>{item.label}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0, lineHeight: 1.5 }}>{item.sub}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

export function VaultMechanics() {
  const [demoVault, setDemoVault] = React.useState(1.2);
  React.useEffect(() => {
    const id = setInterval(() => setDemoVault((v) => (v >= 3.8 ? 0.6 : v + 0.35)), 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="landing-section">
      <div className="landing-section-head">
        <span className="landing-eyebrow">Core mechanic</span>
        <h2>The Vault — not a memecoin launch pad</h2>
        <p>
          Liquidity stays locked on {BRAND} until a creator graduates. No external transfers pre-graduation.
          You see momentum in 10% steps — not wallet balances or curve math.
        </p>
      </div>

      <div className="bento-grid" style={{ alignItems: 'stretch' }}>
        <motion.div
          className="span-7 glass-panel landing-vault-demo"
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <div className="live-badge" style={{ marginBottom: 16 }}>LIVE PREVIEW</div>
          <VaultProgress vaultEth={demoVault} supplyWhole={180000} size="lg" />
          <p style={{ marginTop: 20, fontSize: 13, color: 'var(--text-muted)' }}>
            Vault grew +0.12 ETH in the last 2 min · 3 supporters joined
          </p>
        </motion.div>

        <motion.div
          className="span-5"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          {[
            {
              step: '01',
              title: 'You support',
              body: 'Tip or back during a live stream. 80% hits the creator now; 20% fills their vault.',
            },
            {
              step: '02',
              title: 'Vault builds',
              body: 'Your position is vested inside the platform. Shares cannot leave until graduation.',
            },
            {
              step: '03',
              title: 'They graduate',
              body: 'Bonding curve completes → pro tools, gated streams, in-app trading. Early vault support can grow toward up to 10× at graduation.',
            },
          ].map((s) => (
            <motion.div key={s.step} variants={fadeUp} className="glass-panel" style={{ padding: 24, flex: 1 }}>
              <span className="mono landing-step-num">{s.step}</span>
              <h3 style={{ fontSize: 18, margin: '8px 0' }}>{s.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>{s.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export function AudienceSplit() {
  return (
    <section className="landing-section">
      <div className="landing-section-head">
        <span className="landing-eyebrow">Built for both sides</span>
        <h2>Fans and creators win together</h2>
      </div>
      <div className="bento-grid">
        <motion.div
          className="span-6 glass-panel landing-audience-card"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <h3 style={{ fontSize: 22, color: 'var(--accent-green)' }}>For fans</h3>
          <ul className="landing-list">
            <li>Back talent at 200 viewers, not 2M — real early-backer upside</li>
            <li>Holdings stay private; public bars show vault momentum only</li>
            <li>After graduation: gated streams, chat priority, in-app trade</li>
            <li>No wallet required to watch — sign up with Google or email</li>
          </ul>
        </motion.div>
        <motion.div
          className="span-6 glass-panel landing-audience-card"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <h3 style={{ fontSize: 22, color: 'var(--accent-green)' }}>For creators</h3>
          <ul className="landing-list">
            <li>80% of tips paid out instantly — 20% compounds your channel vault</li>
            <li>Graduation unlocks pro dashboard + public/private stream switch</li>
            <li>Bind Agent negotiates brand deals live (25% can flow to your token)</li>
            <li>Post-grad: fee revenue split + buyback momentum on releases</li>
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

export function BindAgentSection() {
  return (
    <section className="landing-section landing-bind">
      <div className="bento-grid" style={{ alignItems: 'center' }}>
        <motion.div className="span-6" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <span className="landing-eyebrow">Bind Agent</span>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', marginBottom: 16 }}>
            Brands meet streamers <span style={{ color: 'var(--accent-green)' }}>during the broadcast</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 16, lineHeight: 1.6, maxWidth: 480 }}>
            Two modes: <strong style={{ color: '#fff' }}>Chad</strong> negotiates for creators.
            <strong style={{ color: '#fff' }}> Wojak</strong> matches ROI for brands. Deals finalize live,
            proof is clipped, payments settle — a slice can pump the creator vault.
          </p>
          <div className="landing-bind-pills">
            <span className="landing-pill">Live matching</span>
            <span className="landing-pill">Proof-of-performance</span>
            <span className="landing-pill">Auto clips → X</span>
            <span className="landing-pill">25% → token (phase 2)</span>
          </div>
        </motion.div>
        <motion.div
          className="span-6 glass-panel"
          style={{ padding: 28 }}
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="landing-agent-row">
            <div className="landing-agent-card landing-agent-card--chad">
              <span className="mono" style={{ fontSize: 11, opacity: 0.7 }}>CREATOR MODE</span>
              <div style={{ fontSize: 20, fontWeight: 800, margin: '8px 0' }}>Chad</div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Counter-offers sponsors. Pushes rate up while you stay on camera.
              </p>
            </div>
            <div className="landing-agent-card landing-agent-card--wojak">
              <span className="mono" style={{ fontSize: 11, opacity: 0.7 }}>BRAND MODE</span>
              <div style={{ fontSize: 20, fontWeight: 800, margin: '8px 0' }}>Wojak</div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Finds audience fit from live chat + on-platform behavior. One-click proposals.
              </p>
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 20, textAlign: 'center' }}>
            Phase 1: request → approve → clip. Full live negotiation ships after beta.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export function PostGradFeatures() {
  const items = [
    { title: 'Token-gated streams', desc: 'Flip public → private mid-broadcast. Holders get in; others see a clean buy path.' },
    { title: 'Vested releases', desc: 'Creator tokens unlock over 2–3 months post-grad — aligned with long streams, not day-one dumps.' },
    { title: 'Buyback momentum', desc: 'Planned split: ~30% creator / ~70% buyback on fee events to fuel release windows.' },
    { title: 'Live giveaways', desc: 'Brands drop bounties to vault holders during hype moments (coming post-beta).' },
  ];
  return (
    <section className="landing-section">
      <div className="landing-section-head">
        <span className="landing-eyebrow">After graduation</span>
        <h2>What unlocks when a channel levels up</h2>
      </div>
      <div className="landing-feature-grid">
        {items.map((item) => (
          <div key={item.title} className="glass-panel landing-feature-tile">
            <h3 style={{ fontSize: 17, marginBottom: 8 }}>{item.title}</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DifferentiatorStrip() {
  return (
    <section className="landing-section">
      <div className="glass-panel landing-diff">
        <h2 style={{ fontSize: 28, marginBottom: 24, textAlign: 'center' }}>
          Why we&apos;re different
        </h2>
        <div className="landing-diff-grid">
          {[
            ['Tipping apps', 'Money disappears', BRAND, 'Vault + vested upside'],
            ['Social tokens', 'Instant trade & dump', BRAND, 'Locked until graduation'],
            ['Brand middlemen', '60-day invoices', BRAND, 'Bind settles live'],
          ].map(([a, b, c, d]) => (
            <div key={a} className="landing-diff-row">
              <div>
                <span className="landing-diff-old">{a}</span>
                <p>{b}</p>
              </div>
              <span className="landing-diff-arrow">→</span>
              <div>
                <span className="landing-diff-new">{c}</span>
                <p>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCTA({
  onStart,
  isWhitelisted,
}: {
  onStart: () => void;
  isWhitelisted?: boolean;
}) {
  return (
    <section className="landing-section landing-cta-final">
      <motion.div
        className="glass-panel"
        style={{ padding: '56px 40px', textAlign: 'center', maxWidth: 720, margin: '0 auto' }}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 style={{ fontSize: 36, marginBottom: 28 }}>Whitelist — 250 spots</h2>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          {isWhitelisted ? (
            <a
              href="#whitelist"
              className="btn btn-outline"
              style={{ padding: '16px 36px', fontSize: 17, textDecoration: 'none' }}
            >
              Whitelisted ✓
            </a>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '16px 36px', fontSize: 17 }}
              onClick={onStart}
            >
              Join whitelist
            </button>
          )}
          {!LANDING_ONLY && (
            <Link href="/live" className="btn btn-outline" style={{ padding: '16px 36px', fontSize: 17 }}>
              Enter app
            </Link>
          )}
        </div>
      </motion.div>
    </section>
  );
}
