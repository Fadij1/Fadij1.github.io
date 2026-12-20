import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { notes } from '../../data/notes';
import SectionHeading from '../fx/SectionHeading';
import NoteReader from './NoteReader';

const pad = (n) => String(n).padStart(2, '0');
const READ_KEY = 'readNotes';

// Open a note straight from a shared link like /#note/<slug>
const indexFromHash = () => {
  const match = window.location.hash.match(/^#note\/(.+)$/);
  if (!match) return null;
  const i = notes.findIndex((n) => n.slug === match[1]);
  return i >= 0 ? i : null;
};

export default function Notes() {
  const [topic, setTopic] = useState('All');
  const [openIndex, setOpenIndex] = useState(indexFromHash);
  const [readSlugs, setReadSlugs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(READ_KEY)) || [];
    } catch {
      return [];
    }
  });

  const topics = ['All', ...new Set(notes.map((n) => n.topic))];
  const visible = notes
    .map((note, i) => ({ note, i }))
    .filter(({ note }) => topic === 'All' || note.topic === topic);

  const openNote = useCallback((i) => {
    const slug = notes[i].slug;
    setOpenIndex(i);
    window.history.replaceState(null, '', `#note/${slug}`);
    setReadSlugs((prev) => {
      if (prev.includes(slug)) return prev;
      const next = [...prev, slug];
      localStorage.setItem(READ_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const closeNote = useCallback(() => {
    setOpenIndex(null);
    window.history.replaceState(null, '', '#notes');
  }, []);

  return (
    <section id="notes" className="py-28 md:py-36 border-t border-border-color">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <SectionHeading
            index="04"
            eyebrow="Notes"
            title="Technical notes"
            subtitle="Short write-ups from things I've built, broken and fixed. Open one to read."
            className=""
          />
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {topics.map((t) => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className={`relative pb-1 transition-colors ${topic === t ? 'text-primary-content' : 'text-secondary-content hover:text-primary-content'}`}
              >
                {t}
                {topic === t && (
                  <motion.span layoutId="notes-topic" className="absolute left-0 right-0 -bottom-px h-px bg-primary" />
                )}
              </button>
            ))}
          </div>
        </div>

        <ol className="border-t border-border-color">
          <AnimatePresence initial={false}>
            {visible.map(({ note, i }) => {
              const isRead = readSlugs.includes(note.slug);
              return (
                <motion.li
                  key={note.slug}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="border-b border-border-color"
                >
                  <button
                    onClick={() => openNote(i)}
                    className="group w-full text-left grid grid-cols-12 gap-x-6 gap-y-3 py-9 md:py-10 items-baseline"
                  >
                    <span className="col-span-12 md:col-span-2 eyebrow flex md:flex-col gap-3 md:gap-2">
                      <span className="text-primary">No. {pad(i + 1)}</span>
                      <span>{note.date}</span>
                    </span>

                    <span className="col-span-12 md:col-span-7">
                      <span className="block font-serif text-3xl md:text-4xl leading-[1.1] text-primary-content group-hover:translate-x-1.5 transition-transform duration-500">
                        {note.title}
                      </span>
                      <span className="block mt-3 text-secondary-content leading-relaxed max-w-xl">
                        {note.summary}
                      </span>
                    </span>

                    <span className="col-span-12 md:col-span-3 flex md:justify-end items-center gap-4 text-sm text-secondary-content">
                      {isRead && <span className="eyebrow text-primary">Read</span>}
                      <span>{note.readTime}</span>
                      <span className="flex items-center justify-center w-10 h-10 rounded-full border border-border-color group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
                        <ArrowUpRight size={16} className="group-hover:rotate-45 transition-transform duration-300" />
                      </span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      </div>

      <AnimatePresence>
        {openIndex !== null && (
          <NoteReader key="reader" notes={notes} index={openIndex} onClose={closeNote} onNavigate={openNote} />
        )}
      </AnimatePresence>
    </section>
  );
}
