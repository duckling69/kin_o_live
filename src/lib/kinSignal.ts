export const KIN_MINT =
  process.env.NEXT_PUBLIC_KIN_MINT ||
  '59hnixSn47LtAHXq9YTvZsBe1TRYqPefMXQMtPpqdory';

export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
  'https://api.mainnet-beta.solana.com';

export const SIGNAL_API_URL = (
  process.env.NEXT_PUBLIC_SIGNAL_API_URL || ''
).replace(/\/$/, '');

export const MIN_KIN_BALANCE = 1;

export type SignalOption = {
  id: string;
  label: string;
  description: string;
  votes: number;
  weight: number;
};

export type SignalPoll = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  closesAt: string;
  status: 'open' | 'closed';
  totalVotes: number;
  totalWeight: number;
  options: SignalOption[];
};

type TokenAccountResponse = {
  result?: {
    value?: Array<{
      account?: {
        data?: {
          parsed?: {
            info?: {
              tokenAmount?: {
                uiAmount?: number | null;
                uiAmountString?: string;
              };
            };
          };
        };
      };
    }>;
  };
  error?: { message?: string };
};

export async function getKinBalance(owner: string): Promise<number> {
  const response = await fetch(SOLANA_RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 'kin-o-signal-balance',
      method: 'getTokenAccountsByOwner',
      params: [
        owner,
        { mint: KIN_MINT },
        { encoding: 'jsonParsed', commitment: 'confirmed' },
      ],
    }),
  });

  if (!response.ok) throw new Error('Could not reach the Solana network.');
  const payload = (await response.json()) as TokenAccountResponse;
  if (payload.error) {
    throw new Error(payload.error.message || 'Solana returned an error.');
  }

  return (payload.result?.value || []).reduce((sum, account) => {
    const amount = account.account?.data?.parsed?.info?.tokenAmount;
    const parsed = Number(amount?.uiAmountString ?? amount?.uiAmount ?? 0);
    return sum + (Number.isFinite(parsed) ? parsed : 0);
  }, 0);
}

export function shortWallet(address: string): string {
  return address.length > 12
    ? `${address.slice(0, 5)}…${address.slice(-5)}`
    : address;
}

export function toBase64(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return window.btoa(binary);
}
