import chroma from "chroma-js";
import { merge } from "es-toolkit";
import type { DeepPartial } from "es-toolkit/types";
import gsap from "gsap";
import { createGrainPattern, FloatingGlyphEmitter } from "./effects";
import { clamp, createRadialGradient, getLogicalSize } from "./utils";

const STAFF_LINE_COUNT = 5;

export class ScoreScene {
  private config = {
    staffGap: 18,
    maxContentWidth: 820,
    hoverRadius: 10,
    maxPluckAmp: 100,
    pluckDecay: 0.925,
    pluckRadius: 75,
    waveSegments: 120,
    timeStep: 0.035,
    spotlightScale: 0.42,
    contentMargin: 24,
    asciiNotes: ["♩", "♪", "♫", "♬", "♭", "♮", "♯"] as readonly string[],
    colors: {
      ivory: chroma("#EDE8DC"),
      brass: chroma("#D4A359"),
      spotlightInner: chroma("rgba(212, 163, 89, 0.075)"),
      spotlightMid: chroma("rgba(22, 42, 86, 0.04)"),
      spotlightOuter: chroma("rgba(6, 11, 24, 0)"),
    },
  };

  public readonly staffState = Array.from({ length: STAFF_LINE_COUNT }, () => ({
    yOffset: 0,
    opacity: 1,
    pluckX: 0,
    pluckAmp: 0,
  }));
  public readonly indexLineState: { progress: number; opacity: number }[];
  public readonly targetLineYs: number[] = [];

  private grainPattern: CanvasPattern | null = null;
  private glyphEmitter: FloatingGlyphEmitter;
  private prevMouseY = -1;
  private time = 0;

  constructor(movementCount: number, options: DeepPartial<typeof this.config> = {}) {
    merge(this.config, options);

    this.glyphEmitter = new FloatingGlyphEmitter([...this.config.asciiNotes], {
      fillColor: this.config.colors.brass,
    });
    this.indexLineState = Array.from({ length: movementCount }, () => ({
      progress: 0,
      opacity: 0,
    }));
  }

  private staffLineYs(windowHeight: number) {
    return Array.from(
      { length: 5 },
      (_, i) => windowHeight * 0.5 + (i - 2) * this.config.staffGap + this.staffState[i].yOffset,
    );
  }

  onPointerMove = (x: number, y: number, windowHeight: number) => {
    const { maxPluckAmp, hoverRadius } = this.config;
    const lineYs = this.staffLineYs(windowHeight);

    for (const [i, s] of this.staffState.entries()) {
      if (s.opacity <= 0.2) continue;

      const lineY = lineYs[i];

      const isCrossed = this.prevMouseY >= 0 && y >= lineY !== this.prevMouseY >= lineY;
      const isClose = Math.abs(y - lineY) < hoverRadius;
      if (isCrossed || isClose) {
        if (isCrossed) s.pluckAmp = Math.max(s.pluckAmp, Math.abs(y - this.prevMouseY) * 0.75);
        s.pluckAmp = clamp(maxPluckAmp * 0.1, maxPluckAmp, s.pluckAmp);
        s.pluckX = x;
      }
    }
    this.prevMouseY = y;

    this.glyphEmitter.emit(x, y);
  };

  draw = (ctx: CanvasRenderingContext2D, mouse: { x: number; y: number }, activeIndex: number) => {
    const { width, height } = getLogicalSize(ctx);
    this.time += this.config.timeStep;
    ctx.clearRect(0, 0, width, height);

    if (!this.grainPattern) {
      this.grainPattern = createGrainPattern(ctx);
    }
    if (this.grainPattern) {
      ctx.fillStyle = this.grainPattern;
      ctx.fillRect(0, 0, width, height);
    }

    const { spotlightInner, spotlightMid, spotlightOuter } = this.config.colors;
    ctx.fillStyle = createRadialGradient(
      ctx,
      mouse.x,
      mouse.y,
      Math.max(width, height) * this.config.spotlightScale,
      [
        [0, spotlightInner.css()],
        [0.5, spotlightMid.css()],
        [1, spotlightOuter.css()],
      ],
    );
    ctx.fillRect(0, 0, width, height);

    this.drawStaffLines(ctx, width, height);
    this.drawIndexLines(ctx, width, height, activeIndex);
    this.glyphEmitter.draw(ctx, this.time);
  };

  private drawStaffLines = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const {
      pluckDecay,
      pluckRadius,
      waveSegments,
      colors: { brass, ivory },
    } = this.config;
    const lineYs = this.staffLineYs(height);
    const twoSigmaSq = 2 * pluckRadius * pluckRadius;

    for (const [i, s] of this.staffState.entries()) {
      if (s.opacity <= 0.01) continue;

      s.pluckAmp *= pluckDecay;
      if (s.pluckAmp < 0.05) s.pluckAmp = 0;

      const baseY = lineYs[i];
      const exitFactor = Math.max(0, 1 - Math.abs(s.yOffset) / (height * 0.4));
      const activeAmp = s.pluckAmp * exitFactor;
      const glowIntensity = Math.min(1, activeAmp / 16);

      ctx.save();
      ctx.beginPath();
      ctx.lineWidth = 1.15 + glowIntensity * 0.85;
      ctx.strokeStyle =
        activeAmp > 0.8
          ? brass.alpha((0.36 + glowIntensity * 0.55) * s.opacity).css()
          : ivory.alpha(0.34 * s.opacity).css();

      if (activeAmp > 1.6) {
        ctx.shadowColor = brass.alpha(0.6 * glowIntensity).css();
        ctx.shadowBlur = 10 * glowIntensity;
      }

      ctx.moveTo(0, baseY);

      if (activeAmp <= 0.05) {
        ctx.lineTo(width, baseY);
      } else {
        for (let step = 1; step <= waveSegments; step++) {
          const t = step / waveSegments;
          const x = width * t;
          const dx = x - s.pluckX;
          const envelope = Math.exp(-(dx * dx) / twoSigmaSq);
          const wave =
            Math.sin(t * 48 - this.time * 16) * 0.7 + Math.sin(t * 96 + this.time * 24) * 0.3;

          ctx.lineTo(x, baseY + wave * activeAmp * envelope);
        }
      }

      ctx.stroke();
      ctx.restore();
    }
  };

  private drawIndexLines = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    activeIndex: number,
  ) => {
    const { contentMargin, maxContentWidth, colors } = this.config;
    const { brass, ivory } = colors;
    const marginX = Math.max(contentMargin, (width - maxContentWidth) / 2);

    for (const [i, line] of this.indexLineState.entries()) {
      if (line.opacity <= 0.01) continue;

      const p = line.progress;
      const currentY = gsap.utils.interpolate(
        height + 40 + i * 24,
        this.targetLineYs[i] ?? height * 0.5,
        p,
      );
      const leftX = gsap.utils.interpolate(0, marginX, p);
      const rightX = gsap.utils.interpolate(width, width - marginX, p);
      const isHovered = p > 0.85 && activeIndex === i;

      ctx.save();
      ctx.beginPath();
      ctx.lineWidth = isHovered ? 2 : 1.25;
      ctx.strokeStyle = (isHovered ? brass : ivory.alpha(0.42 * line.opacity)).css();

      if (isHovered) {
        ctx.shadowColor = brass.alpha(0.85).css();
        ctx.shadowBlur = 12;
      }

      ctx.moveTo(leftX, currentY);
      ctx.lineTo(rightX, currentY);
      ctx.stroke();
      ctx.restore();
    }
  };
}
