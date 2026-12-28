import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

// Round "back to top" button that appears once you've scrolled down a bit.
export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.3 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          data-back-to-top
          className="group fixed bottom-8 right-8 z-50 flex items-center justify-center w-12 h-12 rounded-full border border-border-color bg-surface/90 backdrop-blur text-primary-content shadow-[0_8px_30px_-10px_rgb(0_0_0/0.25)] hover:bg-primary hover:border-primary hover:text-on-primary data-[agent-hover]:bg-primary data-[agent-hover]:border-primary data-[agent-hover]:text-on-primary transition-colors"
          aria-label="Back to top"
        >
          <ArrowUp size={18} strokeWidth={1.75} className="group-hover:-translate-y-0.5 transition-transform" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
