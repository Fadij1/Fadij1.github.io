import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LeafGeometry, W, H, ease, spineHeight } from './leaf';
import { PAGE_W, PAGE_H, drawLogo } from './pages';

const LEAF_T = 0.013;
const COVER_T = 0.03;
const COVER_LAG = 0;
const LEAF_LAG = 0.62;
const COVER_MS = 760;
const LEAF_MS = 720;
const RIFFLE_MS = 62; // delay between pages when several turn at once
const OVER_MS = 1150; // the closed book turning over to its front cover
const OVER_WAIT_MS = 420;
const FOV = 28;
const TILT = THREE.MathUtils.degToRad(57);

const canvasTexture = (canvas, renderer) => {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
};

/** Texture for a page's art layer. The source can be swapped (poster -> video) at any time. */
function artTexture(source) {
  const t = new THREE.Texture(source);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Page material: the type layer over the art layer, partly self-lit so it stays readable. */
function pageMaterial(type, art, dark) {
  const m = new THREE.MeshStandardMaterial({
    map: type, roughness: 0.62, envMapIntensity: 0.6, emissive: '#ffffff', emissiveIntensity: dark ? 0.7 : 0.6, color: dark ? '#ffffff' : '#c4c4c8',
  });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.art = art;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D art;')
      .replace('#include <map_fragment>', `
        vec4 type = texture2D(map, vMapUv);
        vec3 page = type.rgb + texture2D(art, vMapUv).rgb * (1.0 - type.a);
        diffuseColor.rgb *= page;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= page;');
  };
  return m;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/**
 * The desk and the book.
 * Steps: 0 = closed, 1 = contents + first project, ... , last - 1 = end page, last = closed, back cover up.
 * From the last step the book turns itself over on the desk and is back at step 0.
 * onChange(step) fires when a turn starts; onAction(action) when something on a page is clicked.
 */
export async function createLab(container, pages, { onChange, onAction, reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false; // refreshed only while the book moves
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline:none';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#030304');
  scene.fog = new THREE.Fog('#030304', 11, 19);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.1;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 40);

  // ---- Desk --------------------------------------------------------------
  const [wood, gltf] = await Promise.all([
    new THREE.TextureLoader().loadAsync('/lab/wood.webp'),
    new GLTFLoader().loadAsync('/lab/props.glb'),
  ]);
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  wood.repeat.set(3, 3);
  wood.offset.set(0.13, 0.32);
  wood.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshStandardMaterial({ color: '#544a4a', map: wood, roughness: 0.55, bumpMap: wood, bumpScale: 0.35, envMapIntensity: 0 }),
  );
  desk.rotation.x = -Math.PI / 2;
  desk.receiveShadow = true;
  scene.add(desk);

  // ---- Light -------------------------------------------------------------
  // Key light: high, behind and to the right, so turning pages throw shadows toward the viewer
  const key = new THREE.SpotLight('#fff2ea', 170, 0, 0.4, 1, 2);
  key.position.set(2.6, 9, -3.6);
  key.target.position.set(-0.3, 0, 0.5);
  scene.add(key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { near: 3, far: 16 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  // The cool pool of light that rakes over the grain in the near-left corner
  const pool = new THREE.SpotLight('#dce8ff', 1500, 0, 0.4, 1, 2);
  pool.position.set(-2.2, 5.6, 5);
  pool.target.position.set(-1.45, 0, 3.05);
  scene.add(pool, pool.target);

  // ---- Things on the desk ------------------------------------------------
  const place = (name, x, z, scale, turn) => {
    const o = gltf.scene.getObjectByName(name);
    o.position.set(x, 0, z);
    o.scale.setScalar(scale);
    o.rotation.y = turn;
    o.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = m.receiveShadow = true;
        m.material.envMapIntensity = 3;
      }
    });
    scene.add(o);
  };
  place('plant', -3.62, -1.0, 0.5, 0.4);
  place('coffee', 3.78, -1.42, 0.56, -0.25);
  place('pencil', -3.6, 0.72, 0.56, 1.02);
  // small lamps so the plant and the cup stay readable at the dark edges
  for (const [x, z, power] of [[-3.5, -0.7, 9], [3.7, -0.9, 16], [3.6, 1, 8]]) {
    const l = new THREE.SpotLight('#f3f0ff', power, 6, 0.42, 1, 2);
    l.position.set(x * 0.9, 3, z + 0.8);
    l.target.position.set(x, 0, z - 0.3);
    scene.add(l, l.target);
  }
  const card = (dark, x, z, turn, y) => {
    const c = makeCanvas(512, 300);
    const ctx = c.getContext('2d');
    ctx.fillStyle = dark ? '#0c0c0f' : '#f4f4f6';
    ctx.fillRect(0, 0, 512, 300);
    drawLogo(ctx, 256, 166, 48, dark ? '#ffffff' : '#0b0d14', true);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.008, 0.42), new THREE.MeshStandardMaterial({ map: canvasTexture(c, renderer), roughness: 0.6 }));
    m.position.set(x, y, z);
    m.rotation.y = turn;
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  };
  card(false, 3.58, 0.74, 1.36, 0.006);
  card(true, 3.7, 0.62, -0.06, 0.015);

  // ---- Book --------------------------------------------------------------
  const book = new THREE.Group(); // position on the desk
  const body = new THREE.Group(); // the book itself, so it can be turned over
  book.add(body);
  scene.add(book);
  const texScale = Math.min(innerWidth, innerHeight) < 600 ? 0.625 : 1;
  const blank = makeCanvas(1, 1);
  const faces = pages.map((page, i) => {
    const c = makeCanvas(PAGE_W * texScale, PAGE_H * texScale);
    const ctx = c.getContext('2d');
    ctx.scale(texScale, texScale);
    const map = canvasTexture(c, renderer);
    map.premultiplyAlpha = true;
    let source = page.art?.() ?? blank;
    const art = { value: artTexture(source) };
    const face = { page, art, material: pageMaterial(map, art, page.dark), side: i % 2 ? 'right' : 'left', hover: -1 };
    face.redraw = () => {
      ctx.clearRect(0, 0, PAGE_W, PAGE_H);
      page.draw(ctx, face.side, face.hover);
      map.needsUpdate = true;
    };
    face.showArt = () => {
      const next = page.art();
      if (next !== source) {
        art.value.dispose();
        art.value = artTexture((source = next));
      }
      art.value.needsUpdate = true;
    };
    face.redraw();
    return face;
  });
  const paper = new THREE.MeshStandardMaterial({ color: '#e9e7e2', roughness: 0.9 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: '#b9b7b3', roughness: 0.95 });

  const coverMaterial = (paint) => {
    const c = makeCanvas(1536, 1056);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#101012';
    ctx.fillRect(0, 0, 1536, 1056);
    paint(ctx);
    return new THREE.MeshStandardMaterial({ map: canvasTexture(c, renderer), roughness: 0.5, envMapIntensity: 1.2 });
  };
  const boardMat = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.6 });
  const innerMat = new THREE.MeshStandardMaterial({ color: '#77777c', roughness: 0.8 });
  const makeCover = (outer, front) => {
    const g = new THREE.BoxGeometry(W + 0.06, COVER_T, H + 0.12);
    // box faces: +x -x +y -y +z -z
    const mats = [boardMat, boardMat, front ? outer : innerMat, front ? innerMat : outer, boardMat, boardMat];
    const mesh = new THREE.Mesh(g, mats);
    mesh.position.x = (W + 0.06) / 2;
    if (!front) {
      // the bottom of a box is mapped mirrored for our purpose: flip it so the mark reads correctly
      const uv = g.attributes.uv;
      for (let i = 12; i < 16; i++) uv.setXY(i, 1 - uv.getX(i), 1 - uv.getY(i));
    }
    const pivot = new THREE.Group();
    pivot.add(mesh);
    mesh.castShadow = mesh.receiveShadow = true;
    body.add(pivot);
    return pivot;
  };

  // Everything that turns, in order: front cover, leaves, back cover.
  // Leaf 0 carries the contents on its back; the last leaf carries the end page on its front.
  // Both stay glued to their cover.
  const leafCount = pages.length / 2 + 1;
  const items = [];
  const last = leafCount + 1;
  items.push({ cover: makeCover(coverMaterial((ctx) => drawLogo(ctx, 768, 562, 118, '#ffffff', true)), true), t: COVER_T, ms: COVER_MS });
  for (let i = 0; i < leafCount; i++) {
    const geometry = new LeafGeometry(LEAF_T);
    const front = i ? faces[2 * i - 1] : null;
    const back = i < leafCount - 1 ? faces[2 * i] : null;
    const mesh = new THREE.Mesh(geometry, [front?.material ?? paper, back?.material ?? paper, edgeMat]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    body.add(mesh);
    const stiff = i === 0 || i === leafCount - 1;
    items.push({ geometry, mesh, t: LEAF_T, ms: stiff ? COVER_MS : LEAF_MS, lag: stiff ? COVER_LAG : LEAF_LAG });
  }
  items.push({ cover: makeCover(coverMaterial((ctx) => drawLogo(ctx, 768, 552, 64, '#ffffff', true)), false), t: COVER_T, ms: COVER_MS });
  const total = items.reduce((sum, it) => sum + it.t, 0);
  let below = 0;
  for (const it of items) {
    it.y1 = below;
    below += it.t;
    it.y0 = total - below;
    it.u = 0;
    it.target = 0;
    it.wait = 0;
  }
  // The outer leaves follow their cover: heights such that their middle is on the cover's, and
  // how far off it they lie
  for (const [leaf, cover, side] of [[items[1], items[0], -1], [items[last - 1], items[last], 1]]) {
    const middle = (cover.t - leaf.t) / 2;
    leaf.y0 = cover.y0 + middle;
    leaf.y1 = cover.y1 + middle;
    leaf.glue = (side * (cover.t + leaf.t)) / 2;
  }
  const spine = new THREE.Mesh(new THREE.BoxGeometry(1, 1, H + 0.12), boardMat);
  spine.castShadow = true;
  body.add(spine);

  const lastStep = leafCount; // steps with the back cover closed over everything
  // How many items lie on the left at a given step
  const turned = (step) => (step === 0 ? 0 : step === lastStep ? last + 1 : step + 1);

  let over = null; // while turning over: { wait, p: 0..1, open: open the cover afterwards }
  let hoverLift = 0;
  let hoverClosed = false;
  function poseBook() {
    const open = ease(items[0].u) * (1 - ease(items[last].u));
    items.forEach((it, i) => {
      let u = it.u;
      // the closed cover opens a crack when you point at it
      if (i === 0) u = Math.max(u, hoverLift * 0.2);
      if (it.cover) {
        it.cover.position.y = spineHeight(it.y0, it.y1, ease(u)) + it.t / 2;
        it.cover.rotation.z = Math.PI * ease(u);
      } else if (it.posed !== it.u + open * 10) {
        it.geometry.bend(it.u, it.y0, it.y1, it.lag, open, it.glue);
        it.posed = it.u + open * 10;
      }
    });
    const [a, b] = [items[0].cover.position.y, items[last].cover.position.y];
    spine.position.set(0, (a + b) / 2, 0);
    spine.scale.set(COVER_T, Math.abs(a - b) + COVER_T, 1);
    spine.visible = Math.abs(a - b) > COVER_T;
    // Turn over around the middle of the closed book, lifted just enough to clear the desk
    const a180 = over ? Math.PI * ease(over.p) : 0;
    const [cos, sin] = [Math.cos(a180), Math.sin(a180)];
    const [cx, cy] = [-W / 2, total / 2];
    body.rotation.z = a180;
    body.position.set(cx - (cx * cos - cy * sin), cy - (cx * sin + cy * cos) + sin * (W / 2 + 0.2), 0);
    book.updateMatrixWorld();
  }

  // ---- Camera ------------------------------------------------------------
  let step = 0;
  let focus = -1; // on narrow screens: which page of the spread is in view (-1 left, 1 right)
  let aspect = 1;
  const single = () => aspect < 0.95;
  const view = { x: 0, z: 0, height: 0, bookX: 0, yaw: 0 };
  const goal = {};
  function aim() {
    const closed = step === 0 || step === lastStep;
    const narrow = single();
    goal.height = closed ? Math.max(6.7, (narrow ? 4.7 : 10.7) / aspect) : Math.max(4.75, (narrow ? 3.3 : 7.7) / aspect);
    goal.z = closed ? (narrow ? -0.5 : -1.2) : narrow ? 0 : -0.3;
    goal.x = !closed && narrow ? (focus * W) / 2 : 0;
    goal.bookX = step === 0 ? -W / 2 : step === lastStep ? W / 2 : 0;
    goal.yaw = closed ? 0.13 : 0;
  }
  function poseCamera() {
    const d = view.height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.set(view.x, d * Math.sin(TILT), view.z + d * Math.cos(TILT));
    camera.lookAt(view.x, 0, view.z);
    scene.fog.near = d * 1.02;
    scene.fog.far = d * 1.5;
    book.position.x = view.bookX * Math.cos(view.yaw);
    book.position.z = -view.bookX * Math.sin(view.yaw);
    book.rotation.y = view.yaw;
  }

  // ---- Turning -----------------------------------------------------------
  const visible = () => (step > 0 && step < lastStep ? [faces[2 * step - 2], faces[2 * step - 1]] : []);
  function goTo(next, side = -1) {
    if (over?.p > 0) return;
    next = Math.max(0, Math.min(lastStep, next));
    if (next === step) {
      if (single() && side !== focus) {
        focus = side;
        aim();
        wake();
      }
      return;
    }
    setHover(null);
    const forward = next > step;
    step = next;
    over = step === lastStep ? { wait: OVER_WAIT_MS, p: 0, open: false } : null;
    focus = side;
    const n = turned(step);
    let order = 0;
    const moving = items.filter((it, i) => {
      it.wait = 0;
      const target = i < n ? 1 : 0;
      const changed = it.target !== target;
      it.target = target;
      return changed;
    });
    if (!forward) moving.reverse();
    for (const it of moving) {
      // a cover and the page glued to it move as one
      const glued = it.ms === COVER_MS && order > 0;
      it.wait = reducedMotion ? 0 : (glued ? order - 1 : order) * RIFFLE_MS;
      if (!glued) order++;
      if (reducedMotion) it.u = it.target;
    }
    aim();
    if (reducedMotion) Object.assign(view, goal);
    updatePlaying();
    onChange?.(step);
    wake();
  }
  /** The book has landed front cover up, which is the same pose as the untouched book: start over. */
  function restart() {
    const { open } = over;
    over = null;
    step = 0;
    for (const it of items) it.u = it.target = it.wait = 0;
    aim();
    view.bookX = goal.bookX;
    onChange?.(0);
    if (open) goTo(1);
  }
  const forward = () => {
    if (over) return void (over.open = true);
    if (step > 0 && step < lastStep && single() && focus < 0) goTo(step, 1);
    else goTo(step + 1, -1);
  };
  const backward = () => {
    if (over?.p > 0) return;
    if (step > 0 && step < lastStep && single() && focus > 0) goTo(step, -1);
    else goTo(step - 1, 1);
  };

  // ---- Pointer -----------------------------------------------------------
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -total * 0.7);
  const point = new THREE.Vector3();
  const touch = matchMedia('(hover: none)').matches;
  /** What is under the pointer: { closed } or { face, x, y } in page units. */
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    if (!ray.ray.intersectPlane(plane, point)) return null;
    book.worldToLocal(point);
    if (Math.abs(point.z) > H / 2 || Math.abs(point.x) > W) return null;
    if (step === 0) return point.x > 0 ? { closed: true } : null;
    if (step === lastStep) return point.x < 0 ? { closed: true } : null;
    const right = point.x > 0;
    const face = visible()[right ? 1 : 0];
    return { face, right, x: ((right ? point.x : point.x + W) / W) * PAGE_W, y: ((point.z + H / 2) / H) * PAGE_H };
  }
  const hotAt = (hit) => hit.face.page.hots.findIndex((h) => hit.x >= h.x && hit.x <= h.x + h.w && hit.y >= h.y && hit.y <= h.y + h.h);

  let hovered = null; // the face under the pointer
  function setHover(hit) {
    const face = hit?.face ?? null;
    hoverClosed = !!hit?.closed;
    const hot = face ? hotAt(hit) : -1;
    let changed = false;
    if (hovered && hovered !== face && hovered.hover !== -1) {
      hovered.hover = -1;
      hovered.redraw();
      changed = true;
    }
    if (face && face.hover !== hot) {
      face.hover = hot;
      face.redraw();
      changed = true;
    }
    hovered = face;
    canvas.style.cursor = hit ? 'pointer' : 'default';
    updatePlaying();
    wake(changed);
  }
  /** With a mouse the page under the pointer moves; on touch screens both open pages do. */
  function updatePlaying() {
    const open = visible();
    for (const f of faces) f.page.play?.(paused ? false : touch ? open.includes(f) && !reducedMotion : f === hovered);
  }

  let down = null;
  const onDown = (e) => (down = { x: e.clientX, y: e.clientY });
  const onMove = (e) => {
    if (e.pointerType !== 'touch' && !paused) setHover(pick(e));
  };
  const onLeave = () => setHover(null);
  const onUp = (e) => {
    if (!down || paused) return;
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? forward() : backward();
    if (Math.hypot(dx, dy) > 10) return;
    const hit = pick(e);
    if (!hit) return;
    if (hit.closed) return forward();
    const hot = hit.face.page.hots[hotAt(hit)];
    if (hot?.action.type === 'jump') goTo(hot.action.step, hot.action.side);
    else if (hot) onAction?.(hot.action);
    // one page fills a phone screen, so there the left edge goes back and the rest goes on
    else if (single() ? e.clientX > innerWidth * 0.25 : hit.right) forward();
    else backward();
    if (e.pointerType !== 'touch') setHover(pick(e));
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerup', onUp);

  // ---- Frame loop (sleeps when nothing moves) ------------------------------
  // Resolution: full when still, so the type is sharp; capped while moving, and lowered
  // further on slow graphics chips until motion is smooth.
  const stillRatio = Math.min(devicePixelRatio, 2);
  let movingRatio = Math.min(devicePixelRatio, 1.5);
  let pace = 16;
  let paused = false;
  let raf = 0;
  let then = 0;
  let dirty = true; // something other than the page art changed
  function draw(ratio) {
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.render(scene, camera);
  }
  function wake(changed = true) {
    dirty ||= changed;
    if (raf) return;
    then = performance.now();
    pace = 16;
    raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    const elapsed = Math.max(0, now - then);
    const dt = Math.min(50, elapsed);
    then = now;
    let turning = false;
    let moving = false;
    for (const it of items) {
      if (it.wait > 0) {
        it.wait -= dt;
        turning = true;
      } else if (it.u !== it.target) {
        const d = dt / it.ms;
        it.u = it.target > it.u ? Math.min(it.target, it.u + d) : Math.max(it.target, it.u - d);
        turning = true;
      }
    }
    if (over && !turning) {
      if (over.wait > 0) over.wait -= dt;
      else over.p = reducedMotion ? 1 : Math.min(1, over.p + dt / OVER_MS);
      if (over.p === 1) restart();
      turning = true;
    }
    const lift = hoverClosed && !over ? 1 : 0;
    if (lift !== hoverLift) {
      hoverLift += (lift - hoverLift) * (1 - Math.exp(-dt / 90));
      if (Math.abs(lift - hoverLift) < 0.002) hoverLift = lift;
      turning = true;
    }
    const k = 1 - Math.exp(-dt / 190);
    for (const p in goal) {
      const d = goal[p] - view[p];
      if (Math.abs(d) > 0.0008) {
        view[p] += d * k;
        moving = true;
      } else view[p] = goal[p];
    }
    let art = false;
    for (const f of faces) {
      if (f.page.tick?.()) {
        f.showArt();
        art = true;
      }
    }
    const busy = turning || moving;
    if (busy || dirty || art) {
      poseCamera();
      poseBook();
      renderer.shadowMap.needsUpdate = busy || dirty;
      draw(busy ? movingRatio : stillRatio);
    }
    if (busy) {
      pace += (Math.min(elapsed, 80) - pace) * 0.12;
      if (pace > 24 && movingRatio > 1) {
        movingRatio = Math.max(1, movingRatio - 0.25);
        pace = 16;
      }
    }
    dirty = busy; // one more, sharp frame once everything has settled
    const watching = !paused && (hovered || touch) && visible().length > 0; // art may have a new frame
    raf = busy || dirty || watching ? requestAnimationFrame(frame) : 0;
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(stillRatio);
    renderer.setSize(w, h, false);
    aim();
    Object.assign(view, goal);
    wake();
  }
  const observer = new ResizeObserver(resize);
  container.appendChild(canvas);
  observer.observe(container);
  resize();

  return {
    lastStep,
    forward,
    backward,
    goTo,
    /** Freeze pointer input and page motion while a dialog is open. */
    setPaused(value) {
      paused = value;
      if (value) setHover(null);
      updatePlaying();
      wake();
    },
    dispose() {
      cancelAnimationFrame(raf);
      raf = -1;
      observer.disconnect();
      for (const f of faces) {
        f.page.play?.(false);
        f.art.value.dispose();
      }
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material].flat()) {
          if (!m) continue;
          for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
          m.dispose();
        }
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
