import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/** Brief silk-pallu gold-bordered wipe between tabs */
export function SilkTransition({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ x: '-100%', opacity: 0.92 }}
          animate={{ x: '100%', opacity: 0.95 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.65, 0, 0.35, 1] }}
          className="pointer-events-none fixed inset-0 z-[110] bg-gradient-to-r from-transparent via-kumkum/90 to-emerald-deep/90 border-r-4 border-gold-bright"
          style={{
            boxShadow: 'inset -18px 0 36px rgba(212, 175, 55, 0.38)',
          }}
        />
      )}
    </AnimatePresence>
  );
}
