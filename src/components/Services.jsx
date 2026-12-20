import { motion } from 'framer-motion';
import { Workflow, Code2, Cpu } from 'lucide-react';
import SectionHeading from './fx/SectionHeading';
import { trackSpotlight } from './fx/spotlight';

export default function Services() {
  const services = [
    {
      title: "AI & Workflow Automation",
      description: "Building scalable automated processes, n8n workflows, and AI agent integrations to streamline business operations under the 'We Automate It' initiative.",
      icon: <Workflow size={32} />
    },
    {
      title: "Full-Stack Development",
      description: "Architecting robust web applications, responsive dashboards, and secure RESTful APIs using modern frameworks like React and Node.js.",
      icon: <Code2 size={32} />
    },
    {
      title: "Embedded Systems",
      description: "Developing low-level hardware solutions, RTOS configurations, and micro-controller programming for real-time applications.",
      icon: <Cpu size={32} />
    }
  ];

  return (
    <section id="services" className="py-24 bg-surface border-y border-border-color">
      <div className="container mx-auto px-6 max-w-6xl">
        <SectionHeading center index="02" eyebrow="Services" title="Services & Expertise" subtitle="Freelance solutions and technical consulting." />
        <div className="grid md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              onMouseMove={trackSpotlight}
              whileHover={{ y: -6 }}
              className="spotlight bg-background border border-border-color p-6 rounded-xl transition-colors group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">
                  {service.icon}
                </div>
                <span className="font-mono text-xs text-secondary-content/60">0{index + 1}</span>
              </div>
              <h3 className="text-xl font-bold text-primary-content mb-3">{service.title}</h3>
              <p className="text-secondary-content text-sm leading-relaxed">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}