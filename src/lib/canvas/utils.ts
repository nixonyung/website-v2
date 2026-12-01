import gsap from "gsap";

export const {
  checkPrefix,
  clamp,
  distribute,
  getUnit,
  interpolate,
  mapRange,
  normalize,
  pipe,
  random,
  selector,
  shuffle,
  snap,
  splitColor,
  toArray,
  unitize,
  wrap,
  wrapYoyo,
} = gsap.utils;

export function getLogicalSize(ctx: CanvasRenderingContext2D) {
  const dpr = ctx.getTransform().a || 1;

  return {
    width: ctx.canvas.width / dpr,
    height: ctx.canvas.height / dpr,
  };
}

export function createRadialGradient(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  stops: readonly (readonly [number, string])[],
) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }

  return grad;
}
