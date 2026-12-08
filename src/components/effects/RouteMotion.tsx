export function RouteMotion() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="animate-glow absolute -top-24 right-[-10%] h-64 w-64 rounded-full bg-brand-primary/18 blur-3xl" />
      <div className="animate-glow absolute bottom-[-20%] left-[-5%] h-72 w-72 rounded-full bg-[#2563EB]/12 blur-3xl [animation-delay:1s]" />

      <svg
        className="absolute inset-0 h-full w-full opacity-15"
        viewBox="0 0 800 400"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          className="route-dash"
          d="M-20 280 C 120 220, 220 320, 360 250 S 580 160, 820 220"
          stroke="#93C5FD"
          strokeWidth="2"
        />
        <path
          className="route-dash"
          d="M-40 330 C 140 290, 260 360, 420 300 S 640 240, 860 290"
          stroke="#60A5FA"
          strokeWidth="1.5"
          style={{ animationDuration: "1.4s" }}
        />
      </svg>
    </div>
  );
}
