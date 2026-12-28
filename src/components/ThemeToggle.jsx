import { useEffect, useId } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion';

/*
 * Glass day/night switch: the sun is eclipsed halfway across and comes out as a moon.
 *
 * Everything is driven by one number, `p`: 0 = light, 1 = dark. Turning dark mode off
 * plays the same timeline backwards. Coordinates are in viewBox units.
 */
const DURATION_S = 2.35;
// Where on the timeline the page itself changes theme (as the sun dims / re-emerges)
const PAGE_FLIP_AT = 0.16;

const KNOB = { w: 481, h: 587, r: 219, restX: 83, travel: 539, y: 81 };
const TRACK = { x: 165, y: 215, w: 857, h: 319, r: 159.5 };
const CX = KNOB.w / 2;
const CY = KNOB.h / 2;
const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

// Knob position over time: glides in, hovers during the eclipse, glides out
const KNOB_TIMES = [0, 0.09, 0.155, 0.217, 0.279, 0.341, 0.403, 0.524, 0.648, 0.71, 0.741, 0.772, 0.803, 0.834, 0.866, 0.897, 0.93, 0.965, 1];
const KNOB_STOPS = [0, 0.09, 0.18, 0.26, 0.335, 0.4, 0.436, 0.47, 0.503, 0.525, 0.558, 0.595, 0.647, 0.703, 0.764, 0.828, 0.89, 0.955, 1].map(
  (s) => s * KNOB.travel
);

// Top-left quarter of the track as seen through the lens: a rounded cap while the
// track ends under the knob, stretching through the rim, then flaring out along it once
// the track runs past.
const STRETCH = [[165, 134], [120, 134], [65, 150], [30, 185], [15, 205], [0, 235], [-15, 260], [-30, CY]];
const FLARE = [[108, 134], [80, 134], [62, 122], [62, 98], [62, 80], [74, 62], [100, 36], [-30, -30]];
function lensCorner(trackEnd) {
  const e = Math.max(trackEnd, 0);
  const t = Math.min(Math.max(1 - trackEnd / 82, 0), 1);
  const cap = [
    [e + 159.5, 134], [e + 117.2, 134], [e + 76.6, 150.8], [e + 46.7, 180.7],
    [e + 16.8, 210.6], [e, 251.2], [e, CY], [e, CY],
  ];
  const [from, to, mix] = t < 0.5 ? [cap, STRETCH, t * 2] : [STRETCH, FLARE, t * 2 - 1];
  return from.map(([x, y], i) => [x + (to[i][0] - x) * mix, y + (to[i][1] - y) * mix]);
}

function lensBandPath(knobX) {
  const knobLeft = KNOB.restX + knobX;
  const left = lensCorner(TRACK.x - knobLeft);
  const right = lensCorner(knobLeft + KNOB.w - (TRACK.x + TRACK.w));
  const at = ([x, y], flipX, flipY) =>
    `${(flipX ? KNOB.w - x : x).toFixed(1)} ${(flipY ? KNOB.h - y : y).toFixed(1)}`;
  const outward = (c, fx, fy) => {
    const q = c.map((pt) => at(pt, fx, fy));
    return `C${q[1]} ${q[2]} ${q[3]}C${q[4]} ${q[5]} ${q[6]}L${q[7]}`;
  };
  const inward = (c, fx, fy) => {
    const q = c.map((pt) => at(pt, fx, fy));
    return `L${q[7]}L${q[6]}C${q[5]} ${q[4]} ${q[3]}C${q[2]} ${q[1]} ${q[0]}`;
  };
  return `M${at(left[0])}${outward(left, false, false)}${inward(left, false, true)}L${at(right[0], true, true)}${outward(right, true, true)}${inward(right, true, false)}Z`;
}

export default function ThemeToggle({ isDark, onToggle, className = '' }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const url = (name) => `url(#${id}${name})`;
  const reducedMotion = useReducedMotion();
  const p = useMotionValue(isDark ? 1 : 0);

  useEffect(() => {
    const target = isDark ? 1 : 0;
    const distance = Math.abs(target - p.get());
    if (distance === 0) return;
    if (reducedMotion) {
      p.set(target);
      return;
    }
    // Clicking mid-way simply reverses from wherever the eclipse is
    const controls = animate(p, target, { duration: DURATION_S * distance, ease: 'linear' });
    return () => controls.stop();
  }, [isDark, p, reducedMotion]);

  useMotionValueEvent(p, 'change', (v) => {
    document.documentElement.classList.toggle('dark', v > PAGE_FLIP_AT);
  });

  const knobX = useTransform(p, KNOB_TIMES, KNOB_STOPS);
  const bandPath = useTransform(knobX, lensBandPath);
  const maskX = useTransform(knobX, (x) => x + KNOB.restX);

  // How much daylight is on the glass
  const day = useTransform(p, [0, 0.04, 0.1, 0.19, 0.25, 0.33], [1, 1, 0.75, 0.35, 0.15, 0]);
  const lightLabel = useTransform(p, [0.05, 0.19], [1, 0]);
  const darkLabel = useTransform(p, [0.84, 0.95], [0, 1]);

  // Sun: rays pull in while the disc swells to the size of the moon
  const discR = useTransform(p, [0.09, 0.217], [39, 69]);
  const rayShift = useTransform(p, [0.09, 0.25], [0, 12]);
  const rayOpacity = useTransform(p, [0.25, 0.28], [1, 0]);
  const haloOpacity = useTransform(p, [0, 0.2, 0.34, 0.76, 0.9, 1], [0.8, 0.6, 0, 0, 0.2, 0.2]);

  // The eclipsing disc crosses from lower left to upper right
  const cut = useTransform(
    p,
    [0.217, 0.248, 0.279, 0.31, 0.341, 0.372, 0.71, 0.741, 0.772, 0.803, 0.866, 0.95],
    [-140, -92, -58, -31, -12, 0, 0, 4, 12, 22, 35, 42]
  );
  const cutX = useTransform(cut, (d) => CX + d * 0.74);
  const cutY = useTransform(cut, (d) => CY - d * 0.67);
  const cutR = useTransform(p, [0.71, 0.95], [66, 61]);
  const shadowDisc = useTransform(p, [0.23, 0.36, 0.71, 0.78], [0, 1, 1, 0]);

  // Corona and the "diamond ring" flash
  const corona = useTransform(p, [0.33, 0.41, 0.5, 0.6, 0.7, 0.76], [0, 0.8, 1, 0.9, 0.7, 0]);
  const flash = useTransform(p, [0.42, 0.49, 0.53, 0.6], [0, 1, 0.9, 0]);
  const flashScale = useTransform(flash, [0, 1], [0.3, 1]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      onClick={onToggle}
      className={`theme-toggle block shrink-0 ${className}`}
    >
      <svg viewBox="83 81 1020 587" className="block h-full w-auto overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}trackDay`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a19fa5" />
            <stop offset="1" stopColor="#b4b2b8" />
          </linearGradient>
          <linearGradient id={`${id}lensDay`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e6e2dc" />
            <stop offset="0.5" stopColor="#c4bfbd" />
            <stop offset="1" stopColor="#bcb5b8" />
          </linearGradient>
          <linearGradient id={`${id}lensNight`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2827" />
            <stop offset="1" stopColor="#0f0f10" />
          </linearGradient>
          <linearGradient id={`${id}rimNight`} x1="0" y1="0" x2="0.25" y2="1">
            <stop offset="0" stopColor="#79757a" />
            <stop offset="0.5" stopColor="#434147" />
            <stop offset="1" stopColor="#7d797c" />
          </linearGradient>
          <linearGradient id={`${id}rimGold`} x1="0.35" y1="0.45" x2="0.85" y2="0.95">
            <stop offset="0.35" stopColor="#ffc56b" stopOpacity="0" />
            <stop offset="0.8" stopColor="#ffd894" />
          </linearGradient>
          <radialGradient id={`${id}sheen`}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.4" stopColor="#fff6e6" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff6e6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}halo`}>
            <stop offset="0.3" stopColor="#fff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}corona`}>
            <stop offset="0.3" stopColor="#ffcf7d" stopOpacity="0.95" />
            <stop offset="0.42" stopColor="#e9a344" stopOpacity="0.5" />
            <stop offset="0.65" stopColor="#b87a2c" stopOpacity="0.18" />
            <stop offset="1" stopColor="#b87a2c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}spark`}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.3" stopColor="#fff3d6" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffd894" stopOpacity="0" />
          </radialGradient>
          <filter id={`${id}soft`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="32" />
          </filter>
          <clipPath id={`${id}knob`}>
            <rect width={KNOB.w} height={KNOB.h} rx={KNOB.r} />
          </clipPath>
          {/* The bare track is only visible where the lens isn't */}
          <mask id={`${id}outside`} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="760">
            <rect width="1200" height="760" fill="#fff" />
            <motion.rect attrX={maskX} y={KNOB.y} width={KNOB.w} height={KNOB.h} rx={KNOB.r} fill="#000" />
          </mask>
          <mask id={`${id}phase`} maskUnits="userSpaceOnUse" x="0" y="0" width={KNOB.w} height={KNOB.h}>
            <rect width={KNOB.w} height={KNOB.h} fill="#fff" />
            <motion.circle cx={cutX} cy={cutY} r={cutR} fill="#000" />
          </mask>
        </defs>

        {/* Track */}
        <g mask={url('outside')}>
          <rect x={TRACK.x} y={TRACK.y} width={TRACK.w} height={TRACK.h} rx={TRACK.r} fill="#0d0d10" stroke="#2f2e34" strokeWidth="9" />
          <motion.rect
            x={TRACK.x} y={TRACK.y} width={TRACK.w} height={TRACK.h} rx={TRACK.r}
            fill={url('trackDay')} stroke="#fff" strokeWidth="9" style={{ opacity: day }}
          />
          <motion.text x="632" y="420" textLength="296" lengthAdjust="spacingAndGlyphs" className="theme-toggle-label" fill="#fbf9ff" style={{ opacity: lightLabel }}>
            Light
          </motion.text>
          <motion.text x="272" y="420" textLength="284" lengthAdjust="spacingAndGlyphs" className="theme-toggle-label" fill="#85828a" style={{ opacity: darkLabel }}>
            Dark
          </motion.text>
          <motion.g style={{ x: knobX }}>
            <rect x={KNOB.restX} y={KNOB.y + 45} width={KNOB.w} height={KNOB.h - 20} rx={KNOB.r} fill="#1b1820" opacity="0.35" filter={url('soft')} />
          </motion.g>
        </g>

        {/* Glass knob */}
        <g transform={`translate(${KNOB.restX} ${KNOB.y})`}>
          <motion.g style={{ x: knobX }}>
            <g clipPath={url('knob')}>
              <rect width={KNOB.w} height={KNOB.h} fill={url('lensNight')} />
              <motion.g style={{ opacity: day }}>
                <rect width={KNOB.w} height={KNOB.h} fill={url('lensDay')} />
                <ellipse cx={CX - 8} cy="42" rx="95" ry="44" fill={url('sheen')} />
              </motion.g>
              <motion.path d={bandPath} fill="#17171a" stroke="#3a383e" strokeWidth="8" />
              <motion.path d={bandPath} fill={url('trackDay')} stroke="#fff" strokeWidth="8" style={{ opacity: day }} />

              <motion.circle cx={CX} cy={CY} r="150" fill={url('halo')} style={{ opacity: haloOpacity }} />
              <motion.circle cx={CX} cy={CY} r="215" fill={url('corona')} style={{ opacity: corona }} />
              <motion.circle cx={cutX} cy={cutY} r="66" fill="#070708" style={{ opacity: shadowDisc }} />

              <g mask={url('phase')}>
                <motion.g style={{ opacity: rayOpacity }}>
                  {RAY_ANGLES.map((angle) => (
                    <g key={angle} transform={`rotate(${angle} ${CX} ${CY})`}>
                      <motion.rect x={CX - 7} y={CY - 86} width="14" height="28" rx="7" fill="#fff" style={{ y: rayShift }} />
                    </g>
                  ))}
                </motion.g>
                <motion.circle cx={CX} cy={CY} r={discR} fill="#fff" />
              </g>

              <motion.circle cx={CX} cy={CY} r="68" fill="none" stroke="#ffe9bd" strokeWidth="8" style={{ opacity: corona }} />
              <g transform={`translate(${CX + 55} ${CY - 41}) rotate(-37)`}>
                <motion.g style={{ opacity: flash, scale: flashScale }}>
                  <ellipse rx="92" ry="7" fill={url('spark')} />
                  <ellipse rx="7" ry="72" fill={url('spark')} />
                  <circle r="30" fill={url('spark')} />
                </motion.g>
              </g>
            </g>

            {/* Rim light */}
            <rect width={KNOB.w} height={KNOB.h} rx={KNOB.r} fill="none" stroke={url('rimNight')} strokeWidth="10" />
            <motion.rect width={KNOB.w} height={KNOB.h} rx={KNOB.r} fill="none" stroke={url('rimGold')} strokeWidth="12" style={{ opacity: corona }} />
            <motion.rect width={KNOB.w} height={KNOB.h} rx={KNOB.r} fill="none" stroke="#fff" strokeWidth="12" style={{ opacity: day }} />
          </motion.g>
        </g>
      </svg>
    </button>
  );
}
