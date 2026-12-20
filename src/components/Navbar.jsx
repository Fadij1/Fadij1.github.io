import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Terminal as TerminalIcon, Sun, Moon } from 'lucide-react';
import { personalInfo } from '../data/portfolioData';
import TerminalHint from './TerminalHint';

export default function Navbar({ toggleTheme, isDark, onOpenTerminal, showHint, onDismissHint, terminalDiscovered }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Services', href: '#services' },
    { name: 'About', href: '#about' },
    { name: 'Lab', href: '#projects' },
    { name: 'Experience', href: '#experience' },
    { name: 'Notes', href: '#notes' },
    { name: 'Skills', href: '#skills' },
    { name: 'Contact', href: '#contact' },
  ];

  const ThemeIcon = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={isDark ? 'sun' : 'moon'}
        className="block"
        initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.25 }}
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </motion.span>
    </AnimatePresence>
  );

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-background/80 backdrop-blur-md border-b border-border-color py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center">
        <div className="relative">
          <button
            onClick={onOpenTerminal}
            className="flex items-center gap-2 text-primary-content font-bold text-xl group cursor-pointer"
            title="Open Terminal"
            aria-label="Open Terminal"
          >
            <span className="relative">
              <TerminalIcon className="text-primary group-hover:brightness-125 group-hover:-rotate-6 transition-all" />
              {!terminalDiscovered && (
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
                </span>
              )}
            </span>
            <span>
              Fady<span className="text-primary">.dev</span>
              <span className="text-primary animate-pulse">_</span>
            </span>
          </button>
          <TerminalHint show={showHint} onOpen={onOpenTerminal} onDismiss={onDismissHint} />
        </div>

        <div className="hidden md:flex items-center gap-6">
          <div className="relative z-0 flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onMouseEnter={() => setHovered(link.name)}
                className="relative px-3 py-1.5 text-sm font-medium text-secondary-content hover:text-primary-content transition-colors"
              >
                {hovered === link.name && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-muted border border-border-color"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                {link.name}
              </a>
            ))}
          </div>

          <button
            onClick={toggleTheme}
            className="text-secondary-content hover:text-primary transition-colors"
            aria-label="Toggle Theme"
          >
            {ThemeIcon}
          </button>

          <a
            href={personalInfo.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium border border-primary text-primary px-4 py-2 rounded-md hover:bg-primary hover:text-background transition-colors"
          >
            Resume
          </a>
        </div>

        <div className="md:hidden flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="text-secondary-content hover:text-primary"
            aria-label="Toggle Theme"
          >
            {ThemeIcon}
          </button>

          <button
            className="text-secondary-content hover:text-primary-content p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="md:hidden absolute top-full left-0 w-full bg-surface border-b border-border-color p-6 flex flex-col gap-4 shadow-xl"
          >
            {navLinks.map((link, i) => (
              <motion.a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="text-body-content hover:text-primary-content font-medium block w-full py-2"
              >
                {link.name}
              </motion.a>
            ))}

            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-center font-medium border border-primary text-primary px-4 py-3 rounded-md hover:bg-primary/10 transition-colors mt-2"
            >
              Resume
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
