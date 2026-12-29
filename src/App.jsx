import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import TechMarquee from './components/TechMarquee';
import AgentIntro from './components/fx/AgentIntro';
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

// The agent cursors play when the site is opened or refreshed. They stay out of the way when
// coming back from the lab, following a link to a section, or preferring less motion.
function shouldPlayIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const type = performance.getEntriesByType('navigation')[0]?.type;
  if (type === 'reload') return true;
  const fromThisSite = document.referrer.startsWith(`${window.location.origin}/`);
  return type !== 'back_forward' && !fromThisSite && !window.location.hash;
}

const playIntro = shouldPlayIntro();
if (playIntro) {
  // The agents start building at the top of the page, so a refresh starts there
  history.scrollRestoration = 'manual';
  if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
}

function App() {
  const [introPlaying, setIntroPlaying] = useState(playIntro);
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
  const finishIntro = useCallback(() => {
    setIntroPlaying(false);
    history.scrollRestoration = 'auto';
  }, []);

  const openTerminal = useCallback(() => {
    setIsTerminalOpen(true);
    setHintVisible(false);
    setTerminalDiscovered(true);
    sessionStorage.setItem('terminalDiscovered', 'true');
  }, []);

  // The page is rendered too late for the browser to follow a section link by itself
  useEffect(() => {
    if (playIntro || window.scrollY > 0 || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  // On every page load, point people at the terminal easter egg shortly after the intro.
  // Scrolling closes it, or keeps it from opening, so it never covers what they came to read.
  useEffect(() => {
    if (introPlaying) return;
    const show = setTimeout(() => setHintVisible(true), HINT_DELAY_MS);
    const hide = setTimeout(() => setHintVisible(false), HINT_DELAY_MS + HINT_DURATION_MS);
    const cancel = () => {
      clearTimeout(show);
      clearTimeout(hide);
      window.removeEventListener('scroll', close);
    };
    const close = () => {
      cancel();
      setHintVisible(false);
    };
    window.addEventListener('scroll', close, { passive: true });
    return cancel;
  }, [introPlaying]);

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
      {introPlaying && <AgentIntro onDone={finishIntro} />}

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
          <Hero builtByIntro={playIntro} />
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
    </MotionConfig>
  );
}

export default App;
