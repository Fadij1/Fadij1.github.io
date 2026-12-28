import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { personalInfo, projects } from '../data/portfolioData';
import ProjectModal from '../components/ProjectModal';
import { buildPages, loadPages } from './pages';

export default function LabPage() {
  const stage = useRef(null);
  const lab = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | failed
  const [step, setStep] = useState(0);
  const [pages] = useState(buildPages);
  const [project, setProject] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [{ createLab }] = await Promise.all([import('./scene'), loadPages(pages)]);
        if (cancelled) return;
        const created = await createLab(stage.current, pages, {
          reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
          onChange: setStep,
          onAction: (a) => (a.type === 'project' ? setProject(a.project) : window.open(a.href, '_blank', 'noreferrer')),
        });
        if (cancelled) return created.dispose();
        lab.current = created;
        setStatus('ready');
      } catch (error) {
        console.error('The lab could not start', error);
        if (!cancelled) setStatus('failed');
      }
    })();
    return () => {
      cancelled = true;
      lab.current?.dispose();
      lab.current = null;
    };
  }, [pages]);

  useEffect(() => lab.current?.setPaused(!!project), [project]);
  const closeProject = useCallback(() => setProject(null), []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (project || !lab.current || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') lab.current.forward();
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') lab.current.backward();
      else if (e.key === 'Home') lab.current.goTo(1);
      else if (e.key === 'End') lab.current.goTo(lab.current.lastStep - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project]);

  const lastStep = pages.length / 2 + 1;
  const spread = step === 0 ? 'Book closed' : step === lastStep ? 'Back cover' : `${pages[2 * step - 2].label}; ${pages[2 * step - 1].label}`;
  const srControl = 'sr-only focus:not-sr-only focus:rounded-md focus:bg-white focus:px-3 focus:py-1.5 focus:text-sm focus:text-black';

  return (
    <MotionConfig reducedMotion="user">
      <main className="dark fixed inset-0 overflow-hidden bg-[#050507] text-white select-none">
        <div ref={stage} className={`absolute inset-0 transition-opacity duration-1000 ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`} />

        <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-6 md:px-12 md:py-9">
          <a href="/" title="Back to the portfolio" className="pointer-events-auto flex items-center gap-2 text-lg font-semibold tracking-[-0.045em] md:text-xl">
            <svg viewBox="0 0 20 20" className="h-[0.85em] w-[0.85em]" aria-hidden="true">
              <circle cx="10" cy="10" r="10" fill="#fff" />
              <path d="M7.8 5.8 12.6 10l-4.8 4.2" fill="none" stroke="#050507" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Fady.dev
          </a>
          <a href={`mailto:${personalInfo.email}`} className="pointer-events-auto rounded-[5px] bg-white px-5 py-2 text-sm font-medium tracking-[-0.02em] text-[#050507] transition-colors hover:bg-[#dfe3ff]">
            Get in touch
          </a>
        </header>

        {status !== 'failed' && (
          <div
            className={`pointer-events-none absolute left-6 top-24 z-10 transition-opacity duration-500 md:left-12 md:top-[17%] ${status === 'ready' && step === 0 ? 'opacity-100' : 'opacity-0'}`}
          >
            <h1 className="text-[clamp(1.9rem,3.5vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.05em]">
              Interactive lab
              <br />
              that you can explore
            </h1>
            <p className="mt-4 text-[13px] tracking-[-0.02em] text-white/80 md:text-sm">
              <span className="[@media(hover:none)]:hidden">Click on pages to turn them, hover to see projects in motion</span>
              <span className="hidden [@media(hover:none)]:inline">Tap to open, swipe to flip through</span>
            </p>
          </div>
        )}

        {status === 'loading' && <p className="absolute inset-0 grid place-items-center text-sm text-white/50">Opening the lab…</p>}

        {status === 'ready' && (
          <nav aria-label="Book" className="absolute bottom-6 left-6 z-10 flex gap-2">
            <p className="sr-only" aria-live="polite">{spread}</p>
            <button className={srControl} onClick={() => lab.current?.backward()}>Previous page</button>
            <button className={srControl} onClick={() => lab.current?.forward()}>Next page</button>
            {projects.map((p) => (
              <button key={p.id} className={srControl} onClick={() => setProject(p)}>{p.title}</button>
            ))}
          </nav>
        )}

        {/* Without WebGL the same projects are still here as a plain list */}
        {status === 'failed' && (
          <div className="absolute inset-0 overflow-y-auto px-6 pb-16 pt-28 md:px-12">
            <h1 className="text-4xl font-semibold tracking-[-0.05em]">All projects</h1>
            <p className="mt-3 text-sm text-white/70">The interactive book needs WebGL, which is not available in this browser.</p>
            <ul className="mt-10 max-w-3xl border-t border-white/15">
              {projects.map((p) => (
                <li key={p.id} className="border-b border-white/15">
                  <button onClick={() => setProject(p)} className="w-full py-5 text-left hover:text-white/70">
                    <span className="block text-xl">{p.title}</span>
                    <span className="mt-1 block text-sm text-white/60">{p.hook}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ProjectModal project={project} isOpen={!!project} onClose={closeProject} />
      </main>
    </MotionConfig>
  );
}
