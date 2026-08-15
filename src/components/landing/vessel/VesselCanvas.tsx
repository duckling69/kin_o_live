'use client';

import React, { useEffect, useState } from 'react';
import VesselScene from './VesselScene';

export default function VesselCanvas({ progress }: { progress: number }) {
  const [mounted, setMounted] = useState(false);
  const [glOk, setGlOk] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      setGlOk(Boolean(gl));
    } catch {
      setGlOk(false);
    }
    setMounted(true);
  }, []);

  if (!mounted) return <div className="l-vessel-fallback" aria-hidden />;

  if (!glOk) {
    return (
      <div className="l-vessel-fallback l-vessel-fallback--copy">
        <span>3D unavailable</span>
        <p>The vault vessel needs WebGL. Scroll for the rest of the story.</p>
      </div>
    );
  }

  return (
    <ErrorCatch>
      <VesselScene progress={progress} />
    </ErrorCatch>
  );
}

class ErrorCatch extends React.Component<
  { children: React.ReactNode },
  { failed: boolean; message: string }
> {
  state = { failed: false, message: '' };
  static getDerivedStateFromError(error: Error) {
    return { failed: true, message: error?.message || 'unknown' };
  }
  componentDidCatch(error: Error) {
    console.error('[vessel]', error);
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="l-vessel-fallback l-vessel-fallback--copy">
          <span>3D error</span>
          <p>{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
