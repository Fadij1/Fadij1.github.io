import { motion } from 'framer-motion';
import { personalInfo } from '../data/portfolioData';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import NeuralNetBackground from './fx/NeuralNetBackground';
import RotatingWord from './fx/RotatingWord';


const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};

// data-build marks the parts the page-load intro builds (see fx/AgentIntro.jsx). When it
// plays, the hero's own entrance is skipped.
export default function Hero({ builtByIntro = false }) {
  return (
    <section id="top" className="relative min-h-[100svh] flex items-center pt-32 pb-20">
      <div className="container mx-auto px-6 max-w-6xl grid lg:grid-cols-12 gap-16 items-center">
        <motion.div variants={container} initial={builtByIntro ? false : 'hidden'} animate="show" className="lg:col-span-7">
          <motion.h1
            variants={item}
            data-build="opening"
            className="w-fit max-w-full font-serif font-normal text-[3.1rem] sm:text-7xl xl:text-[5.6rem] leading-[0.98] tracking-tight text-primary-content"
          >
            <span data-intro-name>{personalInfo.name}</span>
            <span className="block mt-5 text-[1.75rem] sm:text-5xl xl:text-[3.5rem] leading-[1.1] whitespace-nowrap text-secondary-content">
              builds{' '}
              <RotatingWord words={personalInfo.rotatingWords} className="text-primary" />
            </span>
          </motion.h1>

          <motion.p variants={item} data-build="opening" className="mt-10 text-lg text-body-content max-w-lg leading-relaxed">
            Software engineering student at Ain Shams University, working across AI, embedded systems,
            networking and the web — from the microcontroller to the model.
          </motion.p>

          <motion.div variants={item} data-build="opening" className="mt-12 w-fit flex flex-wrap items-center gap-x-8 gap-y-4">
            <a
              href="#projects"
              className="group inline-flex items-center gap-3 rounded-full bg-primary text-on-primary pl-6 pr-2 py-2 text-sm font-semibold hover:brightness-110 transition"
            >
              Selected work
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-on-primary/10">
                <ArrowDown size={15} className="group-hover:translate-y-0.5 transition-transform" />
              </span>
            </a>
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border-color px-5 py-2.5 text-sm font-medium text-primary-content hover:border-primary-content transition-colors"
            >
              Résumé <ArrowUpRight size={15} />
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          data-build="opening"
          initial={builtByIntro ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 1.2 }}
          className="hidden lg:block lg:col-span-5"
        >
          <NeuralNetBackground />
        </motion.div>
      </div>
    </section>
  );
}
