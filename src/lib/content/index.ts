interface Movement {
  roman: string;
  tempo: string;
  title: string;
  subtitle: string;
  duration: string;
  slug: string;
}

export const movements: Movement[] = [
  {
    roman: "I",
    tempo: "Allegro con fuoco",
    title: "The Baton & The Ledger",
    subtitle: "Finding my voice as school band chairman under a relentless teacher.",
    duration: "12 min read",
    slug: "the-baton-and-the-ledger",
  },
  {
    roman: "II",
    tempo: "Ticking — Pressato",
    title: "The Weight of Different Worlds",
    subtitle: "University, family expectations, and the quiet panic of a ticking clock.",
    duration: "15 min read",
    slug: "weight-of-different-worlds",
  },
  {
    roman: "III",
    tempo: "Largo silencioso",
    title: "Notes in the Dark",
    subtitle: "Navigating unspoken depression when ambition collides with reality.",
    duration: "18 min read",
    slug: "notes-in-the-dark",
  },
  {
    roman: "IV",
    tempo: "Adagio appassionato",
    title: "Unfinished Duets",
    subtitle: "The love stories that ended before the final cadence.",
    duration: "14 min read",
    slug: "unfinished-duets",
  },
  {
    roman: "V",
    tempo: "Scherzo — Detached",
    title: "After the Curtain",
    subtitle: "How heartbreak reshaped me, and why I stopped looking for permanence.",
    duration: "11 min read",
    slug: "after-the-curtain",
  },
];
