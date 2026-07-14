"use client";

import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { KIN_O_TELEGRAM_URL, KIN_O_TWITTER_URL } from '../lib/links';

export default function WhitelistSignup() {
  const { authenticated, login, ready } = usePrivy();

  return (
    <div id="whitelist" className="glass-panel whitelist-panel">
      <h4 className="whitelist-panel-title">Private beta whitelist</h4>

      {authenticated ? (
        <>
          <p className="whitelist-panel-status">You&apos;re on the whitelist</p>
          <p className="whitelist-panel-sub">
            Your spot is reserved. Follow us on X and join Telegram so you don&apos;t miss launch.
          </p>
          <div className="whitelist-panel-actions">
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
        </>
      ) : (
        <div className="whitelist-panel-actions">
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={!ready}
            onClick={() => login()}
          >
            {ready ? 'Join whitelist' : 'Loading…'}
          </button>
        </div>
      )}
    </div>
  );
}