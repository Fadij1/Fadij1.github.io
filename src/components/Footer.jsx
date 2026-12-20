import { personalInfo } from '../data/portfolioData';

export default function Footer({ onOpenTerminal }) {
  return (
    <footer className="border-t border-border-color bg-background py-8 text-center">
      <div className="container mx-auto px-6">
        <p className="text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
        </p>
        <p className="text-gray-600 text-xs mt-2 font-mono">
          Engineered with React, Vite & Tailwind CSS.
        </p>
        <button
          onClick={onOpenTerminal}
          className="mt-4 inline-flex items-center gap-2 text-xs font-mono text-secondary-content hover:text-primary transition-colors"
        >
          <span className="text-primary">{'>'}</span> psst — press <kbd className="kbd">`</kbd> or <kbd className="kbd">Ctrl</kbd>+<kbd className="kbd">K</kbd> anywhere for a hidden terminal
        </button>
      </div>
    </footer>
  );
}
