"use client";

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const LINES = [
  'initiating support',
  'routing 80% to creator',
  'adding 20% to vault',
  'access granted',
];

export default function VaultSupportToast({ active, onDone }: { active: boolean; onDone: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!active) {
      setStep(0);
      return;
    }
    if (step >= LINES.length) {
      const t = setTimeout(onDone, 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 280);
    return () => clearTimeout(t);
  }, [active, step, onDone]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="zk-toast"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
        >
          {LINES.slice(0, step).map((line, i) => (
            <div
              key={line}
              className={i === LINES.length - 1 && step === LINES.length ? 'zk-toast-line--ok' : ''}
            >
              &gt; {line}
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}