import { useEffect, useLayoutEffect, useRef } from 'react';
import { personalInfo } from '../../data/portfolioData';

// Page-load intro. The name appears, one cursor draws a line under it, clicks, and splits
// into named agents. They build the whole page: each drags a selection frame over one part
// after another, the part appears inside the frame, and the page scrolls along with them.
// At the bottom everyone leaves except the last agent, who clicks the back-to-top button.
//
// Parts are marked in the page, and built in the order they appear in it:
//   data-build="opening"      on the first screen; there is one agent for each of these
//   data-build                everything further down, shared out between the agents
//   data-build-fit="content"  the frame ignores the element's own side padding
// The name lands on the [data-intro-name] element.

// Timings, in seconds
const UNDERLINE = 0.25; // the lone cursor starts drawing the line under the name
const UNDERLINE_FOR = 0.45;
const CLICK = 0.8; // it clicks and splits
const STAGGER = 0.09; // delay between one agent and the next
const TRAVEL = 0.55; // flying out to the first frame
const DRAG = 0.6; // dragging a frame open (tall parts take a little longer)
const HOLD = 0.12; // a finished frame stays this long, then dissolves
const DISSOLVE = 0.3;
const MIN_TRAVEL = 0.35; // least time to fly from one part to the next
const LEAVE = 0.45; // the others fly off at the end
const TO_ARROW = 0.6; // the last agent flies to the back-to-top button
const VANISH = 0.45; // and disappears after clicking it

const SCROLL_SPEED = 1500; // px per second, sets the pace of the tour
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
const scrollToY = (top, behavior) => window.scrollTo({ top, behavior });

// Where the line under the name ends, which is where the lone cursor clicks
const originOf = ({ width, height }) => ({ x: width / 2 + LINE_WIDTH / 2, y: height / 2 + 30 });

// ---- Planning: who builds what and when, and where the page is scrolled to ----

function planJobs(elements, viewHeight) {
  const crew = elements.filter((el) => el.dataset.build === 'opening').length;
  const jobs = [];
  elements.forEach((el, k) => {
    const rect = el.getBoundingClientRect();
    const middle = rect.top + window.scrollY + rect.height / 2;
    const job = { el, agent: k % crew, middle, height: rect.height, drag: DRAG };
    if (k < crew) {
      job.start = CLICK + k * STAGGER + TRAVEL;
      job.middle = viewHeight / 2;
    } else {
      const before = jobs[k - 1];
      const own = jobs[k - crew]; // what this agent was doing until now
      const tall = clamp(rect.height / viewHeight, 0, 1.4);
      job.drag = DRAG * (1 + tall * 0.6);
      const pace = clamp((middle - before.middle) / SCROLL_SPEED, 0.2, 0.9);
      job.start = Math.max(before.start + pace, own.end + HOLD + MIN_TRAVEL);
    }
    job.end = job.start + job.drag;
    jobs.push(job);
  });
  return { crew, jobs };
}

// Scroll positions over time: each part is centered while it is being built, and parts
// too tall for that are followed from top to bottom
function planScroll({ crew, jobs }, viewHeight) {
  const max = document.documentElement.scrollHeight - viewHeight;
  const stops = [{ t: jobs[crew - 1].end, y: 0 }];
  const add = (t, y) => {
    const last = stops[stops.length - 1];
    stops.push({ t: Math.max(t, last.t + 0.05), y: clamp(y, last.y, Math.max(last.y, max)) });
  };
  for (const { start, end, middle, height } of jobs.slice(crew)) {
    if (height > viewHeight * 0.7) {
      add(start, middle - height / 2 - viewHeight * 0.25);
      add(end, middle + height / 2 - viewHeight * 0.8);
    } else {
      add((start + end) / 2, middle - viewHeight / 2);
    }
  }
  add(jobs[jobs.length - 1].end, max);
  return stops;
}

function scrollAt(stops, t) {
  const next = stops.findIndex((stop) => stop.t > t);
  if (next === 0) return stops[0].y;
  if (next === -1) return stops[stops.length - 1].y;
  const a = stops[next - 1];
  const b = stops[next];
  return mix(a.y, b.y, (t - a.t) / (b.t - a.t));
}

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
  const p = progress(t, job.start, job.drag);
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

function cursorAt(agent, t, size, frames) {
  const { jobs, i } = agent;
  const bend = i % 2 ? 0.22 : -0.22;
  const next = jobs.findIndex((job) => t < job.end);
  const job = jobs[next === -1 ? jobs.length - 1 : next];
  const frame = frames.get(job);
  if (next === -1 || t >= job.start) return dragCorner(job, frame, t);

  const target = { x: frame.left, y: frame.top };
  if (next === 0) {
    return fly(originOf(size), target, easeOut(progress(t, CLICK + i * STAGGER, TRAVEL)), bend);
  }
  const done = jobs[next - 1];
  const from = dragCorner(done, frames.get(done), t);
  const departs = done.end + HOLD;
  return fly(from, target, easeInOut(progress(t, departs, job.start - departs)), bend);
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

function drawAgent(ctx, agent, { x, y, press, alpha, tagAlpha }, t, size, colors) {
  const { label, color, trail } = agent;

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

export default function AgentIntro({ onDone }) {
  const canvasRef = useRef(null);
  const nameRef = useRef(null);

  // Hide the parts the agents will build before the browser paints them. The class turns
  // off the sections' own scroll-in animations meanwhile (see index.css).
  useLayoutEffect(() => {
    const root = document.documentElement;
    const parts = [...document.querySelectorAll('[data-build]')];
    root.classList.add('agents-building');
    parts.forEach((el) => (el.style.clipPath = 'inset(0 100% 100% 0)'));
    return () => {
      root.classList.remove('agents-building');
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
    const colors = {
      background: color('--color-background'),
      text: color('--color-text-primary'),
      accent: color('--color-primary'),
      onTag: color('--color-on-primary'),
    };

    const heroName = document.querySelector('[data-intro-name]');
    const findArrow = () => document.querySelector('[data-back-to-top]');
    let plan = null;
    let stops = [];
    let agents = [];
    let name = null;
    let finale = 0; // when the last part is done
    let arrowClick = 0;
    let clicked = false;
    let raf = 0;
    let last = 0;
    let t = 0;
    let scrollY = 0;
    let expectedY = null;
    let pageHeight = 0;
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
      scrollToY(0, 'instant');
      const parts = [...document.querySelectorAll('[data-build]')].filter(
        (el) => el.getClientRects().length > 0 // some parts are hidden on phones
      );
      plan = planJobs(parts, size.height);
      stops = planScroll(plan, size.height);
      agents = Array.from({ length: plan.crew }, (_, i) => ({
        i,
        label: `Agent ${i + 1}`,
        color: color(`--agent-${i + 1}`),
        jobs: plan.jobs.filter((job) => job.agent === i),
        trail: [],
      }));
      pageHeight = document.documentElement.scrollHeight;
      finale = plan.jobs[plan.jobs.length - 1].end + HOLD;
      arrowClick = finale + 0.2 + TO_ARROW + 0.12;

      const { fontSize, letterSpacing } = getComputedStyle(heroName);
      Object.assign(nameRef.current.style, { fontSize, letterSpacing });
      name = {
        el: nameRef.current,
        target: heroName,
        fontSize: parseFloat(fontSize),
        job: plan.jobs.find(({ el }) => el.contains(heroName)),
      };

      // Pictures further down would otherwise start loading only as the tour reaches them
      document.querySelectorAll('main img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
    };

    // Same schedule, new positions
    const remeasure = () => {
      const y = window.scrollY;
      for (const job of plan.jobs.slice(plan.crew)) {
        const rect = job.el.getBoundingClientRect();
        job.middle = rect.top + y + rect.height / 2;
        job.height = rect.height;
      }
      stops = planScroll(plan, size.height);
      expectedY = null;
      pageHeight = document.documentElement.scrollHeight;
    };
    const onResize = () => {
      fitCanvas();
      remeasure();
    };

    const scrollPage = (dt) => {
      if (clicked) return;
      const target = scrollAt(stops, t + 0.12);
      scrollY = Math.abs(target - scrollY) < 0.5 ? target : mix(scrollY, target, 1 - Math.exp(-dt * 8));
      scrollToY(scrollY, 'instant');
      expectedY = window.scrollY;
    };

    // Where an agent is, including its exit
    const poseOf = (agent, frames) => {
      const { i, jobs } = agent;
      let { x, y } = cursorAt(agent, t, size, frames);
      // Between parts, keep up with the page instead of scrolling away with it. Each agent
      // has its own lane to wait in, so they don't pile up at the edge of the screen.
      const next = jobs.find((job) => t < job.end);
      const done = jobs.findLast((job) => t >= job.end);
      const waiting = done
        ? Math.min(progress(t, done.end, 0.3), next ? 1 - progress(t, next.start - 0.15, 0.15) : 1)
        : 0;
      x = clamp(x, 6, size.width - 12);
      y = clamp(y, mix(8, 90 + i * 40, waiting), size.height - mix(24, 60 + i * 40, waiting));
      const nearest = jobs.find((job) => Math.abs(t - job.start) < 0.12);
      let press = nearest ? Math.sin(Math.PI * progress(t, nearest.start - 0.08, 0.2)) : 0;
      let alpha = 1;

      const isLast = plan.jobs[plan.jobs.length - 1].agent === i;
      if (t > finale && !isLast) {
        const p = progress(t, finale, LEAVE);
        const angle = Math.atan2(y - size.height / 2, x - size.width / 2);
        const reach = Math.max(size.width, size.height) * 0.6 * easeIn(p);
        x += Math.cos(angle) * reach;
        y += Math.sin(angle) * reach;
        alpha = 1 - progress(t, finale + 0.1, LEAVE - 0.1);
      } else if (t > finale) {
        const arrow = findArrow();
        if (arrow) agent.arrow = { x: arrow.offsetLeft + arrow.offsetWidth / 2, y: arrow.offsetTop + arrow.offsetHeight / 2 };
        if (agent.arrow) ({ x, y } = fly({ x, y }, agent.arrow, easeInOut(progress(t, finale + 0.2, TO_ARROW)), 0.35));
        press = Math.sin(Math.PI * progress(t, arrowClick - 0.1, 0.24));
        alpha = 1 - progress(t, arrowClick + 0.2, VANISH - 0.2);
      }
      const tagAlpha = easeOut(progress(t, CLICK + i * STAGGER + 0.05, 0.25));
      return { x, y, press, alpha, tagAlpha };
    };

    const pressArrow = () => {
      const arrow = findArrow();
      if (arrow && t > finale + 0.2 + TO_ARROW * 0.8) arrow.dataset.agentHover = '';
      if (clicked || t < arrowClick) return;
      clicked = true;
      if (arrow) arrow.click();
      else scrollToY(0, 'smooth');
    };

    const tick = (now) => {
      // Capped steps: a busy page load slows the intro down instead of skipping it
      const step = last ? now - last : 0;
      const dt = Math.min(step / 1000, 0.05);
      t += dt;
      last = now;
      // A single long gap is just a tab in the background, but if they add up the browser
      // can't keep up, so show the page instead
      if (step > 250) stalled += Math.min(step, 1000);
      if (stalled >= MAX_STALLED_MS) {
        stop({ toTop: true });
        return;
      }
      // A late font or picture can change the layout, which also shifts the scroll position
      if (document.documentElement.scrollHeight !== pageHeight) remeasure();
      // Someone moved the page (dragging the scrollbar, say): it's theirs now
      const movedAway = !clicked && expectedY !== null && Math.abs(window.scrollY - expectedY) > 2;
      if (t >= arrowClick + VANISH || movedAway) {
        stop();
        return;
      }

      scrollPage(dt);
      const frames = new Map(plan.jobs.map((job) => [job, frameOf(job.el, size)]));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.width, size.height);
      drawShockwave(ctx, t, size, colors.accent);
      placeName(name, t, size);

      for (const job of plan.jobs) {
        if (t < job.start) break;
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
        drawFrame(ctx, job, frame, t, agents[job.agent].color, colors.background);
      }
      for (const agent of agents) {
        if (t < CLICK + agent.i * STAGGER) continue;
        drawAgent(ctx, agent, poseOf(agent, frames), t, size, colors);
      }
      drawOrigin(ctx, t, size, colors);
      pressArrow();

      raf = requestAnimationFrame(tick);
    };

    const stop = ({ toTop = false } = {}) => {
      onDone();
      if (toTop) scrollToY(0, 'smooth');
    };

    // Never hold anyone up. Scrolling or typing stops the intro right where it is; a click
    // on the page (or Escape) also goes back to the top.
    const onScrollIntent = () => stop();
    const onKeyDown = (e) => stop({ toTop: e.key === 'Escape' });
    const onClick = (e) => {
      if (e.isTrusted) stop({ toTop: !e.target.closest('a, button') });
    };

    // Web fonts change the text's size, so give them a moment before measuring
    const fontWait = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
    const fontsLoaded = Promise.allSettled(FONTS.map((font) => document.fonts.load(font)));
    Promise.race([fontsLoaded, fontWait]).then(() => {
      if (cancelled) return;
      prepare();
      window.addEventListener('resize', onResize);
      raf = requestAnimationFrame(tick);
    });
    window.addEventListener('wheel', onScrollIntent, { passive: true });
    window.addEventListener('touchmove', onScrollIntent, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('click', onClick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      heroName.style.visibility = '';
      delete findArrow()?.dataset.agentHover;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onScrollIntent);
      window.removeEventListener('touchmove', onScrollIntent);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('click', onClick);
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
