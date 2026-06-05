"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useKino } from './KinoProvider';
import toast from 'react-hot-toast';
import { BACKEND_URL, DEV_BYPASS } from '../lib/config';

const BETA_STORAGE_KEY = 'kino_beta_access';

function getPrivyEmail(user: ReturnType<typeof useKino>['user']): string | undefined {
  if (!user) return undefined;
  const u = user as { email?: { address?: string }; google?: { email?: string } };
  return u.email?.address || u.google?.email;
}

interface Props {
  children: React.ReactNode;
}

export default function BetaGate({ children }: Props) {
  const { address, isAuthenticated, login, user, isAuthLoading } = useKino();
  const [hasAccess, setHasAccess] = useState(false);
  const [checking, setChecking] = useState(true);
  const [inviteCode, setInviteCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  const checkAccess = useCallback(async () => {
    if (DEV_BYPASS && typeof window !== 'undefined' && localStorage.getItem(BETA_STORAGE_KEY) === 'true') {
      setHasAccess(true);
      setChecking(false);
      return;
    }

    if (!isAuthenticated || !user?.id) {
      setHasAccess(false);
      setChecking(false);
      return;
    }

    const email = getPrivyEmail(user);
    try {
      const sessionRes = await fetch(`${BACKEND_URL}/api/auth/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          privyUserId: user.id,
          email,
          walletAddress: address || undefined,
        }),
      });
      if (sessionRes.ok) {
        const session = await sessionRes.json();
        if (session.hasAccess) {
          localStorage.setItem(BETA_STORAGE_KEY, 'true');
          setHasAccess(true);
          setChecking(false);
          return;
        }
      }

      const accessRes = await fetch(
        `${BACKEND_URL}/api/beta/access/user/${encodeURIComponent(user.id)}`
      );
      if (accessRes.ok) {
        const data = await accessRes.json();
        if (data.hasAccess) {
          localStorage.setItem(BETA_STORAGE_KEY, 'true');
          setHasAccess(true);
          setChecking(false);
          return;
        }
      }

      if (address) {
        const walletRes = await fetch(`${BACKEND_URL}/api/beta/access/${address}`);
        if (walletRes.ok) {
          const data = await walletRes.json();
          if (data.hasAccess) {
            localStorage.setItem(BETA_STORAGE_KEY, 'true');
            setHasAccess(true);
            setChecking(false);
            return;
          }
        }
      }

      setHasAccess(false);
    } catch {
      setHasAccess(false);
    } finally {
      setChecking(false);
    }
  }, [address, isAuthenticated, user]);

  useEffect(() => {
    if (isAuthLoading) return;
    checkAccess();
  }, [isAuthLoading, checkAccess]);

  useEffect(() => {
    if (!address || !user?.id) return;
    fetch(`${BACKEND_URL}/api/verify-wallet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ walletAddress: address, privyUserId: user.id }),
    }).catch(() => {});
  }, [address, user?.id]);

  const redeemInvite = async () => {
    if (!inviteCode.trim()) {
      toast.error('Enter your invite code');
      return;
    }
    if (!isAuthenticated || !user?.id) {
      login();
      return;
    }
    setRedeeming(true);
    try {
      const validateRes = await fetch(
        `${BACKEND_URL}/api/whitelist/validate/${encodeURIComponent(inviteCode.trim())}`
      );
      const validateData = await validateRes.json();
      if (!validateData.valid) throw new Error(validateData.error || 'Invalid code');

      const res = await fetch(`${BACKEND_URL}/api/whitelist/redeem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inviteCode: inviteCode.trim(),
          privyUserId: user.id,
          walletAddress: address || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Redeem failed');

      localStorage.setItem(BETA_STORAGE_KEY, 'true');
      setHasAccess(true);
      toast.success('Welcome to the beta!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Could not redeem code');
    } finally {
      setRedeeming(false);
    }
  };

  if (isAuthLoading || checking) {
    return (
      <div className="beta-gate-loading">
        <div className="beta-gate-spinner" />
        <p>Verifying beta access…</p>
      </div>
    );
  }

  if (hasAccess) return <>{children}</>;

  return (
    <div className="beta-gate-wrap">
      <div className="glass-panel beta-gate-panel">
        <h2>Private Beta</h2>
        <p>
          kin-o is invite-only. Sign in with Google or email, then enter your waitlist invite code.
          Early vault backers can see implied upside as creators graduate.
        </p>

        {!isAuthenticated ? (
          <div className="beta-gate-actions">
            <button type="button" className="btn btn-primary" onClick={login}>
              Continue with Google or Email
            </button>
            <button type="button" className="btn btn-outline" onClick={login}>
              Connect Wallet instead
            </button>
          </div>
        ) : (
          <div className="beta-gate-actions">
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Invite code"
              className="mono beta-gate-input"
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={redeemInvite}
              disabled={redeeming}
            >
              {redeeming ? 'Verifying…' : 'Enter Beta'}
            </button>
            {user?.id && (
              <p className="mono beta-gate-meta">
                Signed in
                {address ? ` · ${address.slice(0, 6)}…${address.slice(-4)}` : ' · link wallet optional'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}