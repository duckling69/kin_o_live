'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  CircleAlert,
  ExternalLink,
  LoaderCircle,
  Radio,
  ShieldCheck,
  Sparkles,
  Vote,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getKinBalance,
  KIN_MINT,
  MIN_KIN_BALANCE,
  SIGNAL_API_URL,
  shortWallet,
  type SignalPoll,
  toBase64,
} from '../../lib/kinSignal';
import './signal.css';

type SolanaProvider = {
  isPhantom?: boolean;
  publicKey?: { toString(): string };
  connect(): Promise<{ publicKey: { toString(): string } }>;
  disconnect(): Promise<void>;
  signMessage(
    message: Uint8Array,
    display?: 'utf8' | 'hex'
  ): Promise<{ signature: Uint8Array }>;
};

declare global {
  interface Window {
    solana?: SolanaProvider;
    phantom?: { solana?: SolanaProvider };
  }
}

const previewPolls: SignalPoll[] = [
  {
    id: 'beta-feature-01',
    eyebrow: 'Product signal',
    title: 'What should the private beta team validate first?',
    description: 'Choose the workflow that should receive the deepest beta testing.',
    closesAt: '2026-09-01T00:00:00.000Z',
    status: 'open',
    totalVotes: 0,
    totalWeight: 0,
    options: [
      { id: 'live-drops', label: 'Live reward drops', description: 'Test sponsor and vault-funded rewards during streams.', votes: 0, weight: 0 },
      { id: 'campaign-studio', label: 'Campaign studio', description: 'Test streamer–brand matching and delivery workflows.', votes: 0, weight: 0 },
      { id: 'supporter-quests', label: 'Supporter quests', description: 'Test contribution recognition without exposing balances.', votes: 0, weight: 0 },
    ],
  },
  {
    id: 'streamer-cohort-01',
    eyebrow: 'Cohort signal',
    title: 'Which streamer category should join the next cohort?',
    description: 'This signal informs outreach; it does not guarantee selection.',
    closesAt: '2026-09-15T00:00:00.000Z',
    status: 'open',
    totalVotes: 0,
    totalWeight: 0,
    options: [
      { id: 'competitive-gaming', label: 'Competitive gaming', description: 'High-energy formats with clear live moments.', votes: 0, weight: 0 },
      { id: 'creative-streams', label: 'Creative streams', description: 'Art, music, making, and collaborative formats.', votes: 0, weight: 0 },
      { id: 'technical-learning', label: 'Technical learning', description: 'Coding, building, and educational streams.', votes: 0, weight: 0 },
    ],
  },
];

function SignalCore({ active }: { active: boolean }) {
  return (
    <div className={`signal-core${active ? ' signal-core--active' : ''}`} aria-hidden="true">
      <div className="signal-core__halo signal-core__halo--one" />
      <div className="signal-core__halo signal-core__halo--two" />
      <div className="signal-core__orbit signal-core__orbit--one">
        <span />
      </div>
      <div className="signal-core__orbit signal-core__orbit--two">
        <span />
      </div>
      <div className="signal-core__orbit signal-core__orbit--three">
        <span />
      </div>
      <div className="signal-core__coin">
        <span>$</span>
        <strong>KIN</strong>
      </div>
      <div className="signal-core__floor" />
    </div>
  );
}

export default function KinSignalPage() {
  const [provider, setProvider] = useState<SolanaProvider | null>(null);
  const [walletAddress, setWalletAddress] = useState('');
  const [balance, setBalance] = useState<number | null>(null);
  const [polls, setPolls] = useState<SignalPoll[]>(previewPolls);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [pollsLoading, setPollsLoading] = useState(true);
  const [votingPoll, setVotingPoll] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [receipts, setReceipts] = useState<Record<string, string>>({});

  const eligible = balance !== null && balance >= MIN_KIN_BALANCE;
  const apiReady = Boolean(SIGNAL_API_URL);

  const loadPolls = useCallback(async () => {
    if (!SIGNAL_API_URL) {
      setPollsLoading(false);
      return;
    }
    try {
      const response = await fetch(`${SIGNAL_API_URL}/v1/polls`);
      if (!response.ok) throw new Error('Signal service is unavailable.');
      const data = (await response.json()) as { polls: SignalPoll[] };
      setPolls(data.polls);
    } catch {
      setNotice({ type: 'error', text: 'Live results are temporarily unavailable. The public preview is still visible.' });
    } finally {
      setPollsLoading(false);
    }
  }, []);

  useEffect(() => {
    const injected = window.phantom?.solana || window.solana || null;
    setProvider(injected);
    loadPolls();
  }, [loadPolls]);

  const refreshBalance = useCallback(async (address: string) => {
    setLoading(true);
    try {
      const amount = await getKinBalance(address);
      setBalance(amount);
      setNotice(null);
    } catch (error) {
      setBalance(null);
      setNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Could not read the wallet balance.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const connect = async () => {
    const injected = window.phantom?.solana || window.solana || provider;
    if (!injected) {
      window.open('https://phantom.com/download', '_blank', 'noopener,noreferrer');
      return;
    }
    setLoading(true);
    try {
      const result = await injected.connect();
      const address = result.publicKey.toString();
      setProvider(injected);
      setWalletAddress(address);
      await refreshBalance(address);
    } catch {
      setNotice({ type: 'error', text: 'Wallet connection was cancelled or unavailable.' });
      setLoading(false);
    }
  };

  const disconnect = async () => {
    await provider?.disconnect().catch(() => undefined);
    setWalletAddress('');
    setBalance(null);
    setReceipts({});
  };

  const castVote = async (pollId: string) => {
    const optionId = selected[pollId];
    if (!provider || !walletAddress || !optionId || !eligible || !SIGNAL_API_URL) return;

    setVotingPoll(pollId);
    setNotice(null);
    try {
      const challengeResponse = await fetch(`${SIGNAL_API_URL}/v1/challenges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet: walletAddress, pollId, optionId }),
      });
      const challenge = (await challengeResponse.json()) as {
        challengeId?: string;
        message?: string;
        error?: string;
      };
      if (!challengeResponse.ok || !challenge.challengeId || !challenge.message) {
        throw new Error(challenge.error || 'Could not prepare the vote.');
      }

      const signed = await provider.signMessage(new TextEncoder().encode(challenge.message), 'utf8');
      const voteResponse = await fetch(`${SIGNAL_API_URL}/v1/votes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: challenge.challengeId,
          wallet: walletAddress,
          signature: toBase64(signed.signature),
        }),
      });
      const vote = (await voteResponse.json()) as {
        receiptId?: string;
        polls?: SignalPoll[];
        error?: string;
      };
      if (!voteResponse.ok || !vote.receiptId) {
        throw new Error(vote.error || 'The vote could not be recorded.');
      }

      if (vote.polls) setPolls(vote.polls);
      setReceipts((current) => ({ ...current, [pollId]: vote.receiptId as string }));
      setNotice({ type: 'success', text: 'Signal recorded. No tokens were transferred or burned.' });
    } catch (error) {
      setNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'The vote could not be recorded.',
      });
    } finally {
      setVotingPoll('');
    }
  };

  const holderLabel = useMemo(() => {
    if (balance === null) return 'Balance not checked';
    if (eligible) return 'Eligible to signal';
    return `Hold at least ${MIN_KIN_BALANCE} $KIN to participate`;
  }, [balance, eligible]);

  return (
    <main className="signal-page">
      <div className="signal-grid" aria-hidden="true" />
      <div className="signal-aurora signal-aurora--one" aria-hidden="true" />
      <div className="signal-aurora signal-aurora--two" aria-hidden="true" />

      <header className="signal-nav">
        <Link href="/" className="signal-brand" aria-label="Back to kin-o home">
          <Image src="/logo.png" alt="" width={34} height={34} priority />
          <span>kin-o</span>
        </Link>
        <Link href="/" className="signal-back"><ArrowLeft size={16} /> Home</Link>
      </header>

      <section className="signal-hero">
        <motion.div
          className="signal-copy"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="signal-kicker"><Radio size={14} /> KIN Signal · pre-beta</div>
          <h1>Signal the<br /><span>next move.</span></h1>
          <p>
            A Solana-native advisory layer for the kin-o community. Use a signed wallet message to
            help prioritize beta features, streamer cohorts, and community experiments.
          </p>
          <div className="signal-principles">
            <span><ShieldCheck size={15} /> No token transfer</span>
            <span><Sparkles size={15} /> Capped influence</span>
            <span><Vote size={15} /> Advisory beta votes</span>
          </div>
        </motion.div>
        <motion.div
          className="signal-visual"
          initial={{ opacity: 0, scale: 0.88, rotateY: -18 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <SignalCore active={Boolean(walletAddress)} />
        </motion.div>
      </section>

      <section className="signal-console" aria-label="KIN Signal wallet console">
        <div className="signal-console__identity">
          <div className="signal-console__icon"><Wallet size={21} /></div>
          <div>
            <span>Solana wallet</span>
            <strong>{walletAddress ? shortWallet(walletAddress) : 'Not connected'}</strong>
          </div>
        </div>
        <div className="signal-console__balance">
          <span>$KIN balance</span>
          <strong>{loading ? 'Checking…' : balance === null ? '—' : balance.toLocaleString(undefined, { maximumFractionDigits: 4 })}</strong>
          <small className={eligible ? 'is-eligible' : ''}>{holderLabel}</small>
        </div>
        <div className="signal-console__actions">
          {walletAddress ? (
            <>
              <button type="button" className="signal-button signal-button--ghost" onClick={() => refreshBalance(walletAddress)} disabled={loading}>
                {loading ? <LoaderCircle className="signal-spin" size={17} /> : 'Refresh'}
              </button>
              <button type="button" className="signal-button signal-button--ghost" onClick={disconnect}>Disconnect</button>
            </>
          ) : (
            <button type="button" className="signal-button signal-button--primary" onClick={connect} disabled={loading}>
              {loading ? <LoaderCircle className="signal-spin" size={17} /> : <Wallet size={17} />}
              {provider ? 'Connect wallet' : 'Get Phantom'}
            </button>
          )}
        </div>
      </section>

      <AnimatePresence mode="wait">
        {notice && (
          <motion.div
            className={`signal-notice signal-notice--${notice.type}`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {notice.type === 'success' ? <Check size={17} /> : <CircleAlert size={17} />}
            <span>{notice.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="signal-polls">
        <div className="signal-section-heading">
          <div>
            <span className="signal-kicker">Open signals</span>
            <h2>Help shape the private beta.</h2>
          </div>
          <p>Balance is converted to a capped square-root weight by the server. Large wallets cannot scale influence linearly.</p>
        </div>

        <div className="signal-poll-grid">
          {polls.map((poll, pollIndex) => {
            const maxWeight = Math.max(...poll.options.map((option) => option.weight), 1);
            const hasReceipt = Boolean(receipts[poll.id]);
            return (
              <motion.article
                className="signal-poll"
                key={poll.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.65, delay: pollIndex * 0.08 }}
              >
                <div className="signal-poll__topline">
                  <span>{poll.eyebrow}</span>
                  <span className="signal-poll__status"><i /> {poll.status}</span>
                </div>
                <h3>{poll.title}</h3>
                <p>{poll.description}</p>
                <div className="signal-options">
                  {poll.options.map((option) => {
                    const isSelected = selected[poll.id] === option.id;
                    const width = poll.totalWeight ? (option.weight / maxWeight) * 100 : 0;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className={`signal-option${isSelected ? ' is-selected' : ''}`}
                        onClick={() => setSelected((current) => ({ ...current, [poll.id]: option.id }))}
                        disabled={hasReceipt || poll.status !== 'open'}
                      >
                        <span className="signal-option__fill" style={{ width: `${width}%` }} />
                        <span className="signal-option__radio">{isSelected && <span />}</span>
                        <span className="signal-option__copy">
                          <strong>{option.label}</strong>
                          <small>{option.description}</small>
                        </span>
                        <span className="signal-option__result">{option.votes} votes</span>
                      </button>
                    );
                  })}
                </div>
                <div className="signal-poll__footer">
                  <span>{poll.totalVotes} signed signals</span>
                  <button
                    type="button"
                    className="signal-button signal-button--primary"
                    disabled={!selected[poll.id] || !eligible || !apiReady || Boolean(votingPoll) || hasReceipt}
                    onClick={() => castVote(poll.id)}
                  >
                    {votingPoll === poll.id ? <LoaderCircle className="signal-spin" size={17} /> : hasReceipt ? <Check size={17} /> : <Vote size={17} />}
                    {hasReceipt ? 'Signal recorded' : apiReady ? 'Sign and submit' : 'API setup required'}
                  </button>
                </div>
                {hasReceipt && <code className="signal-receipt">Receipt {receipts[poll.id]}</code>}
              </motion.article>
            );
          })}
        </div>
        {pollsLoading && <div className="signal-loading"><LoaderCircle className="signal-spin" size={18} /> Loading live signals…</div>}
      </section>

      <section className="signal-rules">
        <div><span>01</span><h3>Advisory, not automatic</h3><p>During private beta, signals guide the team. The founder retains final product and safety decisions.</p></div>
        <div><span>02</span><h3>Influence is capped</h3><p>Weight uses a capped square-root curve, so buying more tokens never creates unlimited control.</p></div>
        <div><span>03</span><h3>No routine burning</h3><p>Voting does not transfer or burn tokens. A refundable anti-spam proposal bond can be reviewed later.</p></div>
      </section>

      <footer className="signal-footer">
        <p>$KIN is an independent community and governance token. It is not the official kin-o platform token and provides no equity, revenue share, or promised return.</p>
        <a href={`https://solscan.io/token/${KIN_MINT}`} target="_blank" rel="noopener noreferrer">View mint on Solscan <ExternalLink size={14} /></a>
      </footer>
    </main>
  );
}
