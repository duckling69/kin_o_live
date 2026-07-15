"use client";

import React from 'react';
import { PrivyProvider } from '@privy-io/react-auth';
import { KinoProvider } from './KinoProvider';
import { WhitelistAuthModal } from './WhitelistAuthModal';

/**
 * Client-side provider tree.
 * Auth: email, Google, and X (Twitter OAuth) — no wallet login.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
  if (!appId) {
    console.warn('[kin-o] NEXT_PUBLIC_PRIVY_APP_ID is not set');
  }

  return (
    <PrivyProvider
      appId={appId || 'missing-privy-app-id'}
      config={{
        loginMethods: ['email', 'google', 'twitter'],
        appearance: {
          theme: 'dark',
          accentColor: '#CCFF00',
          logo: '/logo.png',
          showWalletLoginFirst: false,
        },
        embeddedWallets: {
          ethereum: { createOnLogin: 'off' },
          solana: { createOnLogin: 'off' },
        },
      }}
    >
      <KinoProvider>
        <WhitelistAuthModal />
        {children}
      </KinoProvider>
    </PrivyProvider>
  );
}
