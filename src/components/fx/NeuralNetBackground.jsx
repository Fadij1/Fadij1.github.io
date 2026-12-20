import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// A small feed-forward network drawn like a textbook figure. Every few seconds a
// forward pass ripples from the inputs to the output; the caption tracks "training".
const LAYERS = [3, 5, 5, 2];
const WIDTH = 480;
const HEIGHT = 420;
const X_START = 60;
const X_END = 420;
const STEP = 0.6; // seconds per layer hop
const CYCLE_MS = 3600;

const layerX = (l) => X_START + (l * (X_END - X_START)) / (LAYERS.length - 1);
const nodeY = (l, i) => {
  const gap = 72;
  const total = (LAYERS[l] - 1) * gap;
  return HEIGHT / 2 - total / 2 + i * gap;
};

// Deterministic pseudo-random so the "weights" are stable between renders
const hash = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const EDGES = LAYERS.slice(0, -1).flatMap((count, l) =>
  Array.from({ length: count }, (_, s) =>
    Array.from({ length: LAYERS[l + 1] }, (_, t) => ({ l, s, t, weight: hash(l * 100 + s * 10 + t + 1) }))
  ).flat()
);

const pickActive = (seed) =>
  LAYERS.map((count, l) => {
    const want = l === 0 || l === LAYERS.length - 1 ? 1 : 2;
    const picked = new Set();
    let k = 0;
    while (picked.size < want) picked.add(Math.floor(hash(seed * 31 + l * 7 + k++) * count));
    return [...picked];
  });

export default function NeuralNetBackground({ className = '' }) {
  const reduceMotion = useReducedMotion();
  const [epoch, setEpoch] = useState(128);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setEpoch((e) => e + 1), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const active = pickActive(epoch);
  const isActive = (l, i) => active[l].includes(i);
  const loss = (0.9 * Math.exp(-(epoch - 120) / 40) + 0.012).toFixed(4);

  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-auto" fill="none" aria-hidden="true">
        {/* Weights: solid hairlines whose opacity follows the weight; the whole layer fades in */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.3 }}>
          {EDGES.map(({ l, s, t, weight }) => (
            <line
              key={`w-${l}-${s}-${t}`}
              x1={layerX(l)} y1={nodeY(l, s)} x2={layerX(l + 1)} y2={nodeY(l + 1, t)}
              className="stroke-secondary-content"
              strokeOpacity={0.14 + weight * 0.2}
              strokeWidth="1"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </motion.g>

        {/* Forward pass: active connections glow, and a signal travels along each one */}
        {!reduceMotion &&
          EDGES.filter(({ l, s, t }) => isActive(l, s) && isActive(l + 1, t)).map(({ l, s, t }) => {
            const x1 = layerX(l), y1 = nodeY(l, s), x2 = layerX(l + 1), y2 = nodeY(l + 1, t);
            return (
              <g key={`fp-${epoch}-${l}-${s}-${t}`}>
                <motion.line
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  className="stroke-primary"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.85, 0.85, 0] }}
                  transition={{ duration: STEP * 2.6, times: [0, 0.2, 0.6, 1], delay: l * STEP, ease: 'easeInOut' }}
                />
                <motion.circle
                  r="3"
                  className="fill-primary"
                  initial={{ cx: x1, cy: y1, opacity: 0 }}
                  animate={{ cx: x2, cy: y2, opacity: [0, 1, 1, 0] }}
                  transition={{ duration: STEP, delay: l * STEP, ease: 'easeInOut' }}
                />
              </g>
            );
          })}

        {/* Neurons (drawn last so they sit on top of the lines) */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.15 }}>
          {LAYERS.map((count, l) =>
            Array.from({ length: count }, (_, i) => {
              const cx = layerX(l);
              const cy = nodeY(l, i);
              return (
                <g key={`n-${l}-${i}`}>
                  <circle
                    cx={cx} cy={cy} r="7"
                    className="fill-background stroke-secondary-content"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                  {!reduceMotion && isActive(l, i) && (
                    <motion.circle
                      key={`fire-${epoch}`}
                      cx={cx} cy={cy} r="7"
                      className="fill-primary"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 1, 0.25] }}
                      transition={{ duration: 1.2, delay: l === 0 ? 0 : l * STEP - 0.05 }}
                    />
                  )}
                </g>
              );
            })
          )}
        </motion.g>
      </svg>
      <figcaption className="mt-6 flex items-center justify-between gap-4 border-t border-border-color pt-4">
        <span className="font-serif italic text-secondary-content">Fig. 1 — a forward pass</span>
        <span className="eyebrow tabular-nums whitespace-nowrap">epoch {epoch} · loss {loss}</span>
      </figcaption>
    </figure>
  );
}
