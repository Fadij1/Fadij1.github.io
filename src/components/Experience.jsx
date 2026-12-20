import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { experience } from '../data/portfolioData';
import { Briefcase } from 'lucide-react';
import SectionHeading from './fx/SectionHeading';
import { trackSpotlight } from './fx/spotlight';

export default function Experience() {
  const timelineRef = useRef(null);
  // The timeline line fills in as you scroll through the section
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 75%', 'end 60%'] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <section id="experience" className="py-24 bg-background">
      <div className="container mx-auto px-6 max-w-4xl">
        <SectionHeading index="05" eyebrow="Experience" title="Professional Experience" subtitle="Where I've applied engineering principles in the real world." />

        <div ref={timelineRef} className="relative space-y-8">
          {/* Track + animated fill */}
          <div className="absolute top-0 bottom-0 left-5 md:left-1/2 w-0.5 -translate-x-1/2 bg-border-color" />
          <motion.div
            style={{ scaleY: lineScale }}
            className="absolute top-0 bottom-0 left-5 md:left-1/2 w-0.5 -translate-x-1/2 origin-top bg-gradient-to-b from-primary via-secondary to-primary"
          />

          {experience.map((exp, index) => (
            <motion.div
              initial={{ opacity: 0, x: index % 2 ? 40 : -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              key={index}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 }}
                className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full border border-primary/50 bg-surface text-primary shadow-lg shadow-primary/20 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2"
              >
                <span className="absolute inset-0 rounded-full border border-primary/40 animate-ping opacity-30" />
                <Briefcase size={18} />
              </motion.div>
              <div
                onMouseMove={trackSpotlight}
                className="spotlight w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-xl border border-border-color bg-surface/50 hover:bg-surface transition-colors"
              >
                <div className="flex flex-col md:flex-row justify-between md:items-center mb-2">
                  <h3 className="font-bold text-primary-content text-lg">{exp.role}</h3>
                  <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded mt-2 md:mt-0 inline-block md:inline w-max">{exp.period}</span>
                </div>
                <h4 className="text-sm font-medium text-secondary-content mb-4">{exp.company}</h4>
                <p className="text-body-content text-sm leading-relaxed">{exp.details}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
