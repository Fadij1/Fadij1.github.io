import { personalInfo, projects } from '../data/portfolioData';
import { pageDesigns } from './labContent';

// Imported, so that the build puts a fingerprint in each file's name: when an artwork changes, so
// does its address, and no browser keeps showing its old copy
const artwork = import.meta.glob('./art/*.{jpg,mp4}', { eager: true, query: '?url', import: 'default' });

// Every page has two layers: `art` (an image, video or canvas) and, above it, a canvas with the
// type, drawn in these units by draw(). Only the art changes while a page is in motion:
//   art()   the current source for the art layer, if the page has one
//   play()  start or stop the motion
//   tick()  true when the art has a new frame to show
export const PAGE_W = 1536;
export const PAGE_H = 1024;

const SANS = 'Inter, ui-sans-serif, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const M = 64; // page margin

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

function setText(ctx, font, color, tracking = 0, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.letterSpacing = `${tracking}px`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
}

/** The "Fady.dev" wordmark: a disc and the name, centred or left-aligned at (x, y). */
export function drawLogo(ctx, x, y, size, color, centered = false) {
  setText(ctx, `600 ${size}px ${SANS}`, color, -size * 0.045);
  const r = size * 0.36;
  const gap = size * 0.24;
  const width = r * 2 + gap + ctx.measureText('Fady.dev').width;
  const left = centered ? x - width / 2 : x;
  ctx.beginPath();
  ctx.arc(left + r, y - size * 0.35, r, 0, Math.PI * 2);
  ctx.fill();
  // the terminal prompt chevron from the site's logo
  ctx.strokeStyle = color === '#ffffff' ? '#0b0d14' : '#ffffff';
  ctx.lineWidth = size * 0.1;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(left + r * 0.78, y - size * 0.35 - r * 0.42);
  ctx.lineTo(left + r * 1.26, y - size * 0.35);
  ctx.lineTo(left + r * 0.78, y - size * 0.35 + r * 0.42);
  ctx.stroke();
  ctx.fillText('Fady.dev', left + r * 2 + gap, y);
}

/** One headline line, where *starred* words switch to the italic serif. */
function drawHeadline(ctx, line, x, y, size, color) {
  line.split('*').forEach((part, i) => {
    if (!part) return;
    const serif = i % 2 === 1;
    setText(ctx, serif ? `italic 400 ${size * 1.17}px ${SERIF}` : `600 ${size}px ${SANS}`, color, serif ? -size * 0.02 : -size * 0.05);
    ctx.fillText(part, x, y);
    x += ctx.measureText(part).width;
  });
}

function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}

/** Shading where the page curves down into the spine. */
function drawGutter(ctx, side, strength) {
  const g = side === 'right' ? ctx.createLinearGradient(0, 0, 260, 0) : ctx.createLinearGradient(PAGE_W, 0, PAGE_W - 260, 0);
  g.addColorStop(0, `rgba(0,0,0,${strength})`);
  g.addColorStop(0.35, `rgba(0,0,0,${strength * 0.35})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
}

function drawPill(ctx, hot, label, light, hovered) {
  ctx.beginPath();
  ctx.roundRect(hot.x, hot.y, hot.w, hot.h, hot.h / 2);
  ctx.fillStyle = light ? (hovered ? '#000000' : '#10131a') : hovered ? '#ffffff' : 'rgba(255,255,255,0.92)';
  ctx.fill();
  setText(ctx, `500 28px ${SANS}`, light ? '#ffffff' : '#0a0c12', -0.6, 'center');
  ctx.fillText(label, hot.x + hot.w / 2, hot.y + hot.h / 2 + 10);
}

const PILL = { x: PAGE_W - M - 212, y: 46, w: 212, h: 62 };

function projectPage(project, number) {
  const design = pageDesigns[project.id] ?? {};
  const ink = design.light ? '#0b1020' : '#ffffff';
  const soft = design.light ? 'rgba(11,16,32,0.74)' : 'rgba(255,255,255,0.74)';
  let poster = null;
  let video = null;
  let shown = -1;
  return {
    label: project.title,
    art: () => (video && video.readyState >= 2 ? video : poster),
    tick() {
      if (!video || video.readyState < 2 || video.currentTime === shown) return false;
      shown = video.currentTime;
      return true;
    },
    dark: !design.light,
    hots: [{ ...PILL, action: { type: 'project', project } }],
    async load() {
      if (design.art) poster = await loadImage(artwork[`./art/${design.art}.jpg`]);
    },
    /** Start or stop the artwork loop. The video is only fetched the first time it is needed. */
    play(on) {
      if (!design.art) return;
      if (on && !video) {
        video = document.createElement('video');
        Object.assign(video, { src: artwork[`./art/${design.art}.mp4`], muted: true, loop: true, playsInline: true, width: 1152, height: 768 });
      }
      if (on) video.play().catch(() => {});
      else video?.pause();
    },
    draw(ctx, side, hover) {
      if (!poster) {
        const g = ctx.createRadialGradient(1000, 460, 0, 1000, 460, 1100);
        g.addColorStop(0, '#2b3f73');
        g.addColorStop(1, '#070a12');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, PAGE_W, PAGE_H);
      }
      drawGutter(ctx, side, design.light ? 0.3 : 0.6);
      if (!design.light) {
        // keep the caption readable whatever moves behind it
        const shade = ctx.createRadialGradient(150, PAGE_H, 80, 150, PAGE_H, 620);
        shade.addColorStop(0, 'rgba(0,0,0,0.7)');
        shade.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, PAGE_H - 540, 770, 540);
      }

      // Top bar, like a site header
      drawLogo(ctx, M, 88, 32, ink);
      setText(ctx, `500 25px ${SANS}`, soft, -0.3);
      ctx.fillText(project.category, 470, 87);
      ctx.fillText(project.date, 800, 87);
      drawPill(ctx, PILL, 'View project', design.light, hover === 0);

      if (design.headline) {
        drawHeadline(ctx, design.headline[0], M - 4, 246, 112, ink);
        drawHeadline(ctx, design.headline[1], M + 84, 362, 112, ink);
      } else {
        setText(ctx, `600 96px ${SANS}`, ink, -4.5);
        wrap(ctx, project.title, PAGE_W - 2 * M).slice(0, 4).forEach((l, i) => ctx.fillText(l, M, 250 + i * 104));
      }

      // Facts, bottom left
      setText(ctx, `600 32px ${SANS}`, ink, -0.9);
      const title = wrap(ctx, project.title, 380);
      setText(ctx, `400 26px ${SANS}`, soft, -0.3);
      const hook = wrap(ctx, project.hook, 360);
      let y = PAGE_H - 62 - hook.length * 36 - title.length * 40 + 18;
      setText(ctx, `600 32px ${SANS}`, ink, -0.9);
      for (const l of title) ctx.fillText(l, M, (y += 40));
      y += 12;
      setText(ctx, `400 26px ${SANS}`, soft, -0.3);
      for (const l of hook) ctx.fillText(l, M, (y += 36));
      setText(ctx, `500 24px ${SANS}`, soft, 0, 'right');
      ctx.fillText(String(number).padStart(2, '0'), PAGE_W - M, PAGE_H - 52);
    },
  };
}

function contentsPage(goToProject) {
  const rows = Math.ceil(projects.length / 2);
  const x = [580, 1040];
  const pitch = Math.min(118, 800 / rows); // closer together once the list gets long
  const hots = projects.map((p, i) => ({
    x: x[Math.floor(i / rows)] - 20, y: 168 + (i % rows) * pitch, w: 420, h: pitch - 14, action: { type: 'jump', ...goToProject(i) },
  }));
  return {
    label: 'Contents',
    hots,
    draw(ctx, side, hover) {
      ctx.fillStyle = '#fbfbfc';
      ctx.fillRect(0, 0, PAGE_W, PAGE_H);
      drawGutter(ctx, side, 0.2);
      drawLogo(ctx, M + 10, 116, 34, '#0b0d14');
      setText(ctx, `500 92px ${SANS}`, '#0b0d14', -4.5);
      ctx.fillText('Contents', M + 4, 246);
      setText(ctx, `400 28px ${SANS}`, '#7b8191', -0.4);
      ctx.fillText(`${projects.length} projects`, M + 10, 300);
      hots.forEach((h, i) => {
        const on = hover === i;
        setText(ctx, `500 24px ${SANS}`, on ? '#2463eb' : '#9aa0ae', 0);
        ctx.fillText(String(i + 1).padStart(2, '0'), h.x + 20, h.y + h.h / 2 + 12);
        setText(ctx, `500 36px ${SANS}`, on ? '#2463eb' : '#141824', -1.2);
        ctx.fillText(pageDesigns[projects[i].id]?.short ?? projects[i].title, h.x + 70 + (on ? 10 : 0), h.y + h.h / 2 + 14, 330);
      });
      setText(ctx, `400 26px ${SANS}`, '#7b8191', -0.3);
      ctx.fillText(personalInfo.name, M + 10, PAGE_H - 62);
    },
  };
}

/** Fills the last left-hand page when the number of projects is odd: a drifting field of dots. */
function githubPage() {
  const field = document.createElement('canvas');
  field.width = PAGE_W / 2;
  field.height = PAGE_H / 2;
  const f = field.getContext('2d');
  f.scale(0.5, 0.5);
  let running = false;
  let clock = 0;
  let last = 0;
  const paint = () => {
    const g = f.createLinearGradient(0, 0, 0, PAGE_H);
    g.addColorStop(0, '#07080f');
    g.addColorStop(1, '#0c1540');
    f.fillStyle = g;
    f.fillRect(0, 0, PAGE_W, PAGE_H);
    for (let row = 0; row < 30; row++) {
      const depth = row / 29;
      const y0 = 470 + depth * depth * 560;
      for (let col = 0; col < 84; col++) {
        const cx = (col - 41.5) * (14 + depth * 22) + PAGE_W / 2 + (row % 2) * 9;
        const lift = Math.sin(col * 0.21 + clock * 1.1 + row * 0.16) + Math.sin(col * 0.09 - clock * 0.7 + row * 0.33);
        f.fillStyle = `rgba(${110 + lift * 45},${130 + lift * 40},255,${0.25 + depth * 0.4 + lift * 0.14})`;
        const s = 2 + depth * 4.5;
        f.fillRect(cx, y0 - lift * (8 + depth * 30), s, s);
      }
    }
  };
  paint();
  return {
    label: 'More on GitHub',
    dark: true,
    hots: [{ ...PILL, action: { type: 'link', href: personalInfo.github } }],
    play(on) {
      if (on && !running) last = performance.now();
      running = on;
    },
    art: () => field,
    tick() {
      if (!running) return false;
      const now = performance.now();
      clock += (now - last) / 1000;
      last = now;
      paint();
      return true;
    },
    draw(ctx, side, hover) {
      drawGutter(ctx, side, 0.6);
      drawLogo(ctx, M, 88, 32, '#ffffff');
      drawPill(ctx, PILL, 'Open GitHub', false, hover === 0);
      drawHeadline(ctx, 'There is *more*', M - 4, 246, 112, '#ffffff');
      drawHeadline(ctx, 'in the repos', M + 84, 362, 112, '#ffffff');
    },
  };
}

function endPage() {
  return {
    label: 'The end',
    hots: [],
    draw(ctx, side) {
      ctx.fillStyle = '#fbfbfc';
      ctx.fillRect(0, 0, PAGE_W, PAGE_H);
      drawGutter(ctx, side, 0.2);
      drawLogo(ctx, PAGE_W / 2, PAGE_H / 2 + 24, 76, '#0b0d14', true);
      setText(ctx, `400 24px ${SANS}`, '#9aa0ae', -0.2, 'center');
      ctx.fillText('Thanks for turning every page', PAGE_W / 2, PAGE_H - 70);
    },
  };
}

/**
 * Pages in reading order. Even indexes are left-hand pages, odd ones right-hand, so page
 * pair (2k, 2k + 1) is the spread at step k + 1 (step 0 is the closed book).
 */
export function buildPages() {
  const placeOf = (pageIndex) => ({ step: Math.floor(pageIndex / 2) + 1, side: pageIndex % 2 ? 1 : -1 });
  const pages = [contentsPage((i) => placeOf(i + 1)), ...projects.map((p, i) => projectPage(p, i + 1))];
  if (projects.length % 2) pages.push(githubPage());
  pages.push(endPage());
  return pages;
}

export async function loadPages(pages) {
  await Promise.all([
    ...['400', '500', '600'].map((w) => document.fonts.load(`${w} 40px Inter`)),
    document.fonts.load('italic 400 40px "Instrument Serif"'),
    ...pages.map((p) => p.load?.()),
  ].map((p) => Promise.resolve(p).catch(() => {})));
}
