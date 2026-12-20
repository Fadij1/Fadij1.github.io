import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// A small feed-forward network that "trains" on loop: every few seconds a forward pass
// ripples from the inputs through the hidden layers to the outputs.
const LAYERS = [4, 6, 6, 3];
const INPUT_LABELS = ['x₁', 'x₂', 'x₃', 'x₄'];
const OUTPUT_LABELS = ['vision', 'language', 'control'];
const WIDTH = 600;
const HEIGHT = 600;
const X_START = 90;
const X_END = 470;
const STEP = 0.55; // seconds per layer hop
const CYCLE_MS = 3400;

const layerX = (l) => X_START + (l * (X_END - X_START)) / (LAYERS.length - 1);
const nodeY = (l, i) => {
  const gap = 82;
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
    Array.from({ length: LAYERS[l + 1] }, (_, t) => ({
      l, s, t,
      weight: hash(l * 100 + s * 10 + t + 1),
    }))
  ).flat()
);

const pickActive = (seed) =>
  LAYERS.map((count, l) => {
    const want = l === LAYERS.length - 1 ? 1 : l === 0 ? 2 : 3;
    const picked = new Set();
    let k = 0;
    while (picked.size < want) {
      picked.add(Math.floor(hash(seed * 31 + l * 7 + k++) * count));
    }
    return [...picked];
  });

const softmaxFor = (winner, seed) => {
  const raw = OUTPUT_LABELS.map((_, i) => (i === winner ? 2.6 : 0.4 + hash(seed + i)));
  const exp = raw.map(Math.exp);
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map((v) => v / sum);
};

const stateFor = (epoch) => {
  const active = pickActive(epoch);
  return { epoch, active, probs: softmaxFor(active[LAYERS.length - 1][0], epoch) };
};

export default function NeuralNetBackground({ className = '' }) {
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState(() => stateFor(127));

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setState((prev) => stateFor(prev.epoch + 1)), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const { epoch, active, probs } = state;
  const isActive = (l, i) => active[l].includes(i);
  const loss = (0.9 * Math.exp(-(epoch - 120) / 40) + 0.012).toFixed(4);
  const outputDelay = (LAYERS.length - 1) * STEP;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={className} fill="none" aria-hidden="true">
      <defs>
        <filter id="nn-glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Weights: line opacity/thickness ~ weight */}
      {EDGES.map(({ l, s, t, weight }, i) => (
        <motion.line
          key={`w-${l}-${s}-${t}`}
          x1={layerX(l)} y1={nodeY(l, s)} x2={layerX(l + 1)} y2={nodeY(l + 1, t)}
          className="stroke-secondary-content"
          strokeWidth={0.5 + weight * 1.2}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.08 + weight * 0.22 }}
          transition={{ duration: 1.2, delay: 0.3 + l * 0.3 + (i % 12) * 0.02 }}
        />
      ))}

      {/* Forward pass: active connections light up and carry a signal */}
      {!reduceMotion && EDGES.filter(({ l, s, t }) => isActive(l, s) && isActive(l + 1, t)).map(({ l, s, t }) => {
        const x1 = layerX(l), y1 = nodeY(l, s), x2 = layerX(l + 1), y2 = nodeY(l + 1, t);
        return (
          <g key={`fp-${epoch}-${l}-${s}-${t}`}>
            <motion.line
              x1={x1} y1={y1} x2={x2} y2={y2}
              className="stroke-primary"
              strokeWidth="1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.7, 0] }}
              transition={{ duration: STEP * 2.2, delay: l * STEP, ease: 'easeOut' }}
            />
            <motion.circle
              r="3.5"
              className="fill-primary"
              filter="url(#nn-glow)"
              initial={{ cx: x1, cy: y1, opacity: 0 }}
              animate={{ cx: x2, cy: y2, opacity: [0, 1, 1, 0] }}
              transition={{ duration: STEP, delay: l * STEP, ease: 'easeInOut' }}
            />
          </g>
        );
      })}

      {/* Neurons */}
      {LAYERS.map((count, l) =>
        Array.from({ length: count }, (_, i) => {
          const cx = layerX(l);
          const cy = nodeY(l, i);
          return (
            <g key={`n-${l}-${i}`}>
              <motion.circle
                cx={cx} cy={cy} r="9"
                className="fill-surface stroke-secondary-content/50"
                strokeWidth="1.5"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 + l * 0.25 + i * 0.04 }}
                style={{ transformOrigin: `${cx}px ${cy}px` }}
              />
              {!reduceMotion && isActive(l, i) && (
                <motion.circle
                  key={`fire-${epoch}`}
                  cx={cx} cy={cy} r="9"
                  className="fill-primary"
                  filter="url(#nn-glow)"
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: [0, 1, 0.15], scale: [0.4, 1.15, 1] }}
                  transition={{ duration: 1.1, delay: l === 0 ? 0 : l * STEP - 0.05 }}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                />
              )}
            </g>
          );
        })
      )}

      {/* Input labels */}
      {INPUT_LABELS.map((label, i) => (
        <text key={label} x={layerX(0) - 26} y={nodeY(0, i) + 4} textAnchor="end" className="fill-secondary-content font-mono" fontSize="13">
          {label}
        </text>
      ))}

      {/* Output labels + softmax probabilities */}
      {OUTPUT_LABELS.map((label, i) => {
        const x = layerX(LAYERS.length - 1) + 22;
        const y = nodeY(LAYERS.length - 1, i);
        const isWinner = isActive(LAYERS.length - 1, i);
        return (
          <g key={label}>
            <text x={x} y={y - 4} className={`font-mono ${isWinner ? 'fill-primary' : 'fill-secondary-content'}`} fontSize="12">
              {label}
            </text>
            <rect x={x} y={y + 4} width="80" height="3" rx="1.5" className="fill-secondary-content/15" />
            <motion.rect
              x={x} y={y + 4} height="3" rx="1.5"
              className={isWinner ? 'fill-primary' : 'fill-secondary-content/50'}
              initial={false}
              animate={{ width: 80 * probs[i] }}
              transition={{ duration: 0.6, delay: reduceMotion ? 0 : outputDelay }}
            />
            <text x={x + 86} y={y + 9} className="fill-secondary-content font-mono" fontSize="9">
              {probs[i].toFixed(2)}
            </text>
          </g>
        );
      })}

      {/* Layer captions */}
      {['input', 'hidden₁', 'hidden₂', 'softmax'].map((caption, l) => (
        <text key={caption} x={layerX(l)} y={HEIGHT / 2 + 255} textAnchor="middle" className="fill-secondary-content/70 font-mono" fontSize="10" letterSpacing="1.5">
          {caption}
        </text>
      ))}

      {/* Training readout */}
      <text x={WIDTH / 2 - 20} y={HEIGHT / 2 - 250} textAnchor="middle" className="fill-secondary-content font-mono" fontSize="11" letterSpacing="1">
        <tspan className="fill-primary">●</tspan> training · epoch {epoch} · loss {loss}
      </text>
    </svg>
  );
}
