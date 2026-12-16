/**
 * "Crumble away" exit for the home intro splash.
 *
 * Draws the splash (black background, logo, tagline) onto a canvas, cracks it
 * into irregular triangular shards, then lets the shards fall away from the
 * bottom up — with a faint grey dust — revealing the page underneath.
 * Monochrome and restrained by design.
 */

type Shard = {
  img: HTMLCanvasElement;
  x: number; // bbox left (css px)
  y: number; // bbox top
  w: number;
  h: number;
  cx: number; // rotation pivot (centroid, relative to bbox)
  cy: number;
  delay: number; // seconds after crack phase
  vx: number;
  vy: number;
  vr: number;
  started: boolean;
};

type Dust = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  born: number;
  life: number;
};

const CRACK_MS = 380; // crack lines fade in before anything moves
const SWEEP_S = 0.95; // time for the collapse to travel bottom → top
const SHARD_LIFE_S = 1.15; // how long a single shard stays visible once moving
const GRAVITY = 2100; // px/s²

function drawSnapshot(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  logo: HTMLImageElement | null,
  tagline: HTMLElement | null
) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);

  if (logo && logo.complete && logo.naturalWidth > 0) {
    const r = logo.getBoundingClientRect();
    // replicate object-fit: contain
    const scale = Math.min(r.width / logo.naturalWidth, r.height / logo.naturalHeight);
    const dw = logo.naturalWidth * scale;
    const dh = logo.naturalHeight * scale;
    ctx.drawImage(logo, r.left + (r.width - dw) / 2, r.top + (r.height - dh) / 2, dw, dh);
  }

  // The tagline may be plain text or split into per-word <span>s (for the
  // word-by-word intro), so walk every text node inside it.
  if (tagline) {
    const cs = getComputedStyle(tagline);
    ctx.fillStyle = cs.color || "#fff";
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.textBaseline = "middle";
    const ls = parseFloat(cs.letterSpacing);
    if ("letterSpacing" in ctx && !Number.isNaN(ls)) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ls}px`;
    }
    const upper = cs.textTransform === "uppercase";
    const range = document.createRange();
    const walker = document.createTreeWalker(tagline, NodeFilter.SHOW_TEXT);
    let textNode: Node | null;
    while ((textNode = walker.nextNode())) {
      const text = textNode.textContent ?? "";
      const re = /\S+/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        range.setStart(textNode, m.index);
        range.setEnd(textNode, m.index + m[0].length);
        const rect = range.getClientRects()[0];
        if (!rect) continue;
        ctx.fillText(upper ? m[0].toUpperCase() : m[0], rect.left, rect.top + rect.height / 2);
      }
    }
  }
}

export function runCrumble(opts: {
  logo: HTMLImageElement | null;
  tagline: HTMLElement | null;
  onReady: () => void; // canvas is on screen — hide the DOM splash now
  onDone: () => void;
}): () => void {
  const { logo, tagline, onReady, onDone } = opts;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: `${W}px`,
    height: `${H}px`,
    zIndex: "101",
    pointerEvents: "none",
  } as Partial<CSSStyleDeclaration>);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    onDone();
    return () => {};
  }

  // 1. Snapshot of the splash
  const snap = document.createElement("canvas");
  snap.width = canvas.width;
  snap.height = canvas.height;
  const sctx = snap.getContext("2d")!;
  sctx.scale(dpr, dpr);
  drawSnapshot(sctx, W, H, logo, tagline);

  // 2. Jittered grid → triangle shards
  const cell = Math.max(42, Math.min(80, Math.max(W, H) / 24));
  const cols = Math.ceil(W / cell);
  const rows = Math.ceil(H / cell);
  const cw = W / cols;
  const ch = H / rows;
  const pts: [number, number][][] = [];
  for (let j = 0; j <= rows; j++) {
    pts[j] = [];
    for (let i = 0; i <= cols; i++) {
      const edgeX = i === 0 || i === cols;
      const edgeY = j === 0 || j === rows;
      const jx = edgeX ? 0 : (Math.random() - 0.5) * cw * 0.7;
      const jy = edgeY ? 0 : (Math.random() - 0.5) * ch * 0.7;
      pts[j][i] = [i * cw + jx, j * ch + jy];
    }
  }

  // crack overlay (all shard edges), faded in during the crack phase
  const cracks = document.createElement("canvas");
  cracks.width = canvas.width;
  cracks.height = canvas.height;
  const cctx = cracks.getContext("2d")!;
  cctx.scale(dpr, dpr);
  cctx.strokeStyle = "rgba(255,255,255,0.09)";
  cctx.lineWidth = 0.75;

  const shards: Shard[] = [];
  const makeShard = (tri: [number, number][]) => {
    const xs = tri.map((p) => p[0]);
    const ys = tri.map((p) => p[1]);
    const x = Math.floor(Math.min(...xs)) - 1;
    const y = Math.floor(Math.min(...ys)) - 1;
    const w = Math.ceil(Math.max(...xs)) + 1 - x;
    const h = Math.ceil(Math.max(...ys)) + 1 - y;

    const img = document.createElement("canvas");
    img.width = Math.max(1, Math.round(w * dpr));
    img.height = Math.max(1, Math.round(h * dpr));
    const ic = img.getContext("2d")!;
    ic.scale(dpr, dpr);
    ic.beginPath();
    ic.moveTo(tri[0][0] - x, tri[0][1] - y);
    ic.lineTo(tri[1][0] - x, tri[1][1] - y);
    ic.lineTo(tri[2][0] - x, tri[2][1] - y);
    ic.closePath();
    ic.save();
    ic.clip();
    ic.drawImage(snap, x * dpr, y * dpr, w * dpr, h * dpr, 0, 0, w, h);
    ic.restore();
    ic.strokeStyle = "rgba(255,255,255,0.09)";
    ic.lineWidth = 0.75;
    ic.stroke();

    cctx.beginPath();
    cctx.moveTo(tri[0][0], tri[0][1]);
    cctx.lineTo(tri[1][0], tri[1][1]);
    cctx.lineTo(tri[2][0], tri[2][1]);
    cctx.closePath();
    cctx.stroke();

    const gx = (xs[0] + xs[1] + xs[2]) / 3;
    const gy = (ys[0] + ys[1] + ys[2]) / 3;
    // collapse travels bottom → top, with a ragged front
    const delay = (1 - gy / H) * SWEEP_S + Math.random() * 0.22 + Math.abs(gx / W - 0.5) * 0.12;

    shards.push({
      img,
      x,
      y,
      w,
      h,
      cx: gx - x,
      cy: gy - y,
      delay,
      vx: (Math.random() - 0.5) * 90,
      vy: -Math.random() * 120,
      vr: (Math.random() - 0.5) * 2.4,
      started: false,
    });
  };

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = pts[j][i];
      const b = pts[j][i + 1];
      const c = pts[j + 1][i + 1];
      const d = pts[j + 1][i];
      if (Math.random() < 0.5) {
        makeShard([a, b, c]);
        makeShard([a, c, d]);
      } else {
        makeShard([a, b, d]);
        makeShard([b, c, d]);
      }
    }
  }

  // 3. Animate
  document.body.appendChild(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.drawImage(snap, 0, 0, W, H);
  onReady();

  const dust: Dust[] = [];
  const t0 = performance.now();
  const maxDelay = Math.max(...shards.map((s) => s.delay));
  const endAt = CRACK_MS / 1000 + maxDelay + SHARD_LIFE_S + 0.3;
  let raf = 0;
  let cancelled = false;

  const frame = (now: number) => {
    if (cancelled) return;
    const elapsed = (now - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (elapsed * 1000 < CRACK_MS) {
      const k = elapsed / (CRACK_MS / 1000);
      ctx.drawImage(snap, 0, 0, W, H);
      ctx.globalAlpha = k;
      ctx.drawImage(cracks, 0, 0, W, H);
      ctx.globalAlpha = 1;
    } else {
      const t = elapsed - CRACK_MS / 1000;
      for (const s of shards) {
        const st = t - s.delay;
        if (st <= 0) {
          ctx.drawImage(s.img, s.x, s.y, s.w, s.h);
          continue;
        }
        if (!s.started) {
          s.started = true;
          const n = 1 + (Math.random() < 0.6 ? 1 : 0);
          for (let k = 0; k < n; k++) {
            dust.push({
              x: s.x + s.cx + (Math.random() - 0.5) * s.w * 0.6,
              y: s.y + s.cy + (Math.random() - 0.5) * s.h * 0.6,
              vx: (Math.random() - 0.5) * 50,
              vy: -20 - Math.random() * 40,
              r: 0.6 + Math.random() * 1.2,
              born: t,
              life: 0.9 + Math.random() * 0.8,
            });
          }
        }
        if (st >= SHARD_LIFE_S) continue;
        const p = st / SHARD_LIFE_S;
        const dx = s.vx * st;
        const dy = s.vy * st + 0.5 * GRAVITY * st * st;
        const alpha = p < 0.45 ? 1 : 1 - (p - 0.45) / 0.55;
        const scale = 1 - p * 0.18;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(s.x + s.cx + dx, s.y + s.cy + dy);
        ctx.rotate(s.vr * st);
        ctx.scale(scale, scale);
        ctx.drawImage(s.img, -s.cx, -s.cy, s.w, s.h);
        ctx.restore();
      }

      ctx.fillStyle = "rgb(170,170,170)";
      for (const d of dust) {
        const dt = t - d.born;
        if (dt > d.life) continue;
        const a = (1 - dt / d.life) * 0.45;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(d.x + d.vx * dt, d.y + d.vy * dt + 30 * dt * dt, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (elapsed < endAt) {
      raf = requestAnimationFrame(frame);
    } else {
      canvas.remove();
      onDone();
    }
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    canvas.remove();
  };
}
