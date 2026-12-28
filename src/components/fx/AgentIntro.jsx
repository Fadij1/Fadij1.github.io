import { useEffect, useLayoutEffect, useRef } from 'react';
import { personalInfo } from '../../data/portfolioData';

// Agent cursors that build the page as it is explored. On load the name appears, one
// cursor draws a line under it, clicks, and splits into named agents who build the first
// screen: each drags a selection frame over a part, which appears inside the frame. Then
// they leave, and come back to build every other part the first time it is scrolled to.
//
// Parts are marked in the page:
//   data-build="opening"      on the first screen; there is one agent for each of these
//   data-build                built when it is first seen
//   data-build-fit="content"  the frame ignores the element's own side padding
// The name lands on the [data-intro-name] element.

// Timings, in seconds
const UNDERLINE = 0.25; // the lone cursor starts drawing the line under the name
const UNDERLINE_FOR = 0.45;
const CLICK = 0.8; // it clicks and splits
const STAGGER = 0.09; // delay between one agent and the next
const TRAVEL = 0.55; // flying out to the first frame
const RETURN = 0.4; // flying to a part that was just scrolled to
const DRAG = 0.6; // dragging a frame open
const HOLD = 0.12; // a finished frame stays this long, then dissolves
const DISSOLVE = 0.3;
const LINGER = 0.3; // an agent with nothing to do waits this long, then leaves
const LEAVE = 0.45;

const FAST_SCROLL = 3000; // px per second; parts flying past faster than this stay unseen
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

// ---- Geometry, in viewport pixels. Read live, so it holds for fixed and sticky parts ----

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
function dragCorner(job, frame, t) {
  const p = progress(t, job.start, DRAG);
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

// Whether enough of an unbuilt part is on screen to start building it
function isInView(el, { height }) {
  const rect = el.getBoundingClientRect();
  const enough = Math.min(height * 0.12, rect.height * 0.5);
  return rect.height > 0 && rect.top < height - enough && rect.bottom > enough;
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

function drawFrame(ctx, job, frame, t, color, background) {
  const gone = progress(t, job.end + HOLD, DISSOLVE);
  if (t < job.start || gone >= 1) return;
  const corner = dragCorner(job, frame, t);
  const grow = easeOut(gone) * 10; // frames breathe outwards as they dissolve
  const left = frame.left - grow;
  const top = frame.top - grow;
  const right = corner.x + grow;
  const bottom = corner.y + grow;

  ctx.globalAlpha = (1 - gone) * mix(0.12, 0.05, progress(t, job.end, 0.15));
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
  const land = easeInOut(progress(t, name.job.start - TRAVEL, TRAVEL + 0.1));
  const scale = mix((width >= 768 ? 36 : 30) / name.fontSize, 1, land);
  const x = mix(width / 2 - (rect.width * scale) / 2, rect.left, land);
  const y = mix(height / 2 - 10 - (rect.height * scale) / 2 + (1 - appear) * 8, rect.top, land);
  // Once its frame is complete, the hero's own name takes over
  const landed = t >= name.job.end;
  name.target.style.visibility = landed ? '' : 'hidden';
  name.el.style.visibility = landed ? 'hidden' : '';
  name.el.style.opacity = appear;
  name.el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
}

export default function AgentIntro({ onOpened }) {
  const canvasRef = useRef(null);
  const nameRef = useRef(null);

  // Hide the parts the agents will build before the browser paints them. The class turns
  // off the sections' own scroll-in animations (see index.css).
  useLayoutEffect(() => {
    const root = document.documentElement;
    const parts = [...document.querySelectorAll('[data-build]')];
    root.classList.add('built-by-agents');
    parts.forEach((el) => (el.style.clipPath = 'inset(0 100% 100% 0)'));
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => {
      root.classList.remove('built-by-agents');
      parts.forEach((el) => (el.style.clipPath = ''));
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const size = { width: 0, height: 0 };
    let dpr = 1;

    const css = getComputedStyle(document.documentElement);
    const color = (name) => `rgb(${css.getPropertyValue(name)})`;
    // Read again before each round of work, since the theme can change in between
    let colors = {};
    const readColors = () => {
      colors = {
        background: color('--color-background'),
        text: color('--color-text-primary'),
        accent: color('--color-primary'),
        onTag: color('--color-on-primary'),
      };
      agents.forEach((agent) => (agent.color = color(`--agent-${agent.i + 1}`)));
    };

    const heroName = document.querySelector('[data-intro-name]');
    let agents = [];
    let unseen = []; // parts nobody has scrolled to yet
    let jobs = []; // parts being built, until their frame has dissolved
    let name = null;
    let openingEnd = Infinity;
    let opened = false;
    let raf = 0;
    let last = 0;
    let t = 0; // only runs while there is something to draw
    let lastScrollY = 0;
    let stalled = 0;
    let cancelled = false;

    const fitCanvas = () => {
      size.width = canvas.clientWidth;
      size.height = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size.width * dpr;
      canvas.height = size.height * dpr;
    };

    const assign = (agent, el, from, departs, travel) => {
      const start = departs + travel;
      agent.job = { el, agent, from, departs, start, end: start + DRAG };
      jobs.push(agent.job);
    };

    const prepare = () => {
      fitCanvas();
      const parts = [...document.querySelectorAll('[data-build]')];
      const opening = parts.filter(
        (el) => el.dataset.build === 'opening' && el.getClientRects().length > 0 // some are hidden on phones
      );
      unseen = parts.filter((el) => el.dataset.build !== 'opening');
      agents = opening.map((el, i) => ({ i, label: `Agent ${i + 1}`, x: 0, y: 0, alpha: 0, tagAlpha: 0, press: 0, trail: [] }));
      readColors();
      agents.forEach((agent, i) => assign(agent, opening[i], originOf(size), CLICK + i * STAGGER, TRAVEL));
      openingEnd = jobs[jobs.length - 1].end;

      const { fontSize, letterSpacing } = getComputedStyle(heroName);
      Object.assign(nameRef.current.style, { fontSize, letterSpacing });
      name = {
        el: nameRef.current,
        target: heroName,
        fontSize: parseFloat(fontSize),
        job: jobs.find(({ el }) => el.contains(heroName)),
      };

      // A hidden picture counts as out of view, so it would only start loading once built
      document.querySelectorAll('main img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
    };

    // Hand parts that just came into view to agents: whoever is still around, else whoever
    // has been away the longest. With everyone busy, the part waits for the next free one.
    const buildVisible = () => {
      const visible = unseen.filter((el) => isInView(el, size));
      let delay = 0;
      for (const el of visible) {
        const free = agents.filter((agent) => !agent.job);
        if (free.length === 0) break;
        const agent = free.find(({ alpha }) => alpha > 0.5) ?? free.reduce((a, b) => (b.freeSince < a.freeSince ? b : a));
        const offstage = { x: size.width + 30, y: size.height * (0.35 + 0.13 * agent.i) };
        if (agent.alpha === 0) agent.trail = [];
        assign(agent, el, agent.alpha > 0 ? { x: agent.x, y: agent.y } : offstage, t + delay, RETURN);
        unseen = unseen.filter((other) => other !== el);
        delay += STAGGER;
      }
      return visible.length > 0;
    };

    const updateAgent = (agent, frames, dt) => {
      const { i, job } = agent;
      const bend = i % 2 ? 0.22 : -0.22;
      agent.press = 0;
      if (job) {
        const frame = frames.get(job);
        const corner = { x: frame.left, y: frame.top };
        const p = easeOut(progress(t, job.departs, job.start - job.departs));
        Object.assign(agent, t < job.start ? fly(job.from, corner, p, bend) : dragCorner(job, frame, t));
        agent.press = Math.sin(Math.PI * progress(t, job.start - 0.08, 0.2));
        if (t >= job.departs) {
          agent.alpha = Math.min(1, agent.alpha + dt * 12);
          agent.tagAlpha = Math.min(1, agent.tagAlpha + dt * 6);
        }
        if (t >= job.end) Object.assign(agent, { job: null, done: job.el, freeSince: t });
        return;
      }
      if (agent.alpha === 0) return;

      // Done: wait at the finished part, then fly off, clear of the text
      const { right: x, bottom: y } = frameOf(agent.done, size);
      const leave = progress(t, agent.freeSince + LINGER, LEAVE);
      const nearEdge = x > size.width * 0.6 || y > size.height * 0.75;
      const angle = nearEdge ? Math.atan2(y - size.height / 2, x - size.width / 2) : -Math.PI / 3;
      const reach = Math.max(size.width, size.height) * 0.6 * easeIn(leave);
      agent.x = x + Math.cos(angle) * reach;
      agent.y = y + Math.sin(angle) * reach;
      agent.alpha = 1 - progress(leave, 0.2, 0.8);
      if (agent.alpha === 0) agent.tagAlpha = 0;
    };

    const tick = (now) => {
      // Capped steps: a busy page load slows things down instead of skipping them
      const step = last ? now - last : 0;
      const dt = Math.min(step / 1000, 0.05);
      t += dt;
      last = now;
      // A single long gap is just a tab in the background, but if they add up the browser
      // can't keep up, so show the whole page instead
      if (step > 250) stalled += Math.min(step, 1000);
      if (stalled >= MAX_STALLED_MS) {
        finish();
        return;
      }

      const speed = dt ? Math.abs(window.scrollY - lastScrollY) / dt : 0;
      lastScrollY = window.scrollY;
      let waiting = true;
      if (t >= CLICK && speed < FAST_SCROLL) waiting = buildVisible();

      const frames = new Map(jobs.map((job) => [job, frameOf(job.el, size)]));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.width, size.height);
      drawShockwave(ctx, t, size, colors.accent);
      if (!opened) placeName(name, t, size);

      for (const job of jobs) {
        if (t < job.start) continue;
        const frame = frames.get(job);
        const { rect } = frame;
        if (t >= job.end) {
          job.el.style.clipPath = '';
        } else {
          const { x, y } = dragCorner(job, frame, t);
          const top = frame.top - rect.top;
          const left = Math.min(0, frame.left - rect.left);
          job.el.style.clipPath = `inset(${top}px ${rect.right - x}px ${rect.bottom - y}px ${left}px)`;
        }
        drawFrame(ctx, job, frame, t, job.agent.color, colors.background);
      }
      for (const agent of agents) {
        updateAgent(agent, frames, dt);
        if (agent.alpha > 0) drawAgent(ctx, agent, t, size, colors);
      }
      drawOrigin(ctx, t, size, colors);
      jobs = jobs.filter((job) => t < job.end + HOLD + DISSOLVE);

      if (!opened && t >= openingEnd) {
        opened = true;
        onOpened();
      }

      // Rest until the next scroll once there is nothing left to draw
      const busy = !opened || waiting || jobs.length > 0 || agents.some(({ alpha }) => alpha > 0);
      if (busy) raf = requestAnimationFrame(tick);
      else if (unseen.length > 0) raf = 0;
      else finish();
    };

    const wake = () => {
      if (raf || !agents.length) return;
      last = 0;
      stalled = 0;
      lastScrollY = window.scrollY;
      readColors();
      raf = requestAnimationFrame(tick);
    };
    const onResize = () => {
      fitCanvas();
      wake();
    };
    // Don't hold anyone up: a click or key press completes the first screen right away
    const skipOpening = () => {
      if (!opened && agents.length) t = Math.max(t, openingEnd);
    };
    // Opening or closing something can bring new parts into view without scrolling
    const layoutObserver = new ResizeObserver(wake);

    const stopListening = () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      layoutObserver.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('click', skipOpening);
      window.removeEventListener('keydown', skipOpening);
      window.removeEventListener('beforeprint', finish);
    };

    // Everything is built, or has to be shown at once (when printing, say)
    function finish() {
      stopListening();
      document.querySelectorAll('[data-build]').forEach((el) => (el.style.clipPath = ''));
      heroName.style.visibility = '';
      nameRef.current.style.display = 'none';
      canvas.style.display = 'none';
      if (!opened) onOpened();
    }

    // Web fonts change the text's size, so give them a moment before measuring
    const fontWait = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
    const fontsLoaded = Promise.allSettled(FONTS.map((font) => document.fonts.load(font)));
    Promise.race([fontsLoaded, fontWait]).then(() => {
      if (cancelled) return;
      prepare();
      raf = requestAnimationFrame(tick);
    });
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('click', skipOpening);
    window.addEventListener('keydown', skipOpening);
    window.addEventListener('beforeprint', finish);
    layoutObserver.observe(document.body);

    return () => {
      stopListening();
      heroName.style.visibility = '';
    };
  }, [onOpened]);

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
