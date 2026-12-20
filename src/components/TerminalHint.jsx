import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';

// Speech-bubble callout under the logo pointing visitors to the terminal easter egg.
export default function TerminalHint({ show, onOpen, onDismiss }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="absolute left-0 top-full mt-4 w-[17.5rem] z-50 origin-top-left"
          role="status"
        >
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            className="relative rounded-xl border border-primary/40 bg-surface p-4 pr-8 shadow-xl shadow-primary/10"
          >
            <span className="absolute -top-[7px] left-6 w-3 h-3 rotate-45 bg-surface border-l border-t border-primary/40" />
            <button
              onClick={onDismiss}
              aria-label="Dismiss hint"
              className="absolute top-2 right-2 p-1 rounded text-secondary-content hover:text-primary-content transition-colors"
            >
              <X size={14} />
            </button>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary mb-1.5">// psst… easter egg</p>
            <p className="text-sm text-body-content leading-relaxed">
              There's a working terminal hidden here. Click{' '}
              <span className="font-semibold text-primary-content">Fady.dev</span>
              <span className="hidden md:inline"> or press <kbd className="kbd">`</kbd></span> to open it.
            </p>
            <button
              onClick={onOpen}
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:gap-2.5 transition-all"
            >
              $ ./open-terminal <ArrowRight size={12} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
