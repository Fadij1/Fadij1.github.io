import { motion } from 'framer-motion';

// Editorial section heading: "01 —— About", a serif title and an optional subtitle.
export default function SectionHeading({ index, eyebrow, title, subtitle, className = 'mb-14' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      data-build
      className={`w-fit ${className}`}
    >
      <div className="eyebrow flex items-center gap-3 mb-5">
        <span className="text-primary">{index}</span>
        <motion.span
          className="h-px w-8 bg-border-color origin-left"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-serif font-normal text-4xl md:text-5xl leading-[1.05] tracking-tight text-primary-content">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-secondary-content max-w-md leading-relaxed">{subtitle}</p>}
    </motion.div>
  );
}
