import { useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X, Check, Copy } from 'lucide-react';

const pad = (n) => String(n).padStart(2, '0');

// Turns `inline code` inside a paragraph into <code> elements.
function renderInline(text) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code key={i} className="font-mono text-[0.85em] px-1.5 py-0.5 rounded bg-muted text-primary-content">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

// Full-screen reading view for a single note.
export default function NoteReader({ notes, index, onClose, onNavigate }) {
  const note = notes[index];
  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const [activeId, setActiveId] = useState(null);
  const [copied, setCopied] = useState(null);

  const hasPrev = index > 0;
  const hasNext = index < notes.length - 1;
  const sectionId = (i) => `${note.slug}-s${i}`;

  // Lock page scroll while the reader is open
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Esc closes, ← / → flip between notes
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && hasNext) onNavigate(index + 1);
      if (e.key === 'ArrowLeft' && hasPrev) onNavigate(index - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, hasNext, hasPrev, onClose, onNavigate]);

  // Back to the top when switching notes, and track which section is being read
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    root.scrollTo({ top: 0 });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { root, rootMargin: '0px 0px -65% 0px' }
    );
    root.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [index]);

  const jumpTo = (id) => {
    scrollRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyCode = async (content, key) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      // Clipboard can be unavailable (e.g. insecure context); nothing else to do
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[70] bg-background"
      role="dialog"
      aria-modal="true"
      aria-label={note.title}
    >
      {/* Reading progress */}
      <motion.div style={{ scaleX: scrollYProgress }} className="absolute top-0 left-0 right-0 h-px bg-primary origin-left z-20" />

      <div ref={scrollRef} className="h-full overflow-y-auto">
        <header className="sticky top-0 z-10 bg-background/85 backdrop-blur-md border-b border-border-color">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between text-sm">
            <button onClick={onClose} className="flex items-center gap-2 text-secondary-content hover:text-primary-content transition-colors">
              <ArrowLeft size={16} /> All notes
            </button>
            <span className="eyebrow hidden sm:inline">No. {pad(index + 1)} / {pad(notes.length)}</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onNavigate(index - 1)}
                disabled={!hasPrev}
                aria-label="Previous note"
                className="p-2 rounded-full text-secondary-content hover:text-primary-content hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => onNavigate(index + 1)}
                disabled={!hasNext}
                aria-label="Next note"
                className="p-2 rounded-full text-secondary-content hover:text-primary-content hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronRight size={18} />
              </button>
              <button onClick={onClose} aria-label="Close note" className="ml-2 p-2 rounded-full text-secondary-content hover:text-primary-content hover:bg-muted transition-colors">
                <X size={18} />
              </button>
            </div>
          </div>
        </header>

        <div key={note.slug} className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contents */}
          <aside className="hidden lg:block lg:col-span-3">
            <nav className="sticky top-32">
              <p className="eyebrow mb-5">Contents</p>
              <ol className="space-y-1 border-l border-border-color">
                {note.sections.map((section, i) => {
                  const active = activeId === sectionId(i);
                  return (
                    <li key={section.heading}>
                      <button
                        onClick={() => jumpTo(sectionId(i))}
                        className={`-ml-px block w-full text-left pl-4 py-1.5 border-l text-sm leading-snug transition-colors ${
                          active ? 'border-primary text-primary-content' : 'border-transparent text-secondary-content hover:text-primary-content'
                        }`}
                      >
                        {section.heading}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-10 text-xs text-secondary-content leading-relaxed">
                <kbd className="kbd">←</kbd> <kbd className="kbd">→</kbd> flip notes
                <br />
                <kbd className="kbd">Esc</kbd> close
              </p>
            </nav>
          </aside>

          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-8 max-w-[680px] min-w-0"
          >
            <p className="eyebrow mb-6">
              <span className="text-primary">{note.topic}</span> · {note.date} · {note.readTime}
            </p>
            <h1 className="font-serif font-normal text-4xl md:text-6xl leading-[1.04] tracking-tight text-primary-content mb-6">
              {note.title}
            </h1>
            <p className="font-serif italic text-xl md:text-2xl text-secondary-content leading-snug pb-12 mb-12 border-b border-border-color">
              {note.summary}
            </p>

            {note.sections.map((section, i) => (
              <section key={section.heading} id={sectionId(i)} data-section className="scroll-mt-24 mb-14">
                <h2 className="font-serif font-normal text-2xl md:text-3xl text-primary-content mb-5 flex items-baseline gap-3">
                  <span className="font-mono text-xs text-primary">§{i + 1}</span>
                  {section.heading}
                </h2>

                {section.paragraphs?.map((p, j) => (
                  <p key={j} className={`text-[17px] leading-[1.8] text-body-content mb-5 ${i === 0 && j === 0 ? 'dropcap' : ''}`}>
                    {renderInline(p)}
                  </p>
                ))}

                {section.list && (
                  <ul className="mb-5 space-y-3">
                    {section.list.map((item) => (
                      <li key={item} className="flex gap-4 text-[17px] leading-[1.7] text-body-content">
                        <span className="text-primary select-none">—</span>
                        <span>{renderInline(item)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.code && (
                  <figure className="my-8 rounded-lg border border-border-color bg-muted/60 overflow-hidden">
                    <figcaption className="flex items-center justify-between px-4 py-2 border-b border-border-color">
                      <span className="eyebrow">{section.code.lang}</span>
                      <button
                        onClick={() => copyCode(section.code.content, i)}
                        className="flex items-center gap-1.5 text-xs text-secondary-content hover:text-primary-content transition-colors"
                      >
                        {copied === i ? <Check size={13} className="text-primary" /> : <Copy size={13} />}
                        {copied === i ? 'Copied' : 'Copy'}
                      </button>
                    </figcaption>
                    <pre className="p-5 overflow-x-auto text-[13px] leading-relaxed font-mono text-primary-content">
                      <code>{section.code.content}</code>
                    </pre>
                  </figure>
                )}

                {section.aside && (
                  <aside className="my-8 pl-5 border-l-2 border-primary">
                    <p className="eyebrow mb-2">Margin note</p>
                    <p className="font-serif italic text-xl leading-snug text-secondary-content">{section.aside}</p>
                  </aside>
                )}
              </section>
            ))}

            <p className="font-mono text-xs text-secondary-content pt-8 border-t border-border-color">
              {note.tags.map((tag) => `#${tag.toLowerCase().replace(/\s+/g, '-')}`).join('  ')}
            </p>

            {/* Next / back */}
            <button
              onClick={() => (hasNext ? onNavigate(index + 1) : onClose())}
              className="group mt-12 w-full text-left rounded-xl border border-border-color p-6 md:p-8 hover:border-primary/60 transition-colors"
            >
              <p className="eyebrow mb-3">{hasNext ? 'Next note' : 'That was the last one'}</p>
              <p className="font-serif text-2xl md:text-3xl text-primary-content flex items-center justify-between gap-4">
                {hasNext ? notes[index + 1].title : 'Back to all notes'}
                <ArrowRight className="shrink-0 text-primary group-hover:translate-x-1 transition-transform" />
              </p>
            </button>
          </motion.article>
        </div>
      </div>
    </motion.div>
  );
}
