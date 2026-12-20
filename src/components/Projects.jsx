import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projects } from '../data/portfolioData';
import ProjectModal from './ProjectModal';
import { Cpu, Globe, Network, Bot, Brain, Layers, Server } from 'lucide-react';
import SectionHeading from './fx/SectionHeading';
import { trackSpotlight } from './fx/spotlight';

// Background icon per category; anything unknown falls back to a generic icon
const CATEGORY_ICONS = {
  Web: Globe,
  Embedded: Cpu,
  Networking: Network,
  AI: Bot,
  'Deep Learning': Brain,
  'Distributed Systems': Server,
};

export default function Projects() {
  const [filter, setFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  // Build filters from the project data so every category shows up automatically
  const categoryCounts = projects.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const categories = ['All', ...Object.keys(categoryCounts)];
  const countFor = (cat) => (cat === 'All' ? projects.length : categoryCounts[cat]);

  const filteredProjects = filter === 'All' 
    ? projects 
    : projects.filter(p => p.category === filter);

  return (
    <section id="projects" className="py-24 bg-surface/30">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between md:items-end mb-12 border-b border-border-color pb-6">
          <SectionHeading index="03" eyebrow="Lab" title="Interactive Project Lab" subtitle="Production-grade systems and simulations." className="" />
          
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mt-6 md:mt-0 md:justify-end">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border ${filter === cat ? 'text-background border-transparent' : 'bg-surface text-secondary-content hover:text-primary-content border-border-color'}`}
              >
                {filter === cat && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{cat}</span>
                <span className={`relative text-xs font-mono ${filter === cat ? 'opacity-80' : 'text-primary'}`}>{countFor(cat)}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
          <AnimatePresence>
            {filteredProjects.map((project) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                key={project.id}
                onClick={() => setSelectedProject(project)}
                onMouseMove={trackSpotlight}
                whileHover={{ y: -6 }}
                className="spotlight group cursor-pointer bg-surface border border-border-color rounded-xl p-6 transition-colors overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-25 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500">
                  {(() => {
                    const Icon = CATEGORY_ICONS[project.category] || Layers;
                    return <Icon size={100} />;
                  })()}
                </div>
                
                <div className="flex items-center gap-3 text-xs font-mono mb-3">
                  <span className="text-primary">{project.category}</span>
                  {project.date && <span className="text-secondary-content/70">· {project.date}</span>}
                </div>
                <h3 className="text-2xl font-bold text-primary-content mb-2">{project.title}</h3>
                <p className="text-secondary-content mb-6">{project.hook}</p>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tech.map(t => (
                    <span key={t} className="bg-muted text-body-content text-xs px-3 py-1 rounded-md border border-border-color">
                      {t}
                    </span>
                  ))}
                </div>
                
                <div className="text-primary text-sm font-medium flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                  View Architecture details &rarr;
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <ProjectModal 
        project={selectedProject} 
        isOpen={!!selectedProject} 
        onClose={() => setSelectedProject(null)} 
      />
    </section>
  );
}