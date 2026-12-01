<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import gsap from "gsap";
  import { ScrollTrigger } from "gsap/ScrollTrigger";
  import type { Snippet } from "svelte";
  import "./layout.css";

  let {
    children,
  }: {
    children: Snippet;
  } = $props();
  let isCardOpen = $state<boolean>(false);

  // Hide the docked corner badge on the home cover since the big Calling Card is already centered there
  let isHomePage = $derived<boolean>(page.url.pathname === "/");

  function handleKeydown(e: KeyboardEvent): void {
    if (e.key === "Escape" && isCardOpen) {
      isCardOpen = false;
    }
  }

  $effect.pre(() => {
    gsap.registerPlugin(ScrollTrigger);
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<svelte:head>
  <link rel="preconnect" href="https://googleapis.com" />
  <link rel="preconnect" href="https://gstatic.com" crossorigin="anonymous" />
  <link
    href="https://googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<!-- Persistent Navigation Bar (Shown cleanly on chapter pages) -->
{#if !isHomePage}
  <header
    class="fixed top-0 right-0 left-0 z-40 flex items-center justify-between border-b border-ivory/10 bg-midnight/80 px-6 py-4 backdrop-blur-md"
  >
    <a
      href={resolve("/")}
      class="text-xs font-medium tracking-[0.2em] text-ivory/70 uppercase no-underline transition-colors hover:text-brass"
    >
      &larr; Score Index
    </a>

    <!-- Docked Mini Business Card Trigger -->
    <button
      type="button"
      onclick={() => (isCardOpen = true)}
      class="cursor-pointer border border-brass/35 bg-midnight-card px-3.5 py-1.5 text-[0.68rem] font-medium tracking-[0.2em] text-brass uppercase transition-all hover:border-brass hover:bg-brass/10"
    >
      Calling Card
    </button>
  </header>
{/if}

<!-- Main Page Content (+page.svelte or /chapters/[slug]/+page.svelte) -->
{@render children()}

<!-- Interactive Business Card Modal Overlay -->
{#if isCardOpen}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-midnight/85 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-label="Author Calling Card"
  >
    <!-- Backdrop click to close -->
    <button
      type="button"
      class="fixed inset-0 h-full w-full cursor-default bg-transparent"
      aria-label="Close calling card"
      onclick={() => (isCardOpen = false)}
    ></button>

    <!-- Engraved Business Card -->
    <div
      class="relative z-10 w-full max-w-110 border border-ivory/15 bg-midnight-card px-8 py-10 text-center shadow-[0_30px_90px_rgba(0,0,0,0.85)] ring-4 ring-midnight-card outline-1 -outline-offset-5 outline-brass/40 ring-inset sm:px-12 sm:py-12"
    >
      <button
        type="button"
        onclick={() => (isCardOpen = false)}
        class="absolute top-4 right-5 cursor-pointer text-xs tracking-widest text-ivory/40 uppercase transition-colors hover:text-brass"
        aria-label="Close"
      >
        Esc &times;
      </button>

      <span class="mb-4 block text-[0.68rem] font-medium tracking-[0.22em] text-brass">
        OPUS I &bull; CALLING CARD
      </span>

      <h2 class="mb-3 font-serif text-4xl font-semibold text-ivory">Your Name</h2>

      <p class="mb-6 font-serif text-lg leading-relaxed text-ivory/75 italic">
        Former school band chairman. Observer of quiet struggles, discipline, and imperfect human
        connections.
      </p>

      <div class="my-6 border-t border-ivory/10"></div>

      <!-- Contact / Social Links -->
      <div class="flex flex-col gap-2.5 text-xs tracking-[0.16em] text-ivory/70 uppercase">
        <a href="mailto:you@example.com" class="no-underline transition-colors hover:text-brass">
          you@example.com
        </a>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          class="no-underline transition-colors hover:text-brass"
        >
          GitHub / Portfolio
        </a>
      </div>
    </div>
  </div>
{/if}
