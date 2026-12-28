import { personalInfo } from '../data/portfolioData';

export default function Footer({ onOpenTerminal }) {
  return (
    <footer className="border-t border-border-color py-10">
      <div data-build data-build-fit="content" className="container mx-auto px-6 max-w-6xl flex flex-col md:flex-row gap-4 md:items-center justify-between text-sm text-secondary-content">
        <p>
          &copy; {new Date().getFullYear()} {personalInfo.name}
        </p>
        <button onClick={onOpenTerminal} className="text-left hover:text-primary-content transition-colors">
          <span className="font-serif italic text-primary">psst</span> — press <kbd className="kbd">`</kbd> anywhere for a hidden terminal
        </button>
        <a href="#top" className="link-underline hover:text-primary-content transition-colors pb-0.5 w-max">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
