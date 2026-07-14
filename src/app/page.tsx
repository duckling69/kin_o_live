"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import { Mail } from 'lucide-react';
import { useKino } from '../components/KinoProvider';
import DemoFlow from '../components/landing/DemoFlow';
import WhitelistSignup from '../components/WhitelistSignup';
import { LANDING_ONLY } from '../lib/config';
import { BRAND, BRAND_LIVE } from '../lib/brand';
import { KIN_O_TELEGRAM_URL, KIN_O_TWITTER_URL } from '../lib/links';
import './landing.css';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};
const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.335-1.756-1.335-1.756-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.5 11.5 0 0 1 3-.405c1.02.005 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.94v5.666H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.063 2.063 0 1 1 0-4.126 2.063 2.063 0 0 1 0 4.126ZM7.119 20.452H3.555V9H7.12v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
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

function OrynthBadge() {
  return (
    <a
      href="https://orynth.dev/projects/kin-o"
      target="_blank"
      rel="noopener noreferrer"
      className="l-orynth-badge"
      aria-label="Featured on Orynth"
    >
      <img
        src="https://orynth.dev/api/badge/kin-o?theme=dark&style=default"
        alt="Featured on Orynth"
        width={260}
        height={80}
      />
    </a>
  );
}

/* ─── FEATURES ──────────────────────────────────────────────── */
function Features() {
  const items = [
    { icon: '📡', title: 'Live-first', desc: 'Built for real-time streams — chat, gifts, vault momentum, and sponsor overlays while the show is on.' },
    { icon: '🔒', title: 'Privacy by design', desc: 'Holdings and curve math stay hidden. You see vault milestones only — enough FOMO, zero doxxing.' },
    { icon: '⚡', title: 'Instant 50/50 split', desc: 'Every tip transparently splits: 50% to creator now, 50% to vault. No hidden platform take.' },
    { icon: '🎓', title: 'Graduation unlocks', desc: 'Vault hits threshold → transfers enable, gated streams unlock, in-app trading begins.' },
    { icon: '🤖', title: 'Bind Agent', desc: 'AI-powered sponsorship engine matches brands to streamers live, verifies proof, settles on Sepolia.' },
    { icon: '🏦', title: 'On-platform only', desc: 'Pre-graduation tokens can\'t leave. After graduation, trade inside the app — not a free-for-all export.' },
  ];
  return (
    <section className="l-features" id="features">
      <div className="l-features-header">
        <span className="l-label">Platform pillars</span>
        <h2>Everything a live creator needs</h2>
        <p>Stream, earn, grow — with transparent economics and live brand deals.</p>
      </div>
      <motion.div
        className="l-features-grid"
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
      >
        {items.map((item) => (
          <motion.div key={item.title} className="l-feature-card" variants={fadeUp}>
            <div className="l-feature-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ─── COMPARISON TABLE ──────────────────────────────────────── */
function ComparisonTable() {
  const rows = [
    ['Fan upside from tips', 'None', 'Vault + vested returns'],
    ['Tip transparency', 'Opaque platform cut', '50/50 on-chain split'],
    ['Brand deals', 'Weeks, off-platform', 'Live AI match & settle'],
    ['Token trading', 'Instant dump', 'Locked until graduation'],
    ['Identity', 'Platform-owned', 'Privy wallet + token'],
  ];
  return (
    <section className="l-compare" id="compare">
      <div className="l-compare-header">
        <span className="l-label">Why switch</span>
        <h2>Not another tipping app</h2>
      </div>
      <motion.div
        className="l-compare-table"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="l-compare-row l-compare-row--head">
          <div className="l-compare-cell l-compare-cell--head">Feature</div>
          <div className="l-compare-cell l-compare-cell--head">Kick / Twitch</div>
          <div className="l-compare-cell l-compare-cell--head">{BRAND}</div>
        </div>
        {rows.map(([feature, old, kino]) => (
          <div key={feature} className="l-compare-row">
            <div className="l-compare-cell l-compare-cell--feature">{feature}</div>
            <div className="l-compare-cell">{old}</div>
            <div className="l-compare-cell l-compare-cell--kino">{kino}</div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

/* ─── AUDIENCE SPLIT ────────────────────────────────────────── */
function AudienceSplit() {
  return (
    <section className="l-audience">
      <div className="l-audience-header">
        <span className="l-label">Built for both sides</span>
        <h2>Fans and creators win together</h2>
      </div>
      <motion.div
        className="l-audience-grid"
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
      >
        <motion.div className="l-audience-card" variants={fadeUp}>
          <h3>For fans</h3>
          <ul className="l-audience-list">
            <li>Back talent at 200 viewers, not 2M — real early-backer upside</li>
            <li>Holdings stay private; public bars show vault momentum only</li>
            <li>After graduation: gated streams, chat priority, in-app trade</li>
            <li>No wallet required to watch — sign up with Google or email</li>
          </ul>
        </motion.div>
        <motion.div className="l-audience-card" variants={fadeUp}>
          <h3>For creators</h3>
          <ul className="l-audience-list">
            <li>50% of tips paid out instantly — 50% compounds your channel vault</li>
            <li>Graduation unlocks pro dashboard + public/private stream switch</li>
            <li>Bind Agent negotiates brand deals live, verifies proof, settles on Sepolia</li>
            <li>Post-grad: token-gated streams, trading readiness, revenue windows</li>
          </ul>
        </motion.div>
      </motion.div>
    </section>
  );
}


/* ─── ROADMAP ───────────────────────────────────────────────── */
function Roadmap() {
  const phases = [
    {
      number: '01',
      status: 'Built',
      title: 'Working MVP',
      desc: 'Live streaming, real-time chat, streamer profiles, tipping, vault progress, whitelist onboarding, and an early sponsorship workflow.',
    },
    {
      number: '02',
      status: 'Now',
      title: 'Private beta',
      desc: 'Onboard the first streamer cohort, validate the viewer experience, test the 50/50 tip and subscription split, and run native brand campaigns.',
    },
    {
      number: '03',
      status: 'Next',
      title: 'Vault participation',
      desc: 'Launch yield-bearing streamer vaults, direct viewer positions from tips and subscriptions, activity points, raffles, and live prediction markets.',
    },
    {
      number: '04',
      status: 'Planned',
      title: 'Graduation',
      desc: 'Introduce activity-based graduation, pre-graduation snapshots, tiered whitelist windows, and six or twelve-month streamer tokens.',
    },
    {
      number: '05',
      status: 'Planned',
      title: 'Post-graduation economy',
      desc: 'Activate token-gated access, brand-funded buybacks during the token period, periodic streamer allocation releases, and burn-to-claim settlement at the end.',
    },
  ];

  return (
    <section className="l-roadmap" id="roadmap">
      <div className="l-roadmap-orb l-roadmap-orb--one" aria-hidden="true" />
      <div className="l-roadmap-orb l-roadmap-orb--two" aria-hidden="true" />
      <motion.div
        className="l-roadmap-header"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="l-label">Execution roadmap</span>
        <h2>Watch the platform<br /><span>come alive.</span></h2>
        <p>Milestones move when the product and community are ready—not because a date looks good on a slide.</p>
      </motion.div>

      <div className="l-roadmap-stage">
        <div className="l-roadmap-rail" aria-hidden="true" />
        <motion.div
          className="l-roadmap-progress"
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.div
          className="l-roadmap-list"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
        >
          {phases.map((phase, index) => {
            const isCurrent = phase.status === 'Now';
            const statusClass = phase.status.toLowerCase();
            return (
              <motion.article
                key={phase.number}
                className={`l-roadmap-item${isCurrent ? ' l-roadmap-item--active' : ''}`}
                variants={fadeUp}
                whileHover={{ x: 8 }}
                transition={{ duration: 0.3 }}
              >
                <div className="l-roadmap-node">
                  {isCurrent && (
                    <motion.span
                      className="l-roadmap-pulse"
                      animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                  <span>{phase.number}</span>
                </div>
                <div className="l-roadmap-card">
                  <div className="l-roadmap-card-top">
                    <span className={`l-roadmap-status l-roadmap-status--${statusClass}`}>{phase.status}</span>
                    <span className="l-roadmap-milestone">Milestone {index + 1}</span>
                  </div>
                  <h3>{phase.title}</h3>
                  <p>{phase.desc}</p>
                  <span className="l-roadmap-card-number" aria-hidden="true">{phase.number}</span>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* ─── FOUNDER ───────────────────────────────────────────────── */
function Founder() {
  return (
    <section className="l-founder" id="founder">
      <motion.div
        className="l-founder-card"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="l-founder-identity">
          <div className="l-founder-photo-wrap">
            <img
              className="l-founder-photo"
              src="https://avatars.githubusercontent.com/u/85884487?s=400&u=c9d78e59daccb34b9e18063aa5c9a8260c8052c1&v=4"
              alt="Vivek Jha, founder of kin-o"
              width={132}
              height={132}
            />
            <span className="l-founder-photo-status" aria-hidden="true" />
          </div>
          <div>
            <span className="l-label">Founder</span>
            <h2>Vivek Jha</h2>
            <p className="l-founder-role">Solo founder · Full-stack and blockchain engineer</p>
          </div>
        </div>
        <div className="l-founder-story">
          <p>
            Vivek is building kin-o from a belief that streaming should create value for the streamer
            and the people supporting them—not only the platform in between.
          </p>
          <p>
            He studied Mathematical Computation at NIT Rourkela and has worked across full-stack,
            on-chain, prediction-market, and agent infrastructure. Before kin-o, he helped build core
            systems at CRSHMARKET during its pre-revenue stage and contributed as the company raised
            more than $800K in five months. He has also shipped infrastructure used by 50K+ users
            across YieldOS and staker.fun and has won four hackathons.
          </p>
          <div className="l-founder-links" aria-label="Vivek Jha contact links">
            <a
              href="https://github.com/duckling69"
              target="_blank"
              rel="noopener noreferrer"
              className="l-founder-link"
            >
              <GitHubIcon />
              <span>GitHub</span>
            </a>
            <a
              href="https://www.linkedin.com/in/vivek-jha-17000918b/"
              target="_blank"
              rel="noopener noreferrer"
              className="l-founder-link"
            >
              <LinkedInIcon />
              <span>LinkedIn</span>
            </a>
            <a href="mailto:vivekjha@kin-o.live" className="l-founder-link l-founder-link--mail">
              <Mail size={17} strokeWidth={2} aria-hidden="true" />
              <span>vivekjha@kin-o.live</span>
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ─── MAIN LANDING PAGE ─────────────────────────────────────── */
export default function LandingPage() {
  const { login, isAuthenticated } = useKino();
  const startFree = () => login();

  return (
    <div className="landing-root">
      {/* ── Navbar ───────────────────────────────────────────── */}
      <motion.header
        className="l-nav"
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="l-nav-brand">
          <BrandLogo />
          <span>{BRAND_LIVE}</span>
        </div>
        <nav className="l-nav-links">
          <a href="#how-it-works">How it works</a>
          <a href="#features">Features</a>
          <a href="#compare">Compare</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#founder">Founder</a>
          <a href="#whitelist">Whitelist</a>
          {!LANDING_ONLY && <Link href="/live">Discover</Link>}
        </nav>
        {isAuthenticated ? (
          <a href="#whitelist" className="l-nav-cta" style={{ textDecoration: 'none' }}>
            Whitelisted ✓
          </a>
        ) : (
          <button type="button" className="l-nav-cta" onClick={startFree}>
            Join whitelist
          </button>
        )}
      </motion.header>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="l-hero">
        <div className="l-hero-glow" />
        <div className="l-hero-grid-bg" />
        <motion.div
          className="l-hero-content"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        >
          <div className="l-hero-badges">
            <div className="l-hero-badge">LiveFi · Whitelist open</div>
            <OrynthBadge />
          </div>
          <h1>
            Don&apos;t just tip.
            <br />
            <span className="l-accent">Back live talent early.</span>
          </h1>
          <p className="l-hero-sub">
            {BRAND} is a live streaming platform where your support fills a creator&apos;s vault — locked until they graduate.
            Early believers earn real upside. Balances stay private; vault bars move in 10% steps.
          </p>
          <div className="l-hero-actions">
            {isAuthenticated ? (
              <>
                <a href="#whitelist" className="l-btn-outline" style={{ textDecoration: 'none' }}>
                  Whitelisted ✓
                </a>
                {!LANDING_ONLY && (
                  <Link href="/live" className="l-btn-primary">
                    Open live app →
                  </Link>
                )}
              </>
            ) : (
              <button type="button" className="l-btn-primary" onClick={startFree}>
                Join whitelist →
              </button>
            )}
            {!LANDING_ONLY && !isAuthenticated && (
              <Link href="/live" className="l-btn-outline">
                Explore live
              </Link>
            )}
          </div>

          <div className="l-hero-stats">
            <div>
              <div className="l-hero-stat-num">50/50</div>
              <div className="l-hero-stat-label">Transparent tip split</div>
            </div>
            <div>
              <div className="l-hero-stat-num">5 ETH</div>
              <div className="l-hero-stat-label">Graduation threshold</div>
            </div>
            <div>
              <div className="l-hero-stat-num">10×</div>
              <div className="l-hero-stat-label">Early backer potential</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Demo Flow (Trace-inspired) ───────────────────────── */}
      <DemoFlow />

      {/* ── Features Grid ────────────────────────────────────── */}
      <Features />

      {/* ── Comparison Table ──────────────────────────────────── */}
      <ComparisonTable />

      {/* ── Audience Split ────────────────────────────────────── */}
      <AudienceSplit />

      {/* ── Roadmap ─────────────────────────────────────────── */}
      <Roadmap />

      {/* ── Founder ─────────────────────────────────────────── */}
      <Founder />

      {/* ── Whitelist Signup ──────────────────────────────────── */}
      <section id="whitelist" style={{ padding: '40px 24px', display: 'flex', justifyContent: 'center' }}>
        <WhitelistSignup />
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="l-footer">
        <div className="l-footer-brand">
          <BrandLogo size={28} />
          <span>{BRAND_LIVE}</span>
        </div>
        <p>
          Don&apos;t just tip, invest. Own a piece of the creators you back early.
        </p>
        <div className="l-footer-links">
          <a href={KIN_O_TWITTER_URL} target="_blank" rel="noopener noreferrer">X</a>
          <span className="l-footer-divider" aria-hidden="true">·</span>
          <a href={KIN_O_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">Telegram</a>
        </div>
      </footer>
    </div>
  );
}