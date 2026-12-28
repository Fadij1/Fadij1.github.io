import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { personalInfo, certificatesAndVolunteering } from '../data/portfolioData';
import SectionHeading from './fx/SectionHeading';

const FOCUS = [
  {
    title: 'AI & workflow automation',
    text: "Automated processes, n8n workflows and AI-agent integrations that streamline business operations under the 'We Automate It' initiative.",
  },
  {
    title: 'Full-stack development',
    text: 'Web applications, responsive dashboards and secure REST APIs with React, Node.js and friends.',
  },
  {
    title: 'Embedded systems',
    text: 'Low-level firmware, RTOS configuration and microcontroller programming for real-time applications.',
  },
];

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
};

export default function About() {
  const [showCerts, setShowCerts] = useState(false);
  const university = personalInfo.education[0];

  return (
    <section id="about" className="py-28 md:py-36">
      <div className="container mx-auto px-6 max-w-6xl grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionHeading index="01" eyebrow="About" title="About me" className="" />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-20">
          <motion.p
            {...reveal}
            transition={{ duration: 0.8 }}
            data-build
            className="font-serif text-3xl md:text-4xl leading-[1.2] text-primary-content"
          >
            I like systems you can reason about end to end — the interrupt that fires, the packet that drops,
            the model that decides. <span className="text-secondary-content">Most of my work lives where hardware meets intelligent software.</span>
          </motion.p>

          {/* What I do */}
          <div data-build>
            <p className="eyebrow mb-6">What I do</p>
            <ul className="border-t border-border-color">
              {FOCUS.map((f, i) => (
                <motion.li
                  key={f.title}
                  {...reveal}
                  transition={{ duration: 0.7, delay: i * 0.08 }}
                  className="group grid sm:grid-cols-12 gap-2 sm:gap-6 py-7 border-b border-border-color"
                >
                  <span className="sm:col-span-1 font-mono text-xs text-primary pt-2">0{i + 1}</span>
                  <h3 className="sm:col-span-4 font-serif text-2xl text-primary-content group-hover:italic">{f.title}</h3>
                  <p className="sm:col-span-7 text-secondary-content leading-relaxed">{f.text}</p>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Quick facts */}
          <motion.dl {...reveal} transition={{ duration: 0.7 }} data-build className="grid sm:grid-cols-3 gap-10">
            <div>
              <dt className="eyebrow mb-3">Education</dt>
              <dd className="text-primary-content">{university.degree}</dd>
              <dd className="text-secondary-content text-sm mt-1">{university.school}</dd>
              <dd className="text-secondary-content text-sm">{university.period.replace(/\d{2}\//g, '')} · GPA {university.gpa}</dd>
            </div>
            <div>
              <dt className="eyebrow mb-3">Languages</dt>
              {personalInfo.languages.map((lang) => (
                <dd key={lang.name} className="text-sm">
                  <span className="text-primary-content">{lang.name}</span>{' '}
                  <span className="text-secondary-content">— {lang.proficiency}</span>
                </dd>
              ))}
            </div>
            <div>
              <dt className="eyebrow mb-3">Based in</dt>
              <dd className="text-primary-content">{personalInfo.location}</dd>
              <dd className="text-secondary-content text-sm mt-1">{personalInfo.nationality}</dd>
            </div>
          </motion.dl>

          {/* Certificates, folded away */}
          <div data-build className="border-t border-border-color">
            <button
              onClick={() => setShowCerts((v) => !v)}
              aria-expanded={showCerts}
              className="group w-full flex items-center justify-between py-6 text-left"
            >
              <span className="font-serif text-2xl text-primary-content">
                Certificates & volunteering{' '}
                <span className="font-mono text-xs text-secondary-content align-middle">({certificatesAndVolunteering.length})</span>
              </span>
              <span className="flex items-center justify-center w-9 h-9 rounded-full border border-border-color group-hover:border-primary transition-colors">
                <Plus size={16} className={`transition-transform duration-300 ${showCerts ? 'rotate-45' : ''}`} />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {showCerts && (
                <motion.ul
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  {certificatesAndVolunteering.map((item) => {
                    const [name, by] = item.split(' By ');
                    return (
                      <li key={item} className="flex flex-col sm:flex-row sm:justify-between gap-1 py-3 border-b border-border-color text-sm last:mb-6">
                        <span className="text-primary-content">{name}</span>
                        {by && <span className="text-secondary-content">{by}</span>}
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
