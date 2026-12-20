import { motion, useMotionValue, useSpring } from 'framer-motion';
import { personalInfo, projects, experience, skills, certificatesAndVolunteering } from '../data/portfolioData';
import { Terminal, Download, ArrowRight, MapPin } from 'lucide-react';
import NeuralNetBackground from './fx/NeuralNetBackground';
import RotatingWord from './fx/RotatingWord';
import CountUp from './fx/CountUp';

const ROLES = ['Intelligent Systems.', 'Embedded Firmware.', 'AI Agents.', 'Full-Stack Apps.', 'Network Protocols.'];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

export default function Hero() {
  // Soft glow that trails the cursor
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);
  const glowX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const glowY = useSpring(mouseY, { stiffness: 60, damping: 20 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - 300);
    mouseY.set(e.clientY - rect.top - 300);
  };

  const totalSkills = new Set(Object.values(skills).flat()).size;
  const stats = [
    { value: projects.length, label: 'Projects across AI, embedded, web & networking' },
    { value: experience.length, label: 'Internships & international programs' },
    { value: totalSkills, suffix: '+', label: 'Languages, frameworks & tools' },
    { value: certificatesAndVolunteering.length, label: 'Certificates & volunteering roles' },
  ];

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden"
    >
      {/* Background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Drifting aurora light */}
      <div className="absolute -top-40 -left-40 w-[36rem] h-[36rem] rounded-full bg-primary/20 blur-[120px] animate-aurora pointer-events-none" />
      <div className="absolute -bottom-40 right-0 w-[32rem] h-[32rem] rounded-full bg-secondary/20 blur-[120px] animate-aurora-slow pointer-events-none" />

      {/* Cursor glow */}
      <motion.div
        aria-hidden="true"
        style={{ x: glowX, y: glowY, background: 'radial-gradient(circle, rgb(var(--color-primary) / 0.10), transparent 60%)' }}
        className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full pointer-events-none hidden md:block"
      />

      {/* Live neural network: forward pass on loop */}
      <NeuralNetBackground className="absolute top-1/2 -translate-y-1/2 -right-1/4 w-[110vw] aspect-square opacity-15 lg:opacity-40 lg:right-0 lg:w-[44vw] xl:opacity-100 xl:w-[40vw] xl:max-w-[660px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-3xl xl:max-w-[58%]">
          <motion.div
            variants={item}
            className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border-color bg-surface/70 backdrop-blur px-4 py-1.5 text-xs sm:text-sm text-secondary-content mb-8"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Open to internships & freelance
            <span className="text-border-color">|</span>
            <MapPin size={14} className="text-primary" /> {personalInfo.location}
          </motion.div>

          <motion.div variants={item} className="flex items-center gap-3 mb-5">
            <Terminal className="text-primary w-5 h-5" />
            <span className="font-mono text-primary tracking-[0.25em] uppercase text-xs">
              System Ready<span className="animate-pulse">_</span>
            </span>
          </motion.div>

          <motion.h1 variants={item} className="text-4xl sm:text-5xl lg:text-6xl 2xl:text-7xl font-bold mb-6 text-primary-content leading-[1.08] tracking-tight">
            I'm {personalInfo.name}.
            <span className="block text-secondary-content/70 font-semibold">Building</span>
            <RotatingWord words={ROLES} className="min-h-[2.3em] sm:min-h-[1.2em]" />
          </motion.h1>

          <motion.p variants={item} className="text-lg md:text-xl text-secondary-content mb-10 max-w-2xl xl:max-w-xl leading-relaxed">
            {personalInfo.headline} bridging the gap between hardware execution and cloud-scale architecture.
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap gap-4">
            <a href="#projects" className="group relative overflow-hidden flex items-center gap-2 bg-primary text-background px-6 py-3 rounded-lg font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
              {/* Shine sweep */}
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <span className="relative">View Architecture Lab</span>
              <ArrowRight className="relative w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 border border-gray-300 dark:border-gray-700 bg-surface/80 backdrop-blur px-6 py-3 rounded-lg font-semibold hover:border-primary hover:text-primary hover:-translate-y-0.5 transition-all">
              <Download className="w-4 h-4" />
              Download Resume
            </a>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 border-t border-border-color pt-8 max-w-4xl"
        >
          {stats.map((stat) => (
            <div key={stat.label}>
              <div className="text-4xl md:text-5xl font-bold font-mono text-primary-content">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-sm text-secondary-content mt-2 max-w-[14rem] leading-snug">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
