import { useEffect, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { personalInfo } from '../../data/portfolioData';

// Page-load intro: agent cursors build the first screen. The name appears, one cursor draws
// a line under it, clicks, and splits into named agents. Each drags a selection frame over
// a part of the page, which appears inside the frame, and then they leave.
//
//   data-build                marks a part; there is one agent for each
//   data-build-fit="content"  the frame ignores the element's own side padding
//   data-intro-name           the element the name lands on

// Timings, in seconds
const UNDERLINE = 0.25; // the lone cursor starts drawing the line under the name
const UNDERLINE_FOR = 0.45;
const CLICK = 0.8; // it clicks and splits
const STAGGER = 0.09; // delay between one agent and the next
const TRAVEL = 0.55; // flying out to the frame
const DRAG = 0.6; // dragging a frame open
const HOLD = 0.12; // a finished frame stays this long, then dissolves
const DISSOLVE = 0.3;
const LINGER = 0.3; // an agent waits this long at its finished part, then leaves
const LEAVE = 0.45;

const FRAME_PAD = 10;
const LINE_WIDTH = 160;
const DOT_GAP = 34;
const FONT_WAIT_MS = 1000;
const FONTS = ['1em "Instrument Serif"', '1em Inter'];
const MAX_STALLED_MS = 3000;
const TAG_FONT = '600 12px Inter, ui-sans-serif, system-ui, sans-serif';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const progress = (t, start, duration) => clamp((t - start) / duration, 0, 1);
const mix = (a, b, p) => a + (b - a) * p;
const easeOut = (p) => 1 - (1 - p) ** 4;
const easeIn = (p) => p ** 3;
const easeInOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

// Where the line under the name ends, which is where the lone cursor clicks
const originOf = ({ width, height }) => ({ x: width / 2 + LINE_WIDTH / 2, y: height / 2 + 30 });

// ---- Geometry, in viewport pixels. Read live, so it holds while scrolling ----

function frameOf(el, { width }) {
  const rect = el.getBoundingClientRect();
  const style = el.dataset.buildFit === 'content' ? getComputedStyle(el) : null;
  const left = rect.left + (style ? parseFloat(style.paddingLeft) : 0) - FRAME_PAD;
  const right = rect.right - (style ? parseFloat(style.paddingRight) : 0) + FRAME_PAD;
  return {
    rect,
    left: Math.max(6, left),
    top: rect.top - FRAME_PAD,
    right: Math.min(width - 6, right),
    bottom: rect.bottom + FRAME_PAD,
  };
}

// The corner being dragged
function dragCorner(agent, frame, t) {
  const p = progress(t, agent.start, DRAG);
  return {
    x: mix(frame.left, frame.right, easeInOut(p)),
    y: mix(frame.top, frame.bottom, easeInOut(p ** 1.15)), // slightly off-axis, like a hand
  };
}

// A curved flight between two points
function fly(from, to, p, bend) {
  const bx = (from.x + to.x) / 2 - (to.y - from.y) * bend;
  const by = (from.y + to.y) / 2 + (to.x - from.x) * bend;
  const q = 1 - p;
  return {
    x: q * q * from.x + 2 * q * p * bx + p * p * to.x,
    y: q * q * from.y + 2 * q * p * by + p * p * to.y,
  };
}

// Where an agent's cursor is, and how visible
function moveAgent(agent, frame, t, size) {
  const { i, departs, start, end } = agent;
  agent.alpha = progress(t, departs, 0.08);
  agent.tagAlpha = progress(t, departs, 0.17);
  agent.press = Math.sin(Math.PI * progress(t, start - 0.08, 0.2));
  if (t < start) {
    const p = easeOut(progress(t, departs, TRAVEL));
    Object.assign(agent, fly(originOf(size), { x: frame.left, y: frame.top }, p, i % 2 ? 0.22 : -0.22));
    return;
  }

  // Once the part is done, wait there, then fly off, clear of the text
  const { x, y } = dragCorner(agent, frame, t);
  const leave = progress(t, end + LINGER, LEAVE);
  const nearEdge = x > size.width * 0.6 || y > size.height * 0.75;
  const angle = nearEdge ? Math.atan2(y - size.height / 2, x - size.width / 2) : -Math.PI / 3;
  const reach = Math.max(size.width, size.height) * 0.6 * easeIn(leave);
  agent.x = x + Math.cos(angle) * reach;
  agent.y = y + Math.sin(angle) * reach;
  agent.alpha *= 1 - progress(leave, 0.2, 0.8);
}

// ---- Drawing ----

function drawPointer(ctx, x, y, scale, fill, outline) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(5.6, 17);
  ctx.lineTo(9, 9.6);
  ctx.lineTo(16.6, 6.6);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

// The click's shockwave, visible only as grid dots lighting up when it passes
function drawShockwave(ctx, t, size, color) {
  const p = progress(t, CLICK, 1.1);
  if (p <= 0 || p >= 1) return;
  const { width, height } = size;
  const { x: cx, y: cy } = originOf(size);
  const radius = Math.hypot(cx, cy) * 1.15 * (1 - (1 - p) ** 2);
  const band = 130;
  ctx.fillStyle = color;
  for (let x = cx % DOT_GAP; x < width; x += DOT_GAP) {
    for (let y = cy % DOT_GAP; y < height; y += DOT_GAP) {
      const glow = 1 - Math.abs(Math.hypot(x - cx, y - cy) - radius) / band;
      if (glow <= 0) continue;
      ctx.globalAlpha = glow * glow * 0.75 * (1 - p * 0.6);
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + glow * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawFrame(ctx, agent, frame, t, background) {
  const gone = progress(t, agent.end + HOLD, DISSOLVE);
  if (t < agent.start || gone >= 1) return;
  const { color } = agent;
  const corner = dragCorner(agent, frame, t);
  const grow = easeOut(gone) * 10; // frames breathe outwards as they dissolve
  const left = frame.left - grow;
  const top = frame.top - grow;
  const right = corner.x + grow;
  const bottom = corner.y + grow;

  ctx.globalAlpha = (1 - gone) * mix(0.12, 0.05, progress(t, agent.end, 0.15));
  ctx.fillStyle = color;
  ctx.fillRect(left, top, right - left, bottom - top);

  ctx.globalAlpha = 1 - gone;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(left, top, right - left, bottom - top);
  ctx.fillStyle = background;
  for (const [x, y] of [[left, top], [right, top], [left, bottom], [right, bottom]]) {
    ctx.fillRect(x - 3, y - 3, 6, 6);
    ctx.strokeRect(x - 3, y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
}

function drawAgent(ctx, agent, t, size, colors) {
  const { x, y, press, alpha, tagAlpha, label, color, trail } = agent;

  // Afterimages: where the cursor was during the last moments
  trail.push({ x, y, t });
  while (t - trail[0].t > 0.1) trail.shift();
  for (const ghost of trail) {
    if (Math.hypot(ghost.x - x, ghost.y - y) < 4) continue;
    ctx.globalAlpha = alpha * 0.2 * (1 - (t - ghost.t) / 0.11);
    drawPointer(ctx, ghost.x, ghost.y, 1.1, color, 'transparent');
  }

  ctx.globalAlpha = alpha;
  drawPointer(ctx, x, y, 1.1 - press * 0.25, color, colors.background);

  // Name tag, nudged back on screen near the right and bottom edges
  ctx.font = TAG_FONT;
  const tagWidth = ctx.measureText(label).width + 18;
  const tagX = x > size.width ? x + 14 : Math.min(x + 14, size.width - tagWidth - 6);
  const tagY = y + 42 > size.height ? y - 30 : y + 18;
  ctx.globalAlpha = alpha * tagAlpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagWidth, 24, 7);
  ctx.fill();
  ctx.fillStyle = colors.onTag;
  ctx.textBaseline = 'middle';
  ctx.fillText(label, tagX + 9, tagY + 12.5);
  ctx.globalAlpha = 1;
}

// The single cursor that starts it all, and the line it draws under the name
function drawOrigin(ctx, t, size, colors) {
  if (t > CLICK + 0.4) return;
  const { x: endX, y } = originOf(size);
  const startX = endX - LINE_WIDTH;
  const x = mix(startX, endX, easeInOut(progress(t, UNDERLINE, UNDERLINE_FOR)));

  ctx.globalAlpha = 1 - progress(t, CLICK, 0.4);
  ctx.fillStyle = colors.accent;
  ctx.fillRect(startX, y, x - startX, 1);

  const p = progress(t, CLICK, 0.12);
  const appear = easeOut(progress(t, 0.05, 0.25));
  const press = Math.sin(Math.PI * progress(t, CLICK - 0.12, 0.2));
  ctx.globalAlpha = appear * (1 - p);
  drawPointer(ctx, x, y, 1.4 * appear * (1 - press * 0.3), colors.text, colors.background);
  ctx.globalAlpha = 1;
}

// The opening name, laid out exactly over the hero's name and moved to the center with a
// transform, so easing the transform away lands it in place
function placeName(name, t, { width, height }) {
  const rect = name.target.getBoundingClientRect();
  const appear = easeOut(progress(t, 0, 0.6));
  const land = easeInOut(progress(t, name.agent.start - TRAVEL, TRAVEL + 0.1));
  const scale = mix((width >= 768 ? 36 : 30) / name.fontSize, 1, land);
  const x = mix(width / 2 - (rect.width * scale) / 2, rect.left, land);
  const y = mix(height / 2 - 10 - (rect.height * scale) / 2 + (1 - appear) * 8, rect.top, land);
  // Once its frame is complete, the hero's own name takes over
  const landed = t >= name.agent.end;
  name.target.style.visibility = landed ? '' : 'hidden';
  name.el.style.visibility = landed ? 'hidden' : '';
  name.el.style.opacity = appear;
  name.el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
}

export default function AgentIntro({ onDone }) {
  const canvasRef = useRef(null);
  const nameRef = useRef(null);

  // Hide the parts the agents will build before the browser paints them
  useLayoutEffect(() => {
    const parts = [...document.querySelectorAll('[data-build]')];
    parts.forEach((el) => (el.style.clipPath = 'inset(0 100% 100% 0)'));
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => parts.forEach((el) => (el.style.clipPath = ''));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const size = { width: 0, height: 0 };
    let dpr = 1;

    const css = getComputedStyle(document.documentElement);
    const color = (name) => `rgb(${css.getPropertyValue(name)})`;
    const colors = {
      background: color('--color-background'),
      text: color('--color-text-primary'),
      accent: color('--color-primary'),
      onTag: color('--color-on-primary'),
    };

    const heroName = document.querySelector('[data-intro-name]');
    let agents = [];
    let name = null;
    let builtAt = Infinity;
    let raf = 0;
    let last = 0;
    let t = 0;
    let stalled = 0;
    let cancelled = false;

    const fitCanvas = () => {
      size.width = canvas.clientWidth;
      size.height = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size.width * dpr;
      canvas.height = size.height * dpr;
    };

    const prepare = () => {
      fitCanvas();
      agents = [...document.querySelectorAll('[data-build]')]
        .filter((el) => el.getClientRects().length > 0) // some parts are hidden on phones
        .map((el, i) => {
          const departs = CLICK + i * STAGGER;
          const start = departs + TRAVEL;
          return { i, el, label: `Agent ${i + 1}`, color: color(`--agent-${i + 1}`), departs, start, end: start + DRAG, trail: [] };
        });
      builtAt = agents[agents.length - 1].end;

      const { fontSize, letterSpacing } = getComputedStyle(heroName);
      Object.assign(nameRef.current.style, { fontSize, letterSpacing });
      name = {
        el: nameRef.current,
        target: heroName,
        fontSize: parseFloat(fontSize),
        agent: agents.find(({ el }) => el.contains(heroName)),
      };
    };

    const tick = (now) => {
      // Capped steps: a busy page load slows things down instead of skipping them
      const step = last ? now - last : 0;
      t += Math.min(step / 1000, 0.05);
      last = now;
      // A single long gap is just a tab in the background, but if they add up the browser
      // can't keep up, so show the page instead
      if (step > 250) stalled += Math.min(step, 1000);
      if (stalled >= MAX_STALLED_MS || t >= builtAt + LINGER + LEAVE) {
        onDone();
        return;
      }

      const frames = agents.map(({ el }) => frameOf(el, size));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.width, size.height);
      drawShockwave(ctx, t, size, colors.accent);
      placeName(name, t, size);

      agents.forEach((agent, i) => {
        if (t < agent.start) return;
        const frame = frames[i];
        const { rect } = frame;
        if (t >= agent.end) {
          agent.el.style.clipPath = '';
        } else {
          const { x, y } = dragCorner(agent, frame, t);
          const top = frame.top - rect.top;
          const left = Math.min(0, frame.left - rect.left);
          agent.el.style.clipPath = `inset(${top}px ${rect.right - x}px ${rect.bottom - y}px ${left}px)`;
        }
        drawFrame(ctx, agent, frame, t, colors.background);
      });
      agents.forEach((agent, i) => {
        moveAgent(agent, frames[i], t, size);
        if (agent.alpha > 0) drawAgent(ctx, agent, t, size, colors);
      });
      drawOrigin(ctx, t, size, colors);
      raf = requestAnimationFrame(tick);
    };

    // Don't hold anyone up: a click or key press completes the screen right away
    const skip = () => {
      if (agents.length) t = Math.max(t, builtAt);
    };
    // The page has to be complete before this returns, or it prints half-built
    const showForPrint = () => flushSync(onDone);

    // Web fonts change the text's size, so give them a moment before measuring
    const fontWait = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
    const fontsLoaded = Promise.allSettled(FONTS.map((font) => document.fonts.load(font)));
    Promise.race([fontsLoaded, fontWait]).then(() => {
      if (cancelled) return;
      prepare();
      raf = requestAnimationFrame(tick);
    });
    window.addEventListener('resize', fitCanvas);
    window.addEventListener('click', skip);
    window.addEventListener('keydown', skip);
    window.addEventListener('beforeprint', showForPrint);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fitCanvas);
      window.removeEventListener('click', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('beforeprint', showForPrint);
      heroName.style.visibility = '';
    };
  }, [onDone]);

  return (
    <div aria-hidden="true" className="pointer-events-none">
      <span
        ref={nameRef}
        className="fixed left-0 top-0 z-[99] origin-top-left whitespace-nowrap font-serif text-primary-content opacity-0"
        style={{ lineHeight: 'normal' }}
      >
        {personalInfo.name}
      </span>
      <canvas ref={canvasRef} className="fixed inset-0 z-[100] h-full w-full" />
    </div>
  );
}
