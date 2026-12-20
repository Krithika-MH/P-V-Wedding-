import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/** Soft luminous silk-pallu maroon-gold transition sweep */
export function SilkTransition({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ x: '-100%', opacity: 0.9 }}
          animate={{ x: '100%', opacity: 0.92 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38, ease: [0.65, 0, 0.35, 1] }}
          className="pointer-events-none fixed inset-0 z-[110] bg-gradient-to-r from-transparent via-kumkum/85 to-gold-antique/85 border-r-4 border-gold-pale"
        />
      )}
    </AnimatePresence>
  );
}
