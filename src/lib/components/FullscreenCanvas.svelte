<script lang="ts">
  import gsap from "gsap";
  import { untrack } from "svelte";
  import { devicePixelRatio, innerHeight, innerWidth } from "svelte/reactivity/window";

  const {
    onFrame,
    onPointerMove,
  }: {
    onFrame: (ctx: CanvasRenderingContext2D, mouse: { x: number; y: number }) => void;
    onPointerMove?: (x: number, y: number, height: number) => void;
  } = $props();

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let ctx = $state<CanvasRenderingContext2D | null>(null);

  let hasPointerMoved = false;
  const mouse = { x: 0, y: 0 };
  const xTo = gsap.quickTo(mouse, "x", { duration: 0.4, ease: "power3.out" });
  const yTo = gsap.quickTo(mouse, "y", { duration: 0.4, ease: "power3.out" });

  const width = $derived(innerWidth.current!);
  const height = $derived(innerHeight.current!);
  const dpr = $derived(Math.min(devicePixelRatio.current!, 2));

  let rafId = 0;

  $effect(() => {
    if (!canvasEl || !ctx || !width || !height) return;
    const w = width;
    const h = height;
    const currentDpr = dpr;

    untrack(() => {
      if (!canvasEl || !ctx) return;
      canvasEl.width = w * currentDpr;
      canvasEl.height = h * currentDpr;
      ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);

      if (!hasPointerMoved) {
        mouse.x = w * 0.5;
        mouse.y = h * 0.5;
      }
    });
  });

  $effect(() => {
    if (!ctx) return;

    untrack(() => {
      const loop = () => {
        if (ctx && width && height) {
          onFrame(ctx, mouse);
        }
        rafId = requestAnimationFrame(loop);
      };
      loop();
      return () => cancelAnimationFrame(rafId);
    });
  });
</script>

<svelte:window
  onmousemove={(ev: MouseEvent) => {
    if (!hasPointerMoved) {
      hasPointerMoved = true;
    }
    xTo(ev.x);
    yTo(ev.y);
    onPointerMove?.(ev.x, ev.y, height);
  }}
/>

<canvas
  bind:this={canvasEl}
  class="pointer-events-none fixed inset-0 z-1 h-screen w-screen"
  aria-hidden="true"
  {@attach (el: HTMLCanvasElement) => {
    ctx = el.getContext("2d");
  }}
></canvas>
