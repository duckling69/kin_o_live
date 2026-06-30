import type { Metadata } from "next";
import React from 'react';
import { Providers } from "../components/Providers";
import { Toaster } from 'react-hot-toast';
import './globals.css';
import './kino.css';

export const metadata: Metadata = {
  title: "kin-o.live — Don't just tip. Invest in live talent.",
  description:
    "Live streaming where fans back creators early. Tips split 50/50 between the streamer and vault, tokens vest until graduation, then unlock gated streams and in-app trading.",
  icons: { icon: '/logo.png', apple: '/logo.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ background: '#0A0A0A' }}>
      <head>
        <meta name="ory-verify" content="orynth-24b999e053b34c629c2e097c46f1f393" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body style={{ background: '#0A0A0A', color: '#FFFFFF', minHeight: '100vh', margin: 0 }}>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1A1A1A',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: '13px',
            },
            success: { iconTheme: { primary: '#34C759', secondary: '#0A0A0A' } },
            error:   { iconTheme: { primary: '#FF3B30', secondary: '#0A0A0A' } },
          }}
        />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
