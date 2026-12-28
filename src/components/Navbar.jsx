import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, ArrowUpRight } from 'lucide-react';
import { personalInfo } from '../data/portfolioData';
import TerminalHint from './TerminalHint';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = [
  { name: 'About', href: '#about' },
  { name: 'Work', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Contact', href: '#contact' },
];

export default function Navbar({ toggleTheme, isDark, onOpenTerminal, showHint, onDismissHint, terminalDiscovered }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        isScrolled ? 'bg-background/80 backdrop-blur-md border-b border-border-color py-4' : 'bg-transparent py-7'
      }`}
    >
      <div data-build="opening" data-build-fit="content" className="container mx-auto px-6 max-w-6xl flex justify-between items-center">
        <div className="relative">
          <button
            onClick={onOpenTerminal}
            className="group flex items-baseline gap-2 text-primary-content"
            title="Open the terminal"
            aria-label="Open Terminal"
          >
            <span className="relative font-mono text-xs text-primary">
              &gt;_
              {!terminalDiscovered && (
                <span className="absolute -top-1 -right-1.5 flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-70" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
                </span>
              )}
            </span>
            <span className="font-serif text-2xl leading-none">
              Fady<span className="text-primary">.dev</span>
            </span>
          </button>
          <TerminalHint show={showHint} onOpen={onOpenTerminal} onDismiss={onDismissHint} />
        </div>

        <div className="flex items-center gap-2.5 md:gap-9">
          {NAV_LINKS.map((link) => (
            <a key={link.name} href={link.href} className="hidden md:inline link-underline text-sm text-secondary-content hover:text-primary-content transition-colors pb-0.5">
              {link.name}
            </a>
          ))}
          <ThemeToggle isDark={isDark} onToggle={toggleTheme} className="h-12 -my-2" />
          <div className="flex items-center gap-2.5">
            <a
              href="/lab/"
              title="All projects, in an interactive book"
              className="group inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold rounded-full border border-primary/60 text-primary px-3 md:px-4 py-1.5 hover:bg-primary hover:text-on-primary transition"
            >
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" /> to lab
            </a>
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1 text-sm font-semibold rounded-full bg-primary text-on-primary px-4 py-1.5 hover:brightness-110 transition"
            >
              Résumé <ArrowUpRight size={14} />
            </a>
          </div>
          <button
            className="md:hidden text-primary-content p-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden absolute top-full left-0 w-full bg-background border-b border-border-color px-6 py-8 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link, i) => (
              <motion.a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="font-serif text-3xl text-primary-content py-1.5"
              >
                {link.name}
              </motion.a>
            ))}
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="mt-4 inline-flex items-center gap-1 text-sm text-primary"
            >
              Résumé <ArrowUpRight size={14} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
