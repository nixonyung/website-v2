import chroma, { type Color } from "chroma-js";
import { sample } from "es-toolkit";
import { random } from "./utils";

export function createGrainPattern(
  ctx: CanvasRenderingContext2D,
  {
    size = 128,
    alpha = 11,
  }: {
    size?: number;
    alpha?: number;
  } = {},
) {
  const offscreen = new OffscreenCanvas(size, size);
  const oCtx = offscreen.getContext("2d");
  if (!oCtx) return null;

  const imgData = oCtx.getImageData(0, 0, offscreen.width, offscreen.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() * 255;

    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = alpha;
  }
  oCtx.putImageData(imgData, 0, 0);

  return ctx.createPattern(offscreen, "repeat");
}

export class FloatingGlyphEmitter {
  private charset;
  private throttleMs;
  private minDistance;
  private maxCount;
  private fillColor;
  private fontFamily;

  private glyphs: {
    char: string;
    x: number;
    y: number;
    vx: number;
    vy: number;
    alpha: number;
    rotation: number;
    scale: number;
  }[] = [];
  private lastSpawnTime = -1;
  private lastSpawnPos = { x: -1, y: -1 };

  constructor(
    charset: readonly string[],
    {
      throttleMs = 100,
      minDistance = 10,
      maxCount = 24,
      fillColor = chroma(0, 0, 0),
      fontFamily = '"Cormorant Garamond", Georgia, serif',
    }: {
      throttleMs?: number;
      minDistance?: number;
      maxCount?: number;
      fillColor?: Color;
      fontFamily?: string;
    } = {},
  ) {
    this.charset = charset;
    this.throttleMs = throttleMs;
    this.minDistance = minDistance;
    this.maxCount = maxCount;
    this.fillColor = fillColor;
    this.fontFamily = fontFamily;
  }

  emit(x: number, y: number) {
    if (!this.charset.length) return;

    const now = performance.now();
    const dist = Math.hypot(x - this.lastSpawnPos.x, y - this.lastSpawnPos.y);
    if (now - this.lastSpawnTime <= this.throttleMs || dist < this.minDistance) return;

    this.lastSpawnTime = now;
    this.lastSpawnPos = { x, y };

    this.glyphs.push({
      char: sample(this.charset),
      x,
      y,
      vx: random(-0.225, 0.225),
      vy: random(-0.9, -0.45),
      alpha: 0.75,
      rotation: random(-0.175, 0.175),
      scale: random(0.9, 1.25),
    });
    if (this.glyphs.length > this.maxCount) this.glyphs.shift();
  }

  draw(ctx: CanvasRenderingContext2D, time: number) {
    if (!this.glyphs.length) return;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = this.glyphs.length - 1; i >= 0; i--) {
      const g = this.glyphs[i];

      g.x += g.vx + Math.sin(time * 2 + i) * 0.15;
      g.y += g.vy;
      g.alpha -= 0.014;
      if (g.alpha <= 0.01) {
        this.glyphs.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rotation);
      ctx.font = `${Math.round(15 * g.scale)}px ${this.fontFamily}`;
      ctx.fillStyle = this.fillColor.alpha(g.alpha).css();
      ctx.fillText(g.char, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
}
