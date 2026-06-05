"use client";

import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { KIN_O_TELEGRAM_URL, KIN_O_TWITTER_URL } from '../lib/links';

export default function WhitelistSignup() {
  const { authenticated, login, ready } = usePrivy();

  return (
    <div id="whitelist" className="glass-panel" style={{ padding: 40, maxWidth: 520, width: '100%' }}>
      <h4 style={{ fontSize: 22, margin: '0 0 12px' }}>Whitelist — 150 spots</h4>
      <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.55 }}>
        Sign in with X, Google, or email to lock in your spot. No wallet needed.
      </p>

      {authenticated ? (
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--accent-green)', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
            You&apos;re on the whitelist
          </p>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
            Your spot is reserved. Follow us on X and join Telegram so you don&apos;t miss launch.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <a
              href={KIN_O_TWITTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ width: '100%', textDecoration: 'none' }}
            >
              Follow on X
            </a>
            <a
              href={KIN_O_TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ width: '100%', textDecoration: 'none' }}
            >
              Join Telegram
            </a>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={!ready}
          onClick={() => login()}
        >
          {ready ? 'Join whitelist' : 'Loading…'}
        </button>
      )}
    </div>
  );
}