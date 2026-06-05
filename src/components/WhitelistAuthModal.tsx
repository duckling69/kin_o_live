"use client";

import React, { useEffect, useRef, useState } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { WhitelistSuccessModal } from './WhitelistSuccessModal';

/** Shows success popup when user signs in with Privy (email / Google). */
export function WhitelistAuthModal() {
  const { authenticated, ready } = usePrivy();
  const [open, setOpen] = useState(false);
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    if (!ready) return;
    if (authenticated && !wasAuthenticated.current) {
      setOpen(true);
    }
    wasAuthenticated.current = authenticated;
  }, [authenticated, ready]);

  return <WhitelistSuccessModal open={open} onClose={() => setOpen(false)} />;
}