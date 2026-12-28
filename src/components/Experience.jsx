import { motion } from 'framer-motion';
import { experience } from '../data/portfolioData';
import SectionHeading from './fx/SectionHeading';

export default function Experience() {
  return (
    <section id="experience" className="py-28 md:py-36 border-t border-border-color">
      <div className="container mx-auto px-6 max-w-6xl">
        <SectionHeading
          index="03"
          eyebrow="Career"
          title="Experience"
          subtitle="Internships and programs where I've applied engineering in the real world."
        />

        <ol className="border-t border-border-color">
          {experience.map((exp, index) => {
            const [company, place] = exp.company.split(' - ');
            return (
              <motion.li
                key={exp.role + exp.period}
                data-build
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="group grid md:grid-cols-12 gap-3 md:gap-8 py-10 border-b border-border-color"
              >
                <div className="md:col-span-3">
                  <p className="font-mono text-xs text-primary">{exp.period}</p>
                  {place && <p className="mt-1 text-sm text-secondary-content">{place}</p>}
                </div>
                <div className="md:col-span-9">
                  <h3 className="font-serif text-2xl md:text-3xl leading-tight text-primary-content">{exp.role}</h3>
                  <p className="mt-1 text-secondary-content">{company}</p>
                  <p className="mt-5 text-body-content leading-relaxed max-w-2xl">{exp.details}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
