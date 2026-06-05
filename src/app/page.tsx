"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useKino } from '../components/KinoProvider';
import WhitelistSignup from '../components/WhitelistSignup';
import VaultProgress from '../components/VaultProgress';
import { LANDING_ONLY } from '../lib/config';
import { BRAND, BRAND_LIVE } from '../lib/brand';
import { KIN_O_TELEGRAM_URL, KIN_O_TWITTER_URL } from '../lib/links';

import {
  ProblemStrip,
  VaultMechanics,
  AudienceSplit,
  BindAgentSection,
  PostGradFeatures,
  DifferentiatorStrip,
  FinalCTA,
} from '../components/landing/LandingSections';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

function VaultPreview() {
  const [vaultEth, setVaultEth] = useState(0.42);

  useEffect(() => {
    const interval = setInterval(() => {
      setVaultEth((v) => (v + 0.08 > 4.2 ? 0.42 : v + 0.08));
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="glass-panel"
      style={{
        position: 'relative',
        width: '100%',
        height: 420,
        overflow: 'hidden',
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'url("https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80") center/cover',
          opacity: 0.35,
          filter: 'grayscale(40%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(10,10,10,1) 0%, rgba(10,10,10,0.2) 100%)',
        }}
      />
      <div style={{ position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="live-badge">LIVE</div>
          <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>Curve hidden · vault public</span>
        </div>
        <VaultProgress vaultEth={vaultEth} supplyWhole={95000} size="md" />
      </div>
    </div>
  );
}

function BrandLogo({ size = 36 }: { size?: number }) {
  return (
    <Image
      src="/logo.png"
      alt={BRAND}
      width={size}
      height={size}
      style={{ borderRadius: '50%', flexShrink: 0, objectFit: 'cover' }}
      priority={size >= 36}
    />
  );
}

export default function LandingPage() {
  const { login, isAuthenticated } = useKino();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 80]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const startFree = () => login();

  return (
    <div className="kino-page">
      <div className="film-grain" />

      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="landing-nav"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandLogo />
          <span style={{ fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: '-0.03em' }}>{BRAND_LIVE}</span>
        </div>
        <nav className="landing-nav-links">
          <a href="#vault">Vault</a>
          <a href="#bind">Bind Agent</a>
          <a href="#whitelist">Whitelist</a>
          {!LANDING_ONLY && <Link href="/live">Discover</Link>}
        </nav>
        <div style={{ display: 'flex', gap: 12 }}>
          {isAuthenticated ? (
            <a href="#whitelist" className="btn btn-primary">
              Join whitelist
            </a>
          ) : (
            <button type="button" className="btn btn-primary" onClick={startFree}>
              Sign in
            </button>
          )}
        </div>
      </motion.header>

      <section className="landing-hero">
        <div className="landing-hero-bg" />
        <div className="bento-grid landing-hero-grid">
          <motion.div
            className="span-8"
            style={{ y: heroY, opacity }}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <span className="landing-eyebrow">LiveFi · Whitelist open</span>
            <h1 style={{ fontSize: 'clamp(44px, 7vw, 92px)', marginBottom: 20, marginTop: 12 }}>
              Don&apos;t just tip.
              <br />
              <span style={{ color: 'var(--accent-green)' }}>Back live talent early.</span>
            </h1>
            <p style={{ fontSize: 'clamp(17px, 2vw, 21px)', color: 'var(--text-muted)', maxWidth: 580, marginBottom: 12, lineHeight: 1.55 }}>
              {BRAND} is a live streaming platform where your support fills a creator&apos;s vault — locked until they graduate.
              Early believers can <strong style={{ color: 'var(--accent-green)' }}>10×</strong> when a channel graduates.
              Balances stay private; vault bars move in 10% steps.
            </p>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 32 }}>
              <span className="mono" style={{ color: 'var(--accent-green)' }}>80%</span> to creator now ·{' '}
              <span className="mono" style={{ color: 'var(--accent-green)' }}>20%</span> to vault · vested until graduation
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <button type="button" className="btn btn-primary" style={{ fontSize: 17, padding: '16px 32px' }} onClick={startFree}>
                Join whitelist
              </button>
              {!LANDING_ONLY && (
                <Link href="/live" className="btn btn-outline" style={{ fontSize: 17, padding: '16px 32px' }}>
                  Explore live
                </Link>
              )}
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 16 }}>
              Sign in with Google or email — no wallet required.
            </p>
          </motion.div>
          <motion.div
            className="span-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            <VaultPreview />
          </motion.div>
        </div>
      </section>

      <ProblemStrip />

      <div id="vault">
        <VaultMechanics />
      </div>

      <section className="landing-section">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="bento-grid"
        >
          <motion.div variants={fadeUp} className="span-4 glass-panel" style={{ padding: 36 }}>
            <h3 style={{ fontSize: 22, marginBottom: 12 }}>Live-first</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Built for real-time streams — chat, gifts, battles, and vault momentum while the show is on.
              Not a feed of static posts.
            </p>
          </motion.div>
          <motion.div variants={fadeUp} className="span-4 glass-panel" style={{ padding: 36 }}>
            <h3 style={{ fontSize: 22, marginBottom: 12 }}>Privacy by design</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Holdings and curve math stay hidden. You only see vault milestones — enough FOMO, zero doxxing.
            </p>
          </motion.div>
          <motion.div variants={fadeUp} className="span-4 glass-panel" style={{ padding: 36 }}>
            <h3 style={{ fontSize: 22, marginBottom: 12 }}>On-platform only</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Pre-graduation shares cannot leave {BRAND}. After graduation, trade inside the app — not a free-for-all export.
            </p>
          </motion.div>
        </motion.div>
      </section>

      <AudienceSplit />

      <div id="bind">
        <BindAgentSection />
      </div>

      <PostGradFeatures />
      <DifferentiatorStrip />

      <section className="landing-section" style={{ paddingTop: 40, paddingBottom: 100 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, justifyContent: 'center', alignItems: 'flex-start' }}>
          <WhitelistSignup />
        </div>
      </section>

      <FinalCTA onStart={startFree} />

      <footer className="landing-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 12 }}>
          <BrandLogo size={28} />
          <span style={{ fontWeight: 800 }}>{BRAND_LIVE}</span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: '0 0 20px' }}>
          Don&apos;t just tip, invest. Own a piece of the creators you back early.{' '}
          <a href="#whitelist" style={{ color: 'var(--accent-green)', fontWeight: 600 }}>
            Join whitelist
          </a>
        </p>
        <div className="landing-footer-socials">
          <a href={KIN_O_TWITTER_URL} target="_blank" rel="noopener noreferrer">
            X
          </a>
          <span className="landing-footer-socials-divider" aria-hidden="true">
            ·
          </span>
          <a href={KIN_O_TWITTER_URL} target="_blank" rel="noopener noreferrer">
            Twitter
          </a>
          <span className="landing-footer-socials-divider" aria-hidden="true">
            ·
          </span>
          <a href={KIN_O_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
        </div>
      </footer>
    </div>
  );
}