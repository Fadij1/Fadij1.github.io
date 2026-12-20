import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { personalInfo } from '../data/portfolioData';

// A short, quiet intro: the name, a hairline that draws across, then fade out.
export default function LoadingScreen({ onComplete }) {
  useEffect(() => {
    const id = setTimeout(onComplete, 1500);
    return () => clearTimeout(id);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
    >
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif text-3xl md:text-4xl text-primary-content"
      >
        {personalInfo.name}
      </motion.p>
      <motion.span
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.1, delay: 0.2, ease: [0.65, 0, 0.35, 1] }}
        className="mt-5 h-px w-40 bg-primary origin-left"
      />
    </motion.div>
  );
}
