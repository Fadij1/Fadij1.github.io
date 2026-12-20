import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '../data/portfolioData';
import ProjectModal from './ProjectModal';
import SectionHeading from './fx/SectionHeading';

const INITIAL_COUNT = 6;
const pad = (n) => String(n).padStart(2, '0');
const yearOf = (date) => (date ? date.split('/').pop() : '');

export default function Projects() {
  const [filter, setFilter] = useState('All');
  const [showAll, setShowAll] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Filters come from the project data so every category shows up automatically
  const categoryCounts = projects.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const categories = ['All', ...Object.keys(categoryCounts)];
  const countFor = (cat) => (cat === 'All' ? projects.length : categoryCounts[cat]);

  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter);
  const visible = filter === 'All' && !showAll ? filtered.slice(0, INITIAL_COUNT) : filtered;

  return (
    <section id="projects" className="py-28 md:py-36 border-t border-border-color">
      <div className="container mx-auto px-6 max-w-6xl">
        <SectionHeading
          index="02"
          eyebrow="Work"
          title="Selected work"
          subtitle="Systems I've designed and built — from silicon to the cloud. Open one for the details."
        />

        {/* Filters */}
        <div className="flex flex-wrap gap-x-6 gap-y-3 mb-10 text-sm">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`relative pb-1 transition-colors ${filter === cat ? 'text-primary-content' : 'text-secondary-content hover:text-primary-content'}`}
            >
              {cat} <sup className="font-mono text-[10px] text-primary">{countFor(cat)}</sup>
              {filter === cat && (
                <motion.span layoutId="work-filter" className="absolute left-0 right-0 -bottom-px h-px bg-primary" />
              )}
            </button>
          ))}
        </div>

        <ul className="border-t border-border-color">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((project) => (
              <motion.li
                key={project.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="border-b border-border-color"
              >
                <button
                  onClick={() => setSelectedProject(project)}
                  className="group w-full text-left grid grid-cols-12 gap-x-6 gap-y-2 py-7 items-baseline"
                >
                  <span className="col-span-2 md:col-span-1 font-mono text-xs text-secondary-content">
                    {pad(projects.indexOf(project) + 1)}
                  </span>
                  <span className="col-span-10 md:col-span-7">
                    <span className="block font-serif text-2xl md:text-3xl leading-tight text-primary-content group-hover:text-primary group-hover:translate-x-1.5 transition-all duration-500">
                      {project.title}
                    </span>
                    <span className="block mt-2 text-sm text-secondary-content max-w-lg">{project.hook}</span>
                  </span>
                  <span className="hidden md:block md:col-span-2 text-sm text-secondary-content">{project.category}</span>
                  <span className="col-span-10 col-start-3 md:col-start-auto md:col-span-2 flex items-center md:justify-end gap-4 text-sm text-secondary-content">
                    <span className="md:hidden">{project.category} ·</span>
                    <span className="font-mono text-xs">{yearOf(project.date)}</span>
                    <ArrowUpRight size={18} className="text-primary-content group-hover:text-primary group-hover:rotate-45 transition-all duration-300" />
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {filter === 'All' && filtered.length > INITIAL_COUNT && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="link-underline mt-10 text-sm font-medium text-primary-content pb-0.5"
          >
            {showAll ? 'Show fewer' : `View all ${filtered.length} projects`}
          </button>
        )}
      </div>

      <ProjectModal
        project={selectedProject}
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
