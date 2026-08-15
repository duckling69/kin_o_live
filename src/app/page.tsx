"use client";

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import { Mail } from 'lucide-react';
import { useKino } from '../components/KinoProvider';
import DemoFlow from '../components/landing/DemoFlow';
import WhitelistSignup from '../components/WhitelistSignup';
import VesselCanvas from '../components/landing/vessel/VesselCanvas';
import { chapterOpacity, useStageProgress } from '../components/landing/useStageProgress';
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

const CHAPTERS = [
  {
    range: [0.0, 0.18] as const,
    kicker: '01  ·  Object',
    title: "Don't just tip.",
    accent: 'Hold the live.',
    body: `${BRAND} is a streaming-first platform where supporters help streamers grow through transparent vaults, meaningful community participation, and native brand campaigns.`,
  },
  {
    range: [0.16, 0.36] as const,
    kicker: '02  ·  Vessel',
    title: 'Painted steel. Wood cap.',
    accent: 'A vault you can see.',
    body: 'The body is matte painted stainless. The cap is walnut outside, polymer inside. A vertical window shows vault fluid rising as support lands — the same object, with a live layer on top.',
  },
  {
    range: [0.34, 0.54] as const,
    kicker: '03  ·  Screen',
    title: 'Round OLED in the cap.',
    accent: 'Live heat + Bind.',
    body: 'A circular display sits under the silicone loop. It reports stream heat and vault fill, and runs the Bind Agent waveform — the assistant that tracks condition and brand fit in real time.',
  },
  {
    range: [0.52, 0.72] as const,
    kicker: '04  ·  Open',
    title: 'Cap unscrews.',
    accent: 'The mic comes up.',
    body: 'Threads are real. The cap lifts and a MEMS microphone ring rises from the neck. Bind listens to the room — chat, drop energy, sponsor cues — without a second device.',
  },
  {
    range: [0.70, 0.96] as const,
    kicker: '05  ·  Fill',
    title: 'Support becomes fluid.',
    accent: '50% now. 50% vault.',
    body: 'Every tip splits on-platform. Half pays the streamer. Half raises the vessel. Heat climbs with the room. Graduation is just the cap locking open for good.',
  },
];

function Features() {
  const items = [
    { ref: 'KV-A', title: 'Streaming-first', desc: 'Real-time streams, chat, support, vault momentum, and sponsor moments designed as one live experience.' },
    { ref: 'KV-B', title: 'Private by default', desc: 'Personal balances and activity stay private. Supporters see community milestones — never individual accounts.' },
    { ref: 'KV-C', title: 'Transparent 50/50', desc: 'Tips and subscriptions route 50% to the streamer and 50% to the streamer vault. No hidden platform cut.' },
    { ref: 'KV-D', title: 'Milestone growth', desc: 'Vault, streamer activity, and community quality develop before advanced programs unlock.' },
    { ref: 'KV-E', title: 'Bind Agent', desc: 'Matches brands with relevant streamers, coordinates live campaigns, verifies delivery, settles transparently.' },
    { ref: 'KV-F', title: 'Community participation', desc: 'Meaningful activity can unlock status, access, live drops, campaign rewards, and a voice in the room.' },
  ];
  return (
    <section className="l-features" id="features">
      <div className="l-features-header">
        <span className="l-label">Ingredients</span>
        <h2>Everything a live streamer needs</h2>
        <p>Specified like hardware. Built as a live platform.</p>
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
            <div className="l-feature-ref">{item.ref}</div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

function SpecSheet() {
  const rows = [
    ['Body', 'Painted stainless steel, matte obsidian'],
    ['Cap', 'Walnut exterior · polymer interior'],
    ['Display', 'Round OLED, 1.2″, under silicone loop'],
    ['Mic', 'MEMS ring, revealed on unscrew'],
    ['Assistant', 'Bind Agent — heat, vault, brand fit'],
    ['Routing', '50% streamer · 50% vault'],
    ['Privacy', 'Milestones public · balances private'],
    ['Edition', 'Private beta whitelist'],
  ];
  return (
    <section className="l-spec" id="spec">
      <div className="l-spec-head">
        <span className="l-label">Technical sheet</span>
        <h2>Could be assembled. Should feel inevitable.</h2>
      </div>
      <div className="l-spec-table">
        {rows.map(([k, v]) => (
          <div key={k} className="l-spec-row">
            <span>{k}</span>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function AudienceSplit() {
  return (
    <section className="l-audience">
      <div className="l-audience-header">
        <span className="l-label">Built for both sides</span>
        <h2>Supporters and streamers grow together</h2>
      </div>
      <motion.div
        className="l-audience-grid"
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
      >
        <motion.div className="l-audience-card" variants={fadeUp}>
          <h3>For supporters</h3>
          <ul className="l-audience-list">
            <li>Discover rising streamers and take part before their communities become crowded</li>
            <li>Earn recognition through genuine activity, support, and participation in live campaigns</li>
            <li>Unlock community status, access, live drops, and supporter rewards as programs develop</li>
            <li>Start watching with Google or email — no wallet knowledge required</li>
          </ul>
        </motion.div>
        <motion.div className="l-audience-card" variants={fadeUp}>
          <h3>For streamers</h3>
          <ul className="l-audience-list">
            <li>Tips and subscriptions follow transparent 50/50 routing between payout and vault</li>
            <li>Use vault yield for live drops, quests, and community engagement</li>
            <li>Find relevant brand opportunities through AI-assisted sponsorship matching</li>
            <li>Build toward advanced programs through consistent streaming and community quality</li>
          </ul>
        </motion.div>
      </motion.div>
    </section>
  );
}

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
      desc: 'Onboard the first streamer cohort, refine the supporter experience, test transparent 50/50 routing, and run native brand campaign pilots.',
    },
    {
      number: '03',
      status: 'Next',
      title: 'Vault participation',
      desc: 'Launch yield-bearing streamer vaults, recognize meaningful supporter activity, and use vault yield for live drops, quests, and community rewards.',
    },
    {
      number: '04',
      status: 'Planned',
      title: 'Streamer readiness',
      desc: 'Evaluate vault health, consistent streaming, supporter retention, and community quality before introducing advanced programs.',
    },
    {
      number: '05',
      status: 'Planned',
      title: 'Community programs',
      desc: 'Expand gated access, sponsor-funded drops, community voting, and time-boxed streamer programs only after legal, security, and beta review.',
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
        <p>Milestones move when the product and community are ready — not because a date looks good on a slide.</p>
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
            <p className="l-founder-role">Founder · Full-stack and blockchain engineer</p>
          </div>
        </div>
        <div className="l-founder-story">
          <p>
            Vivek is building {BRAND} from a belief that streaming should create value for the streamer
            and the people supporting them — not only the platform in between.
          </p>
          <p>
            He studied Mathematical Computation at NIT Rourkela and has worked across full-stack, on-chain,
            prediction-market, and agent infrastructure. Before {BRAND}, he helped build core systems at
            CRSHMARKET during its pre-revenue stage and contributed as the company raised more than $800K
            in five months. He has also shipped infrastructure used by 50K+ users across YieldOS and
            staker.fun and has won four hackathons.
          </p>
          <div className="l-founder-links" aria-label="Vivek Jha contact links">
            <a href="https://github.com/duckling69" target="_blank" rel="noopener noreferrer" className="l-founder-link">
              <GitHubIcon />
              <span>GitHub</span>
            </a>
            <a href="https://www.linkedin.com/in/vivek-jha-17000918b/" target="_blank" rel="noopener noreferrer" className="l-founder-link">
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

function FinalCTA({ onStart, isWhitelisted }: { onStart: () => void; isWhitelisted?: boolean }) {
  return (
    <section className="l-cta">
      <div className="l-cta-glow" />
      <motion.div
        className="l-cta-content"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <span className="l-label">Private beta</span>
        <h2>Get on the whitelist</h2>
        <p>
          Early supporters get first access to the live beta, vault positions, and the next unlocks.
          Don&apos;t miss the window.
        </p>
        <div className="l-cta-actions">
          {isWhitelisted ? (
            <a href="#whitelist" className="l-btn-outline" style={{ textDecoration: 'none' }}>
              Whitelisted ✓
            </a>
          ) : (
            <button type="button" className="l-btn-primary" onClick={onStart}>
              Join whitelist
            </button>
          )}
          {!LANDING_ONLY && (
            <Link href="/live" className="l-btn-outline">
              Enter app
            </Link>
          )}
        </div>
      </motion.div>
    </section>
  );
}

export default function LandingPage() {
  const { login, isAuthenticated } = useKino();
  const startFree = () => login();
  const stageRef = useRef<HTMLElement>(null);
  const progress = useStageProgress(stageRef);

  return (
    <div className="landing-root">
      <div className="l-grain" aria-hidden />

      <motion.header
        className="l-nav"
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <a href="#top" className="l-nav-brand">
          <BrandLogo />
          <span>{BRAND_LIVE}</span>
        </a>
        <nav className="l-nav-links">
          <a href="#how-it-works">How it works</a>
          <a href="#features">Features</a>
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

      <section className="l-stage" id="top" ref={stageRef}>
        <div className="l-stage-sticky">
          <div className="l-stage-canvas">
            <VesselCanvas progress={progress} />
          </div>
          <div className="l-stage-copy">
            <div className="l-hero-badges l-stage-badges">
              <div className="l-hero-badge">LiveFi · Whitelist open</div>
            </div>
            <div className="l-chapter-slot">
              {CHAPTERS.map((ch) => {
                const o = chapterOpacity(progress, ch.range[0], ch.range[1]);
                return (
                  <article
                    key={ch.kicker}
                    className="l-chapter"
                    style={{
                      opacity: o,
                      transform: `translateY(${(1 - o) * 18}px)`,
                      pointerEvents: o > 0.35 ? 'auto' : 'none',
                    }}
                  >
                    <span className="l-label">{ch.kicker}</span>
                    <h1>
                      {ch.title}
                      <br />
                      <span className="l-accent">{ch.accent}</span>
                    </h1>
                    <p className="l-hero-sub">{ch.body}</p>
                  </article>
                );
              })}
            </div>
            <div className="l-stage-cta" style={{ opacity: chapterOpacity(progress, 0, 0.2) }}>
              {isAuthenticated ? (
                <a href="#whitelist" className="l-btn-outline" style={{ textDecoration: 'none' }}>
                  Whitelisted ✓
                </a>
              ) : (
                <button type="button" className="l-btn-primary" onClick={startFree}>
                  Join whitelist →
                </button>
              )}
              {!LANDING_ONLY && (
                <Link href="/live" className="l-btn-outline">
                  Explore live
                </Link>
              )}
            </div>
            <div
              className="l-hero-stats"
              style={{ opacity: Math.max(chapterOpacity(progress, 0, 0.22), chapterOpacity(progress, 0.72, 1)) }}
            >
              <div>
                <div className="l-hero-stat-num">50/50</div>
                <div className="l-hero-stat-label">Transparent routing</div>
              </div>
              <div>
                <div className="l-hero-stat-num">Live</div>
                <div className="l-hero-stat-label">Native brand campaigns</div>
              </div>
              <div>
                <div className="l-hero-stat-num">Private</div>
                <div className="l-hero-stat-label">Participation by default</div>
              </div>
            </div>
            <div className="l-scroll-hint" aria-hidden>
              Scroll to open the cap
            </div>
          </div>
        </div>
      </section>

      <DemoFlow />
      <Features />
      <SpecSheet />
      <AudienceSplit />
      <Roadmap />
      <Founder />

      <section id="whitelist" className="l-whitelist-wrap">
        <WhitelistSignup />
      </section>

      <FinalCTA onStart={startFree} isWhitelisted={isAuthenticated} />

      <footer className="l-footer">
        <div className="l-footer-brand">
          <BrandLogo size={28} />
          <span>{BRAND_LIVE}</span>
        </div>
        <p>Live streaming where streamers, supporters, and brands grow together.</p>
        <div className="l-footer-links">
          <a href={KIN_O_TWITTER_URL} target="_blank" rel="noopener noreferrer">X</a>
          <span className="l-footer-divider" aria-hidden="true">·</span>
          <a href={KIN_O_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">Telegram</a>
        </div>
      </footer>
    </div>
  );
}
