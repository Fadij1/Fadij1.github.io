import { motion } from 'framer-motion';

// Editorial-style section heading: "01 —— EYEBROW", title, subtitle; blurs in on scroll.
export default function SectionHeading({ index, eyebrow, title, subtitle, icon, center = false, className = 'mb-12' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`${className} ${center ? 'text-center' : ''}`}
    >
      <div className={`flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-primary mb-3 ${center ? 'justify-center' : ''}`}>
        <span>{index}</span>
        <motion.span
          className="h-px w-10 bg-primary/60 origin-left"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
        />
        <span>{eyebrow}</span>
      </div>
      <h2 className={`text-3xl md:text-4xl font-bold text-primary-content mb-2 tracking-tight flex items-center gap-3 ${center ? 'justify-center' : ''}`}>
        {icon}
        {title}
      </h2>
      {subtitle && <p className="text-secondary-content">{subtitle}</p>}
    </motion.div>
  );
}
