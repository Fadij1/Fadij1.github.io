import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Copy, Check } from 'lucide-react';
import { personalInfo } from '../data/portfolioData';

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable; the mailto link still works
    }
  };

  const links = [
    { label: 'LinkedIn', href: personalInfo.linkedin },
    { label: 'GitHub', href: personalInfo.github },
    { label: 'Résumé', href: personalInfo.resumeUrl },
  ];

  return (
    <section id="contact" className="py-32 md:py-44 border-t border-border-color">
      <div className="container mx-auto px-6 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <div data-build className="w-fit">
            <p className="eyebrow flex items-center gap-3 mb-8">
              <span className="text-primary">05</span>
              <span className="h-px w-8 bg-border-color" />
              Contact
            </p>
            <h2 className="font-serif font-normal text-5xl sm:text-7xl md:text-8xl leading-[0.98] tracking-tight text-primary-content max-w-4xl">
              <span className="block text-secondary-content">Have an idea in mind?</span>
              Let's work together.
            </h2>
            <p className="mt-8 text-lg text-secondary-content max-w-xl leading-relaxed">
              Whether it's a network protocol, an AI model or a full-stack product, I'm always happy to talk
              through a new engineering challenge.
            </p>
          </div>

          <div data-build className="mt-14 w-fit">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${personalInfo.email}`}
                className="link-underline font-serif text-3xl md:text-4xl text-primary-content hover:text-primary transition-colors pb-1"
              >
                {personalInfo.email}
              </a>
              <button
                onClick={copyEmail}
                aria-label="Copy email address"
                className="flex items-center gap-1.5 rounded-full border border-border-color px-3 py-1.5 text-xs text-secondary-content hover:text-primary-content hover:border-primary transition-colors"
              >
                {copied ? <Check size={13} className="text-primary" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <ul className="mt-12 flex flex-wrap gap-x-10 gap-y-3">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary-content hover:text-primary transition-colors"
                  >
                    {link.label}
                    <ArrowUpRight size={15} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
