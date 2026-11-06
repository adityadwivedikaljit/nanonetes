// web/apps/atlas/slices.ts — THE 2D SLICE VIEW.
//
// The 3D stage is the sculpture; the volume itself IS a parcellation map.
// This is the map: one orthogonal slice at a time, drawn from
// labels-u8.lo.bin in the same palette the 3D stage tints with, a hairline
// crosshair that follows the pointer, and the structure under the pointer
// named right there.
//
// wheel = walk the stack · click = open the region · 1/2/3 = planes.

export type Plane = 'axial' | 'coronal' | 'sagittal';

export interface SliceSource {
  labels: Uint8Array;                       // dims^3, label ids
  dims: [number, number, number];           // x=R, y=A, z=S
  bbox: [[number, number], [number, number], [number, number]];
  rgba: Uint8Array;                         // 256*4 palette, id -> colour
  nameOf: (id: number) => string;           // label id -> display name
  regionOf: (id: number) => string | null;  // label id -> region id
  regionNameOf: (id: string) => string;     // region id -> display name
}

export interface SliceView {
  show(): void;
  hide(): void;
  visible(): boolean;
  setPlane(p: Plane): void;
  plane(): Plane;
}

interface Options {
  source: SliceSource;
  onPick?: (regionId: string | null, labelId: number) => void;
}

const PLANE_LABEL: Record<Plane, string> = { axial: 'Axial', coronal: 'Coronal', sagittal: 'Sagittal' };

export function mountSliceView(opts: Options): SliceView {
  const { source } = opts;
  const [dx, dy, dz] = source.dims;
  const [[x0, x1], [y0, y1], [z0, z1]] = source.bbox;

  const root = document.createElement('div');
  root.className = 'slice-stage';
  root.setAttribute('aria-label', '2D slice viewer');
  root.innerHTML = `
    <canvas class="slice-canvas"></canvas>
    <div class="slice-tip" hidden><span class="n"></span><span class="r"></span></div>
    <div class="slice-hud">
      <div class="seg" role="group" aria-label="Plane">
        <button type="button" data-plane="axial" class="active">${PLANE_LABEL.axial}</button>
        <button type="button" data-plane="coronal">${PLANE_LABEL.coronal}</button>
        <button type="button" data-plane="sagittal">${PLANE_LABEL.sagittal}</button>
      </div>
      <span class="slice-meta mono"></span>
      <span class="slice-hint">wheel · slice &nbsp;/&nbsp; click · open region</span>
    </div>`;
  document.body.appendChild(root);

  const canvas = root.querySelector('canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const tip = root.querySelector('.slice-tip') as HTMLDivElement;
  const tipName = tip.querySelector('.n') as HTMLSpanElement;
  const tipRegion = tip.querySelector('.r') as HTMLSpanElement;
  const meta = root.querySelector('.slice-meta') as HTMLSpanElement;

  const off = document.createElement('canvas');
  off.width = dx; off.height = dy;
  const offCtx = off.getContext('2d')!;
  const img = offCtx.createImageData(dx, dy);

  let plane: Plane = 'axial';
  let index = 0;   // set by the first renderSlice -> bestSlice(plane)
  let cursor: { x: number; y: number } | null = null;
  let dpr = Math.min(devicePixelRatio || 1, 2);
  let view = { x: 0, y: 0, w: 1, h: 1, scale: 1 };
  let crop = { sx: 0, sy: 0, sw: dx, sh: dy };
  let visible = false;

  const dimOf = (p: Plane) => (p === 'axial' ? dz : p === 'coronal' ? dy : dx);
  const maxIndex = () => dimOf(plane) - 1;

  function planeCrop(p: Plane): { sx: number; sy: number; sw: number; sh: number } {
    if (p === 'axial') return { sx: x0, sy: dy - 1 - y1, sw: x1 - x0 + 1, sh: y1 - y0 + 1 };
    if (p === 'coronal') return { sx: x0, sy: dz - 1 - z1, sw: x1 - x0 + 1, sh: z1 - z0 + 1 };
    return { sx: dy - 1 - y1, sy: dz - 1 - z1, sw: y1 - y0 + 1, sh: z1 - z0 + 1 };
  }

  /** The slice that shows the most tissue — a midline sagittal is mostly
      fissure, so "middle" is a bad default there. Coarse sample, once. */
  function bestSlice(p: Plane): number {
    const dim = dimOf(p);
    let best = Math.round(dim / 2), bestN = -1;
    for (let k = 0; k < dim; k += 2) {
      let n = 0;
      for (let a = 0; a < 256; a += 4) {
        for (let b = 0; b < 256; b += 4) {
          let x = 0, y = 0, z = 0;
          if (p === 'axial') { x = a; y = b; z = k; }
          else if (p === 'coronal') { x = a; y = k; z = b; }
          else { x = k; y = a; z = b; }
          if (source.labels[(x * dy + y) * dz + z]) n++;
        }
      }
      if (n > bestN) { bestN = n; best = k; }
    }
    return best;
  }

  /** Build the current slice into the offscreen canvas (full 256² plane). */
  function renderSlice(): void {
    const data = img.data;
    data.fill(0);
    for (let j = 0; j < dy; j++) {
      for (let i = 0; i < dx; i++) {
        let x = 0, y = 0, z = 0, ok = false;
        if (plane === 'axial') {
          x = i; y = dy - 1 - j; z = index;
          ok = x < dx && y < dy && z < dz;
        } else if (plane === 'coronal') {
          x = i; y = index; z = dz - 1 - j;
          ok = x < dx && z < dz && y < dy;
        } else {
          y = dy - 1 - i; z = dz - 1 - j; x = index;
          ok = y < dy && z < dz && x < dx;
        }
        if (!ok) continue;
        const id = source.labels[(x * dy + y) * dz + z] ?? 0;
        if (!id) continue;
        const o = (j * dx + i) * 4;
        const p = id * 4;
        data[o] = source.rgba[p]!; data[o + 1] = source.rgba[p + 1]!;
        data[o + 2] = source.rgba[p + 2]!; data[o + 3] = 255;
      }
    }
    offCtx.putImageData(img, 0, 0);
    meta.textContent = `${PLANE_LABEL[plane].toLowerCase()} ${index + 1} / ${dimOf(plane)}`;
  }

  /** Fit the anatomy (not the empty 256³ box) into the stage, integer-scaled. */
  function layout(): void {
    const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    crop = planeCrop(plane);
    const availW = Math.max(220, w - 660);   // the two panels frame the stage
    const availH = Math.max(220, h - 150);
    const scale = Math.max(1, Math.floor(Math.min(availW / crop.sw, availH / crop.sh)));
    const dw = crop.sw * scale, dh = crop.sh * scale;
    view = { x: Math.round((w - dw) / 2), y: Math.round((h - dh) / 2) - 10, w: dw, h: dh, scale };
    draw();
  }

  function draw(): void {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, crop.sx, crop.sy, crop.sw, crop.sh, view.x, view.y, view.w, view.h);

    if (!cursor) return;
    const cx = Math.round(cursor.x) + 0.5, cy = Math.round(cursor.y) + 0.5;
    if (cx < view.x || cx > view.x + view.w || cy < view.y || cy > view.y + view.h) return;

    // THE CROSSHAIR: a hairline x and y through the pointer — the origin is
    // the pointer, not a fixed cross in the middle of the frame
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(view.x, cy); ctx.lineTo(view.x + view.w, cy);
    ctx.moveTo(cx, view.y); ctx.lineTo(cx, view.y + view.h);
    ctx.stroke();

    // a dot on the exact voxel under the pointer
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
  }

  function voxelAt(clientX: number, clientY: number): { id: number; x: number; y: number; z: number } | null {
    const rect = root.getBoundingClientRect();
    const px = clientX - rect.left, py = clientY - rect.top;
    if (px < view.x || px >= view.x + view.w || py < view.y || py >= view.y + view.h) return null;
    const i = crop.sx + Math.floor(((px - view.x) / view.w) * crop.sw);
    const j = crop.sy + Math.floor(((py - view.y) / view.h) * crop.sh);
    let x = 0, y = 0, z = 0;
    if (plane === 'axial') { x = i; y = dy - 1 - j; z = index; }
    else if (plane === 'coronal') { x = i; y = index; z = dz - 1 - j; }
    else { y = dy - 1 - i; z = dz - 1 - j; x = index; }
    if (x < 0 || y < 0 || z < 0 || x >= dx || y >= dy || z >= dz) return null;
    const id = source.labels[(x * dy + y) * dz + z] ?? 0;
    return { id, x, y, z };
  }

  function placeTip(localX: number, localY: number): void {
    const r = root.getBoundingClientRect();
    let left = localX + 16, top = localY + 14;
    const tw = tip.offsetWidth || 200, th = tip.offsetHeight || 44;
    if (left + tw > r.width - 12) left = localX - tw - 14;
    if (top + th > r.height - 96) top = localY - th - 12;
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }

  function onMove(ev: MouseEvent): void {
    const r = root.getBoundingClientRect();
    const localX = ev.clientX - r.left, localY = ev.clientY - r.top;
    cursor = { x: localX, y: localY };
    const v = voxelAt(ev.clientX, ev.clientY);
    if (v && v.id > 0) {
      tipName.textContent = source.nameOf(v.id);
      const reg = source.regionOf(v.id);
      tipRegion.textContent = reg
        ? `${source.regionNameOf(reg)} · voxel ${v.x} ${v.y} ${v.z}`
        : `unjoined parcel · voxel ${v.x} ${v.y} ${v.z}`;
      tip.hidden = false;
      placeTip(localX, localY);
    } else {
      tip.hidden = true;
    }
    draw();
  }

  function onLeave(): void {
    cursor = null;
    tip.hidden = true;
    draw();
  }

  function onWheel(ev: WheelEvent): void {
    ev.preventDefault();
    const dir = ev.deltaY > 0 ? 1 : -1;
    index = Math.max(0, Math.min(maxIndex(), index + dir));
    renderSlice();
    draw();
  }

  function onClick(ev: MouseEvent): void {
    const v = voxelAt(ev.clientX, ev.clientY);
    if (!v || v.id <= 0) return;
    opts.onPick?.(source.regionOf(v.id), v.id);
  }

  function setPlane(p: Plane): void {
    plane = p;
    index = bestSlice(p);
    root.querySelectorAll<HTMLButtonElement>('[data-plane]').forEach((b) =>
      b.classList.toggle('active', b.dataset.plane === p));
    renderSlice();
    layout();
  }

  root.addEventListener('mousemove', onMove);
  root.addEventListener('mouseleave', onLeave);
  root.addEventListener('wheel', onWheel, { passive: false });
  root.addEventListener('click', onClick);
  root.querySelectorAll<HTMLButtonElement>('[data-plane]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      setPlane((b.dataset.plane as Plane | undefined) ?? 'axial');
    });
  });
  new ResizeObserver(() => { if (visible) layout(); }).observe(root);

  globalThis.addEventListener('keydown', (ev) => {
    if (!visible) return;
    if (ev.key === '1') setPlane('axial');
    else if (ev.key === '2') setPlane('coronal');
    else if (ev.key === '3') setPlane('sagittal');
    else if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') { index = Math.min(maxIndex(), index + 1); renderSlice(); draw(); }
    else if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') { index = Math.max(0, index - 1); renderSlice(); draw(); }
    else return;
    ev.preventDefault();
  });

  index = bestSlice('axial');
  renderSlice();

  return {
    show() {
      visible = true;
      root.classList.add('on');
      renderSlice();
      layout();
    },
    hide() {
      visible = false;
      root.classList.remove('on');
    },
    visible: () => visible,
    setPlane,
    plane: () => plane,
  };
}
