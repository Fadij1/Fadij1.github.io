import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Cycles through words with a soft vertical slide.
export default function RotatingWord({ words, interval = 2800, className = '' }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className={`relative inline-block overflow-x-visible overflow-y-clip align-bottom whitespace-nowrap pb-[0.15em] -mb-[0.15em] pr-[0.1em] ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[index]}
          className="inline-block"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
