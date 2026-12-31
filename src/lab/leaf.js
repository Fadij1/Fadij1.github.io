import * as THREE from 'three';

// Size of a page in world units
export const W = 3;
export const H = 2;
const COLS = 40; // along the page, spine -> outer edge
const ROWS = 6; // across the page, far -> near

const ease = (x) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * c * (c * (c * 6 - 15) + 10);
};
export { ease };

/**
 * Height of a sheet's spine end when it has made `f` (0..1) of its half turn. It only changes
 * while the sheet is on the side of the lower pile, so that it never sinks into a pile it is
 * still lying on, or has yet to land on.
 */
export const spineHeight = (y0, y1, f) => y0 + (y1 - y0) * ease(y1 < y0 ? 2 * f - 1 : 2 * f);

/**
 * One sheet of paper that can bend. It is a grid whose outer edge starts turning first and
 * lands first, which is what makes the page curl over instead of swinging like a door.
 * Groups: 0 = front (seen on the right), 1 = back (seen on the left), 2 = paper edge.
 */
export class LeafGeometry extends THREE.BufferGeometry {
  constructor(thickness) {
    super();
    this.t = thickness;
    const grid = (COLS + 1) * (ROWS + 1);
    this.grid = grid;
    const edge = [];
    for (let j = 0; j <= COLS; j++) edge.push([j, 0]);
    for (let k = 1; k <= ROWS; k++) edge.push([COLS, k]);
    for (let j = COLS - 1; j >= 0; j--) edge.push([j, ROWS]);
    this.edge = edge;
    const count = grid * 2 + edge.length * 2;
    this.pos = new Float32Array(count * 3);
    this.nor = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    const idx = [[], [], []];
    const at = (j, k) => j * (ROWS + 1) + k;
    for (let j = 0; j <= COLS; j++) {
      for (let k = 0; k <= ROWS; k++) {
        const i = at(j, k);
        uv.set([j / COLS, 1 - k / ROWS], i * 2);
        uv.set([1 - j / COLS, 1 - k / ROWS], (grid + i) * 2);
        if (j === COLS || k === ROWS) continue;
        const [a, b, c, d] = [i, at(j + 1, k), at(j, k + 1), at(j + 1, k + 1)];
        idx[0].push(a, c, b, b, c, d);
        idx[1].push(grid + a, grid + b, grid + c, grid + b, grid + d, grid + c);
      }
    }
    for (let e = 0; e < edge.length - 1; e++) {
      const a = grid * 2 + e * 2;
      idx[2].push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    this.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    this.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.setIndex(idx.flat());
    let start = 0;
    idx.forEach((list, g) => {
      this.addGroup(start, list.length, g);
      start += list.length;
    });
    this.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
  }

  /**
   * @param u    0 = lying on the right, 1 = lying on the left
   * @param y0   height of the underside when on the right
   * @param y1   height of the underside when on the left
   * @param lag  how far the spine trails the outer edge (0 = stiff board)
   * @param open 0..1, how far the book is open: resting pages bulge up out of the spine
   * @param glue distance kept from the cover this sheet is glued to; y0 and y1 are then the cover's
   */
  bend(u, y0, y1, lag, open, glue = 0) {
    const { pos, nor, grid, t } = this;
    const ds = W / COLS;
    const lift = Math.sin(Math.PI * u);
    for (let k = 0; k <= ROWS; k++) {
      const v = k / ROWS;
      // the near corner is pulled a touch ahead of the far one
      const uk = Math.min(1, Math.max(0, u + lag * 0.09 * (v - 0.5) * lift));
      const f = ease(uk * (1 + lag) - lag);
      let x = -Math.sin(Math.PI * f) * glue;
      let y = spineHeight(y0, y1, f) + t / 2 + Math.cos(Math.PI * f) * glue;
      for (let j = 0; j <= COLS; j++) {
        const s = j / COLS;
        const a = Math.PI * ease(uk * (1 + lag) - lag * (1 - s));
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        // the bulge next to the spine: quick rise, slow fall toward the outer edge. The parts
        // that still lie flat keep it, or the page beneath would show through them
        const rest = 0.085 * open * cos * cos;
        const bulge = rest * (Math.exp(-s * 4) - Math.exp(-s * 20));
        const slope = (rest * (20 * Math.exp(-s * 20) - 4 * Math.exp(-s * 4))) / W;
        const nl = Math.hypot(1, slope);
        const nx = (-sin - slope * Math.abs(cos)) / nl;
        const ny = cos / nl;
        const i = (j * (ROWS + 1) + k) * 3;
        const b = i + grid * 3;
        const px = x;
        const py = y + bulge;
        const pz = (v - 0.5) * H;
        pos[i] = px - (sin * t) / 2;
        pos[i + 1] = py + (cos * t) / 2;
        pos[b] = px + (sin * t) / 2;
        pos[b + 1] = py - (cos * t) / 2;
        pos[i + 2] = pos[b + 2] = pz;
        nor[i] = nx;
        nor[i + 1] = ny;
        nor[b] = -nx;
        nor[b + 1] = -ny;
        x += cos * ds;
        y += sin * ds;
      }
    }
    this.edge.forEach(([j, k], e) => {
      const i = (j * (ROWS + 1) + k) * 3;
      const o = (grid * 2 + e * 2) * 3;
      for (let c = 0; c < 3; c++) {
        pos[o + c] = pos[i + c];
        pos[o + 3 + c] = pos[i + grid * 3 + c];
      }
      const side = k === 0 && j < COLS ? -1 : k === ROWS ? 1 : 0;
      nor.set([side ? 0 : 1, 0.2, side, side ? 0 : 1, 0.2, side], o);
    });
    this.attributes.position.needsUpdate = true;
    this.attributes.normal.needsUpdate = true;
  }
}
