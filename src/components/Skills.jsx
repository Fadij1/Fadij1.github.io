import { motion } from 'framer-motion';
import { skills } from '../data/portfolioData';
import SectionHeading from './fx/SectionHeading';
import { trackSpotlight } from './fx/spotlight';

export default function Skills() {
  return (
    <section id="skills" className="py-24 bg-surface/30">
      <div className="container mx-auto px-6 max-w-5xl">
        <SectionHeading center index="06" eyebrow="Skills" title="Technical Arsenal" subtitle="Languages, frameworks, and tools I use to build systems." />

        <div className="grid md:grid-cols-2 gap-8">
          {Object.entries(skills).map(([category, skillList], index) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              key={category} 
              onMouseMove={trackSpotlight}
              className="spotlight bg-surface border border-border-color rounded-xl p-8"
            >
              <h3 className="text-xl font-bold text-primary-content mb-6 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
                {category}
              </h3>
              <div className="flex flex-wrap gap-3">
                {skillList.map((skill, i) => (
                  <motion.span
                    key={skill}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.04 }}
                    whileHover={{ y: -3 }}
                    className="px-4 py-2 bg-background border border-border-color text-body-content rounded-lg text-sm font-medium hover:border-primary/50 hover:text-primary hover:shadow-md hover:shadow-primary/10 transition-colors cursor-default"
                  >
                    {skill}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}