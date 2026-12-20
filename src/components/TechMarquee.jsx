import { skills } from '../data/portfolioData';

// Endless ticker of technologies; pauses on hover.
export default function TechMarquee() {
  const items = [...new Set(
    Object.entries(skills)
      .filter(([category]) => category !== 'Soft Skills')
      .flatMap(([, list]) => list)
  )];

  const row = (ariaHidden) => (
    <div className="flex shrink-0 items-center" aria-hidden={ariaHidden}>
      {items.map((item) => (
        <span key={item} className="flex items-center font-mono text-sm md:text-base text-secondary-content whitespace-nowrap">
          <span className="px-6 hover:text-primary transition-colors">{item}</span>
          <span className="text-primary/60 text-xs">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative py-6 border-y border-border-color bg-surface/50 overflow-hidden group [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
