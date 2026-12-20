import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PersonalInfo from './components/PersonalInfo';
import LoadingScreen from './components/LoadingScreen';
import Services from './components/Services';
import GithubStats from './components/GithubStats';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Contact from './components/Contact';
import ScrollToTop from './components/ScrollToTop';
import Blog from './components/Blog';
import Footer from './components/Footer';
import TechMarquee from './components/TechMarquee';
import ScrollProgress from './components/fx/ScrollProgress';
import { useState, useEffect, useCallback } from 'react';
import InteractiveTerminal from './components/InteractiveTerminal';
import { AnimatePresence, MotionConfig } from 'framer-motion';

const HINT_DELAY_MS = 2500;
const HINT_DURATION_MS = 15000;

function App() {
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') !== 'light');
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [terminalDiscovered, setTerminalDiscovered] = useState(
    () => localStorage.getItem('terminalDiscovered') === 'true'
  );
  const [hintVisible, setHintVisible] = useState(false);

  // Apply theme class to the HTML document body
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = useCallback(() => setIsDark((d) => !d), []);
  const finishLoading = useCallback(() => setLoading(false), []);

  const openTerminal = useCallback(() => {
    setIsTerminalOpen(true);
    setHintVisible(false);
    setTerminalDiscovered(true);
    localStorage.setItem('terminalDiscovered', 'true');
  }, []);

  // Point new visitors at the terminal easter egg shortly after the page loads
  useEffect(() => {
    if (loading || terminalDiscovered) return;
    const show = setTimeout(() => setHintVisible(true), HINT_DELAY_MS);
    const hide = setTimeout(() => setHintVisible(false), HINT_DELAY_MS + HINT_DURATION_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [loading, terminalDiscovered]);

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
        <div className="min-h-screen transition-colors duration-300 bg-background text-primary-content selection:bg-primary/30 selection:text-primary-content">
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
            <PersonalInfo />
            <Services />
            <GithubStats />
            <Projects />
            <Blog />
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
