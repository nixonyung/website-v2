<script lang="ts">
  import { ScoreScene } from "#lib/canvas/scoreScene.ts";
  import FullscreenCanvas from "#lib/components/FullscreenCanvas.svelte";
  import { movements } from "#lib/content/index.ts";
  import { resolve } from "$app/paths";
  import gsap from "gsap";
  import { innerHeight, innerWidth } from "svelte/reactivity/window";

  let pageContainer = $state<HTMLElement | null>(null);
  let titleHeroEl = $state<HTMLElement | null>(null);
  let chapterEls = $state<(HTMLLIElement | null)[]>([]);
  let activeIndex = $state<number>(-1);
  let isIndexInteractive = $state<boolean>(false);

  const scene = new ScoreScene(movements.length);

  // Re-measure after chapterEls mount and whenever viewport dimensions change
  $effect(() => {
    innerWidth.current;
    innerHeight.current;

    for (const [i, el] of chapterEls.entries()) {
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const currentTranslateY = Number(gsap.getProperty(el, "y")) || 0;
      scene.targetLineYs[i] = rect.bottom - currentTranslateY;
    }
  });

  $effect(() => {
    if (!pageContainer) return;

    const gsapCtx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pageContainer,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          onUpdate: (self) => {
            isIndexInteractive = self.progress > 0.65;
          },
        },
      });

      tl.to(titleHeroEl, { y: -90, opacity: 0, duration: 0.28, ease: "power3.in" }, 0);
      tl.to(
        scene.staffState,
        {
          yOffset: () => -window.innerHeight * 0.65,
          opacity: 0,

          stagger: 0.035,
          duration: 0.32,
          ease: "power4.in",
        },
        0.05,
      );
      tl.to(
        scene.indexLineState,
        { progress: 1, opacity: 1, stagger: 0.05, duration: 0.45, ease: "power3.out" },
        0.38,
      );
      tl.fromTo(
        chapterEls,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, stagger: 0.05, duration: 0.3, ease: "power3.out" },
        0.55,
      );
    }, pageContainer);

    return () => gsapCtx.revert();
  });
</script>

<svelte:head>
  <title>Collected Movements — An Autobiography</title>
</svelte:head>

<div
  class="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_42%,rgba(22,42,86,0.48)_0%,rgba(6,11,24,1)_72%)]"
  aria-hidden="true"
></div>

<FullscreenCanvas
  onPointerMove={scene.onPointerMove}
  onFrame={(ctx, mouse) => scene.draw(ctx, mouse, activeIndex)}
/>

<main bind:this={pageContainer} class="relative z-2 h-[240vh]">
  <div class="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
    <!-- 1. Borderless Conductor's Title Page -->
    <section
      bind:this={titleHeroEl}
      class="pointer-events-none absolute inset-0 z-3 flex items-center justify-center px-6 text-center"
      aria-label="Introduction"
    >
      <div
        class="relative flex w-full max-w-xl items-center justify-center"
        {@attach (el: HTMLElement) => {
          const tween = gsap.from(el, {
            y: 20,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            delay: 0.15,
          });
          return () => tween.revert();
        }}
      >
        <h1
          class="m-0 font-serif text-[clamp(2.8rem,6vw,4.3rem)] leading-none font-semibold tracking-tight text-ivory drop-shadow-[0_4px_20px_rgba(6,11,24,0.95)]"
        >
          Your Name
        </h1>

        <p
          class="absolute top-full mt-8 max-w-md font-serif text-xl leading-relaxed text-ivory/80 italic drop-shadow-[0_4px_18px_rgba(6,11,24,0.95)]"
        >
          An autobiography in movements—on rhythm, discipline, quiet survival, and the choices that
          carry us forward.
        </p>
      </div>
    </section>

    <!-- 2. Dynamic N-Movement Index -->
    <section
      class="z-2 w-full max-w-205 px-6 {isIndexInteractive
        ? 'pointer-events-auto'
        : 'pointer-events-none'}"
      aria-label="Movements"
    >
      <ul class="m-0 list-none p-0">
        {#each movements as item, i (item.slug)}
          <li
            bind:this={chapterEls[i]}
            class="opacity-0"
            onmouseenter={() => {
              if (isIndexInteractive) activeIndex = i;
            }}
            onmouseleave={() => (activeIndex = -1)}
          >
            <a
              href={resolve("/")}
              tabindex={isIndexInteractive ? 0 : -1}
              class="group grid grid-cols-1 items-baseline gap-1.5 py-4 text-inherit no-underline transition-transform duration-200 ease-out hover:translate-x-1.5 sm:grid-cols-[160px_1fr_auto] sm:gap-6 sm:py-5"
            >
              <div class="flex flex-col gap-1">
                <span class="text-xs font-medium tracking-[0.16em] text-ivory/90 uppercase">
                  Movement {item.roman}
                </span>
                <span class="font-serif text-[0.95rem] text-ivory/50 italic">
                  {item.tempo}
                </span>
              </div>

              <div>
                <h2
                  class="mb-1 font-serif text-[1.65rem] font-semibold text-ivory transition-colors duration-200 group-hover:text-brass"
                >
                  {item.title}
                </h2>
                <p class="m-0 text-sm leading-relaxed text-ivory/65">
                  {item.subtitle}
                </p>
              </div>

              <span
                class="hidden text-xs tracking-wider whitespace-nowrap text-ivory/45 transition-colors group-hover:text-brass sm:inline"
              >
                {item.duration} &rarr;
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  </div>
</main>
