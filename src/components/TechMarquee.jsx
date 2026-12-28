import { skills } from '../data/portfolioData';

// A slow, quiet ticker of technologies; pauses on hover.
export default function TechMarquee() {
  const items = [...new Set(
    Object.entries(skills)
      .filter(([category]) => category !== 'Soft Skills')
      .flatMap(([, list]) => list)
  )];

  const row = (ariaHidden) => (
    <div className="flex shrink-0 items-center" aria-hidden={ariaHidden}>
      {items.map((item) => (
        <span key={item} className="flex items-center whitespace-nowrap">
          <span className="px-7 font-serif italic text-2xl text-secondary-content hover:text-primary transition-colors">{item}</span>
          <span className="text-border-color">/</span>
        </span>
      ))}
    </div>
  );

  return (
    <div data-build className="relative py-7 border-y border-border-color overflow-hidden group [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
