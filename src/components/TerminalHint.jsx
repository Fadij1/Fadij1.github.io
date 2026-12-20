import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { personalInfo } from '../data/portfolioData';

// Small note under the logo pointing visitors to the terminal easter egg.
export default function TerminalHint({ show, onOpen, onDismiss }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 top-full mt-5 w-[17rem] z-50"
          role="status"
        >
          <div className="relative rounded-xl border border-border-color bg-surface p-5 pr-9 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.18)]">
            <span className="absolute -top-[6px] left-8 w-2.5 h-2.5 rotate-45 bg-surface border-l border-t border-border-color" />
            <button
              onClick={onDismiss}
              aria-label="Dismiss hint"
              className="absolute top-3 right-3 p-1 rounded text-secondary-content hover:text-primary-content transition-colors"
            >
              <X size={14} />
            </button>
            <p className="font-serif italic text-xl text-primary leading-none mb-2">{personalInfo.terminalHint.title}</p>
            <p className="text-sm text-body-content leading-relaxed">
              {personalInfo.terminalHint.message}
              <span className="hidden md:inline"> Click it, or press <kbd className="kbd">`</kbd></span>
            </p>
            <button
              onClick={onOpen}
              className="group mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary-content hover:text-primary transition-colors"
            >
              Open it <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
