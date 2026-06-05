/** Centralized public env — set in .env.local or Vercel project settings */

function req(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v && typeof window !== 'undefined') {
    console.warn(`[kin-o] Missing env ${name}`);
  }
  return v || fallback || '';
}

/** @deprecated Kept for live app routes that still call the Node backend locally */
export const BACKEND_URL = req('NEXT_PUBLIC_BACKEND_URL', 'http://localhost:4001');

export const WS_URL = req('NEXT_PUBLIC_WS_URL', 'ws://localhost:4001');
export const STREAM_URL = req('NEXT_PUBLIC_STREAM_URL', 'http://localhost:8081/hls');
export const FACTORY_ADDRESS = req('NEXT_PUBLIC_FACTORY_ADDRESS');
export const SEPOLIA_RPC = req('NEXT_PUBLIC_SEPOLIA_RPC');
export const PRIVY_APP_ID = req('NEXT_PUBLIC_PRIVY_APP_ID');

/** When true, only landing + whitelist are public; /live redirects home */
export const LANDING_ONLY = process.env.NEXT_PUBLIC_LANDING_ONLY === 'true';

export const DEV_BYPASS = process.env.NEXT_PUBLIC_DEV_BYPASS === 'true';

export function wsChatUrl(roomId: string): string {
  const base = WS_URL.replace(/\/$/, '');
  return `${base}/ws/chat?room=${encodeURIComponent(roomId)}`;
}