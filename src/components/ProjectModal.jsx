import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function ProjectModal({ project, isOpen, onClose }) {
  // Esc closes the modal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && project && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
            className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-background border border-border-color shadow-2xl"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-5 right-5 p-2 rounded-full text-secondary-content hover:text-primary-content hover:bg-muted transition-colors"
            >
              <X size={20} />
            </button>

            <div className="p-8 md:p-12">
              <p className="eyebrow mb-5">
                <span className="text-primary">{project.category}</span>
                {project.date && <> · {project.date}</>}
              </p>
              <h2 className="font-serif font-normal text-4xl md:text-5xl leading-[1.05] text-primary-content pr-10">
                {project.title}
              </h2>
              <p className="mt-8 text-[17px] leading-[1.8] text-body-content">{project.description}</p>

              <div className="mt-12">
                <p className="eyebrow mb-6">How it's built</p>
                <ol className="grid md:grid-cols-3 gap-px bg-border-color border border-border-color rounded-lg overflow-hidden">
                  {project.architectureDetails.map((detail, idx) => (
                    <li key={detail} className="bg-background p-5">
                      <span className="font-mono text-xs text-primary">0{idx + 1}</span>
                      <p className="mt-2 font-serif text-xl leading-snug text-primary-content">{detail}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-12 pt-6 border-t border-border-color flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-8">
                <p className="eyebrow shrink-0">Stack</p>
                <p className="text-sm text-body-content">{project.tech.join('  ·  ')}</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
