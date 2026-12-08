/** Soft light beams and aurora blobs for the hero — decorative only. */
export function HeroAtmosphere() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
      <div className="aurora-blob absolute -top-24 left-[8%] h-[42vmin] w-[42vmin] rounded-full bg-sky-400/25 blur-3xl" />
      <div className="aurora-blob-slow absolute top-[30%] right-[-8%] h-[48vmin] w-[48vmin] rounded-full bg-brand-primary/30 blur-3xl" />
      <div className="aurora-blob absolute bottom-[-18%] left-[35%] h-[36vmin] w-[36vmin] rounded-full bg-cyan-300/15 blur-3xl [animation-delay:-6s]" />

      <div className="light-beam absolute -left-1/4 top-0 h-full w-1/2 rotate-12 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="light-beam-delayed absolute left-1/3 top-0 h-full w-1/3 -rotate-6 bg-gradient-to-r from-transparent via-sky-200/8 to-transparent" />

      <div className="noise-grain absolute inset-0 opacity-[0.07]" />
    </div>
  );
}
