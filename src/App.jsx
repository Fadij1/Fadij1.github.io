import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import LoadingScreen from './components/LoadingScreen';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import TechMarquee from './components/TechMarquee';
import ScrollProgress from './components/fx/ScrollProgress';
import ScrollToTop from './components/ScrollToTop';
import { useState, useEffect, useCallback } from 'react';
import InteractiveTerminal from './components/InteractiveTerminal';
import { AnimatePresence, MotionConfig } from 'framer-motion';

const HINT_DELAY_MS = 2500;
const HINT_DURATION_MS = 15000;

// Set the theme class before the first paint. After that ThemeToggle flips it, in
// time with its animation.
const startsDark = localStorage.getItem('theme') !== 'light';
document.documentElement.classList.toggle('dark', startsDark);

function App() {
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(startsDark);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  // Whether the terminal was opened this visit (only hides the pulsing dot on the logo)
  const [terminalDiscovered, setTerminalDiscovered] = useState(
    () => sessionStorage.getItem('terminalDiscovered') === 'true'
  );
  const [hintVisible, setHintVisible] = useState(false);

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = useCallback(() => setIsDark((d) => !d), []);
  const finishLoading = useCallback(() => setLoading(false), []);

  const openTerminal = useCallback(() => {
    setIsTerminalOpen(true);
    setHintVisible(false);
    setTerminalDiscovered(true);
    sessionStorage.setItem('terminalDiscovered', 'true');
  }, []);

  // On every page load, point people at the terminal easter egg shortly after the intro
  useEffect(() => {
    if (loading) return;
    const show = setTimeout(() => setHintVisible(true), HINT_DELAY_MS);
    const hide = setTimeout(() => setHintVisible(false), HINT_DELAY_MS + HINT_DURATION_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [loading]);

  // Keyboard shortcut: ` or Ctrl/Cmd+K opens the terminal
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
      if (e.key === '`' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        openTerminal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTerminal]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {loading && <LoadingScreen onComplete={finishLoading} />}
      </AnimatePresence>

      {!loading && (
        <div className="min-h-screen transition-colors duration-300 bg-background text-primary-content">
          <ScrollProgress />
          <Navbar
            toggleTheme={toggleTheme}
            isDark={isDark}
            onOpenTerminal={openTerminal}
            showHint={hintVisible}
            onDismissHint={() => setHintVisible(false)}
            terminalDiscovered={terminalDiscovered}
          />

          <AnimatePresence>
            {isTerminalOpen && (
              <InteractiveTerminal
                isOpen={isTerminalOpen}
                onClose={() => setIsTerminalOpen(false)}
                onToggleTheme={toggleTheme}
              />
            )}
          </AnimatePresence>

          <main>
            <Hero />
            <TechMarquee />
            <About />
            <Projects />
            <Experience />
            <Skills />
            <Contact />
          </main>
          <Footer onOpenTerminal={openTerminal} />
          <ScrollToTop />
        </div>
      )}
    </MotionConfig>
  );
}

export default App;
