import { motion } from 'framer-motion';
import { skills } from '../data/portfolioData';
import SectionHeading from './fx/SectionHeading';

export default function Skills() {
  return (
    <section id="skills" className="py-28 md:py-36 border-t border-border-color">
      <div className="container mx-auto px-6 max-w-6xl grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <SectionHeading
            index="04"
            eyebrow="Skills"
            title="Skills and tools"
            subtitle="Languages, frameworks and tools I reach for."
            className=""
          />
        </div>

        <dl data-build className="lg:col-span-8 border-t border-border-color">
          {Object.entries(skills).map(([category, list], index) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: index * 0.06 }}
              className="grid sm:grid-cols-12 gap-2 sm:gap-6 py-6 border-b border-border-color"
            >
              <dt className="sm:col-span-4 eyebrow pt-1">{category}</dt>
              <dd className="sm:col-span-8 flex flex-wrap gap-y-1 leading-relaxed">
                {list.map((skill, i) => (
                  <span key={skill} className="whitespace-nowrap">
                    <span className="text-body-content hover:text-primary transition-colors cursor-default">{skill}</span>
                    {i < list.length - 1 && <span className="text-border-color mx-2.5">/</span>}
                  </span>
                ))}
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
