import { createPublicKey, randomUUID, verify as verifySignature } from 'node:crypto';
import { Firestore } from '@google-cloud/firestore';
import bs58 from 'bs58';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';

const PORT = Number(process.env.PORT || 8080);
const KIN_MINT = process.env.KIN_MINT || '59hnixSn47LtAHXq9YTvZsBe1TRYqPefMXQMtPpqdory';
const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const MIN_KIN_BALANCE = Number(process.env.MIN_KIN_BALANCE || 1);
const MAX_VOTE_WEIGHT = Number(process.env.MAX_VOTE_WEIGHT || 10);
const CHALLENGE_TTL_MS = 5 * 60 * 1000;
// Production defaults to Firestore. The in-memory store must be explicitly enabled
// for local development so a missing environment variable can never make Cloud Run
// silently accept non-durable votes.
const USE_MEMORY_STORE = process.env.USE_IN_MEMORY_STORE === 'true';
const COLLECTION_PREFIX = process.env.FIRESTORE_COLLECTION_PREFIX || 'kin_signal';

type PollOption = {
  id: string;
  label: string;
  description: string;
};

type PollDefinition = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  closesAt: string;
  options: PollOption[];
};

type Challenge = {
  id: string;
  wallet: string;
  pollId: string;
  optionId: string;
  message: string;
  issuedAt: string;
  expiresAt: string;
  used: boolean;
};

type VoteRecord = {
  id: string;
  pollId: string;
  optionId: string;
  wallet: string;
  balanceSnapshot: number;
  weight: number;
  signature: string;
  createdAt: string;
};

const polls: PollDefinition[] = [
  {
    id: 'beta-feature-01',
    eyebrow: 'Product signal',
    title: 'What should the private beta team validate first?',
    description: 'Choose the workflow that should receive the deepest beta testing.',
    closesAt: '2026-09-01T00:00:00.000Z',
    options: [
      { id: 'live-drops', label: 'Live reward drops', description: 'Test sponsor and vault-funded rewards during streams.' },
      { id: 'campaign-studio', label: 'Campaign studio', description: 'Test streamer–brand matching and delivery workflows.' },
      { id: 'supporter-quests', label: 'Supporter quests', description: 'Test contribution recognition without exposing balances.' },
    ],
  },
  {
    id: 'streamer-cohort-01',
    eyebrow: 'Cohort signal',
    title: 'Which streamer category should join the next cohort?',
    description: 'This signal informs outreach; it does not guarantee selection.',
    closesAt: '2026-09-15T00:00:00.000Z',
    options: [
      { id: 'competitive-gaming', label: 'Competitive gaming', description: 'High-energy formats with clear live moments.' },
      { id: 'creative-streams', label: 'Creative streams', description: 'Art, music, making, and collaborative formats.' },
      { id: 'technical-learning', label: 'Technical learning', description: 'Coding, building, and educational streams.' },
    ],
  },
];

const memoryChallenges = new Map<string, Challenge>();
const memoryVotes = new Map<string, VoteRecord>();
const rateWindows = new Map<string, { count: number; resetAt: number }>();
const firestore = USE_MEMORY_STORE ? null : new Firestore();

function allowedOrigins(): string[] {
  return (process.env.ALLOWED_ORIGINS || 'https://kin-o.live,https://www.kin-o.live,http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function rateLimit(limit: number, windowMs: number) {
  return (request: Request, response: Response, next: NextFunction) => {
    const key = request.ip || request.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const current = rateWindows.get(key);
    if (!current || current.resetAt <= now) {
      rateWindows.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    current.count += 1;
    if (current.count > limit) {
      return response.status(429).json({ error: 'Too many requests. Please try again shortly.' });
    }
    return next();
  };
}

function pollFor(id: string): PollDefinition | undefined {
  return polls.find((poll) => poll.id === id);
}

function assertWallet(wallet: unknown): asserts wallet is string {
  if (typeof wallet !== 'string') throw new Error('A Solana wallet address is required.');
  const decoded = bs58.decode(wallet);
  if (decoded.length !== 32) throw new Error('The Solana wallet address is invalid.');
}

function buildMessage(input: Omit<Challenge, 'message' | 'used'>): string {
  return [
    'kin-o KIN Signal',
    'This signature records an advisory community signal. It does not transfer tokens.',
    `Wallet: ${input.wallet}`,
    `Poll: ${input.pollId}`,
    `Option: ${input.optionId}`,
    `Challenge: ${input.id}`,
    `Issued: ${input.issuedAt}`,
    `Expires: ${input.expiresAt}`,
  ].join('\n');
}

function verifySolanaMessage(wallet: string, message: string, signatureBase64: string): boolean {
  const publicKeyBytes = bs58.decode(wallet);
  const spkiPrefix = Buffer.from('302a300506032b6570032100', 'hex');
  const key = createPublicKey({
    key: Buffer.concat([spkiPrefix, Buffer.from(publicKeyBytes)]),
    format: 'der',
    type: 'spki',
  });
  return verifySignature(
    null,
    Buffer.from(message, 'utf8'),
    key,
    Buffer.from(signatureBase64, 'base64')
  );
}

async function getKinBalance(wallet: string): Promise<number> {
  const response = await fetch(SOLANA_RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 'kin-o-signal-api',
      method: 'getTokenAccountsByOwner',
      params: [
        wallet,
        { mint: KIN_MINT },
        { encoding: 'jsonParsed', commitment: 'confirmed' },
      ],
    }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error('Solana RPC is unavailable.');
  const payload = await response.json() as {
    error?: { message?: string };
    result?: { value?: Array<{ account?: { data?: { parsed?: { info?: { tokenAmount?: { uiAmount?: number | null; uiAmountString?: string } } } } } }> };
  };
  if (payload.error) throw new Error(payload.error.message || 'Solana RPC returned an error.');
  return (payload.result?.value || []).reduce((sum, account) => {
    const amount = account.account?.data?.parsed?.info?.tokenAmount;
    const parsed = Number(amount?.uiAmountString ?? amount?.uiAmount ?? 0);
    return sum + (Number.isFinite(parsed) ? parsed : 0);
  }, 0);
}

function voteWeight(balance: number): number {
  return Number(Math.min(MAX_VOTE_WEIGHT, Math.max(1, 1 + Math.sqrt(balance))).toFixed(4));
}

async function saveChallenge(challenge: Challenge): Promise<void> {
  if (!firestore) {
    memoryChallenges.set(challenge.id, challenge);
    return;
  }
  await firestore.collection(`${COLLECTION_PREFIX}_challenges`).doc(challenge.id).set(challenge);
}

async function readChallenge(id: string): Promise<Challenge | null> {
  if (!firestore) return memoryChallenges.get(id) || null;
  const snapshot = await firestore.collection(`${COLLECTION_PREFIX}_challenges`).doc(id).get();
  return snapshot.exists ? snapshot.data() as Challenge : null;
}

async function listVotes(): Promise<VoteRecord[]> {
  if (!firestore) return [...memoryVotes.values()];
  const snapshot = await firestore.collection(`${COLLECTION_PREFIX}_votes`).get();
  return snapshot.docs.map((document) => document.data() as VoteRecord);
}

async function recordVote(challenge: Challenge, vote: VoteRecord): Promise<void> {
  const voteKey = `${challenge.pollId}_${challenge.wallet}`;
  if (!firestore) {
    if (memoryVotes.has(voteKey)) throw new Error('ALREADY_VOTED');
    const current = memoryChallenges.get(challenge.id);
    if (!current || current.used) throw new Error('CHALLENGE_USED');
    memoryChallenges.set(challenge.id, { ...current, used: true });
    memoryVotes.set(voteKey, vote);
    return;
  }

  const challengeRef = firestore.collection(`${COLLECTION_PREFIX}_challenges`).doc(challenge.id);
  const voteRef = firestore.collection(`${COLLECTION_PREFIX}_votes`).doc(voteKey);
  await firestore.runTransaction(async (transaction) => {
    const [challengeSnapshot, voteSnapshot] = await Promise.all([
      transaction.get(challengeRef),
      transaction.get(voteRef),
    ]);
    if (!challengeSnapshot.exists || (challengeSnapshot.data() as Challenge).used) {
      throw new Error('CHALLENGE_USED');
    }
    if (voteSnapshot.exists) throw new Error('ALREADY_VOTED');
    transaction.update(challengeRef, { used: true });
    transaction.create(voteRef, vote);
  });
}

async function serializedPolls() {
  const votes = await listVotes();
  return polls.map((poll) => {
    const pollVotes = votes.filter((vote) => vote.pollId === poll.id);
    return {
      ...poll,
      status: Date.parse(poll.closesAt) > Date.now() ? 'open' : 'closed',
      totalVotes: pollVotes.length,
      totalWeight: Number(pollVotes.reduce((sum, vote) => sum + vote.weight, 0).toFixed(4)),
      options: poll.options.map((option) => {
        const optionVotes = pollVotes.filter((vote) => vote.optionId === option.id);
        return {
          ...option,
          votes: optionVotes.length,
          weight: Number(optionVotes.reduce((sum, vote) => sum + vote.weight, 0).toFixed(4)),
        };
      }),
    };
  });
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins().includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
}));
app.use(express.json({ limit: '16kb' }));
app.use(rateLimit(90, 60_000));

app.get('/health', (_request, response) => {
  response.json({ ok: true, service: 'kin-o-signal-api', store: firestore ? 'firestore' : 'memory' });
});

app.get('/v1/polls', async (_request, response, next) => {
  try {
    response.set('Cache-Control', 'public, max-age=15, stale-while-revalidate=45');
    response.json({ polls: await serializedPolls() });
  } catch (error) {
    next(error);
  }
});

app.get('/v1/eligibility/:wallet', async (request, response) => {
  try {
    assertWallet(request.params.wallet);
    const balance = await getKinBalance(request.params.wallet);
    response.json({ wallet: request.params.wallet, balance, eligible: balance >= MIN_KIN_BALANCE, minimum: MIN_KIN_BALANCE });
  } catch (error) {
    response.status(400).json({ error: error instanceof Error ? error.message : 'Could not check eligibility.' });
  }
});

app.post('/v1/challenges', rateLimit(20, 60_000), async (request, response) => {
  try {
    const { wallet, pollId, optionId } = request.body as Record<string, unknown>;
    assertWallet(wallet);
    if (typeof pollId !== 'string' || typeof optionId !== 'string') throw new Error('A poll and option are required.');
    const poll = pollFor(pollId);
    if (!poll) throw new Error('Poll not found.');
    if (Date.parse(poll.closesAt) <= Date.now()) throw new Error('This poll is closed.');
    if (!poll.options.some((option) => option.id === optionId)) throw new Error('Option not found.');

    const issuedAt = new Date().toISOString();
    const challengeBase = {
      id: randomUUID(),
      wallet,
      pollId,
      optionId,
      issuedAt,
      expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS).toISOString(),
    };
    const challenge: Challenge = { ...challengeBase, message: buildMessage(challengeBase), used: false };
    await saveChallenge(challenge);
    response.status(201).json({ challengeId: challenge.id, message: challenge.message, expiresAt: challenge.expiresAt });
  } catch (error) {
    response.status(400).json({ error: error instanceof Error ? error.message : 'Could not create challenge.' });
  }
});

app.post('/v1/votes', rateLimit(12, 60_000), async (request, response) => {
  try {
    const { challengeId, wallet, signature } = request.body as Record<string, unknown>;
    if (typeof challengeId !== 'string' || typeof signature !== 'string') throw new Error('Challenge and signature are required.');
    assertWallet(wallet);
    const challenge = await readChallenge(challengeId);
    if (!challenge || challenge.wallet !== wallet) throw new Error('Challenge not found.');
    if (challenge.used) throw new Error('Challenge has already been used.');
    if (Date.parse(challenge.expiresAt) <= Date.now()) throw new Error('Challenge expired.');
    if (!verifySolanaMessage(wallet, challenge.message, signature)) throw new Error('Wallet signature is invalid.');

    const balance = await getKinBalance(wallet);
    if (balance < MIN_KIN_BALANCE) {
      return response.status(403).json({ error: `At least ${MIN_KIN_BALANCE} $KIN is required to signal.` });
    }

    const vote: VoteRecord = {
      id: randomUUID(),
      pollId: challenge.pollId,
      optionId: challenge.optionId,
      wallet,
      balanceSnapshot: balance,
      weight: voteWeight(balance),
      signature,
      createdAt: new Date().toISOString(),
    };
    await recordVote(challenge, vote);
    response.status(201).json({ receiptId: vote.id, weight: vote.weight, polls: await serializedPolls() });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Vote could not be recorded.';
    if (message === 'ALREADY_VOTED') return response.status(409).json({ error: 'This wallet already signalled on this poll.' });
    if (message === 'CHALLENGE_USED') return response.status(409).json({ error: 'Challenge has already been used.' });
    return response.status(400).json({ error: message });
  }
});

app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  console.error(error);
  response.status(500).json({ error: 'Unexpected service error.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`kin-o Signal API listening on :${PORT} (${firestore ? 'firestore' : 'memory'})`);
});
