import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { projects } from '../data/portfolioData';
import labPreview from '../lab/preview.webp';
import SectionHeading from './fx/SectionHeading';

// The projects themselves live in the lab (/lab/), an interactive book built from the
// `projects` array in portfolioData.js. This section only points there.
export default function Projects() {
  const categories = [...new Set(projects.map((p) => p.category))];

  return (
    <section id="projects" className="py-28 md:py-36 border-t border-border-color">
      <div className="container mx-auto px-6 max-w-6xl">
        <SectionHeading
          index="02"
          eyebrow="Work"
          title="Selected work"
          subtitle="All of Fady's projects live in the lab: one interactive book, data science and AI first."
        />

        <motion.a
          href="/lab/"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="group block overflow-hidden rounded-2xl border border-border-color bg-[#050507]"
        >
          <div className="overflow-hidden">
            <img
              src={labPreview}
              alt="The lab: an open book of projects on a dark wooden desk, with a page mid-turn"
              width="1600"
              height="840"
              loading="lazy"
              className="block w-full aspect-[4/3] md:aspect-[40/21] object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex flex-col gap-6 border-t border-white/10 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <p className="font-serif text-3xl leading-tight text-[#e8e4da]">{projects.length} projects, one book</p>
              <p className="mt-2 text-sm text-[#8d95a8]">{categories.join('  ·  ')}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#d4b06a] px-6 py-2.5 text-sm font-semibold text-[#0c1424] md:self-auto">
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /> to lab
            </span>
          </div>
        </motion.a>
      </div>
    </section>
  );
}
