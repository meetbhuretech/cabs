"use client";

import { useEffect, useState } from "react";

const MIN_VISIBLE_MS = 1400;
const FADE_MS = 500;

/**
 * Full-screen taxi loading screen. It is rendered on the server, so it shows
 * immediately while the page is loading, then fades out once the page has
 * finished loading (and has been visible for a minimum time so the animation
 * is not just a flash).
 */
export function TaxiLoader() {
  const [phase, setPhase] = useState<"visible" | "leaving" | "gone">("visible");

  useEffect(() => {
    const start = performance.now();
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let removeTimer: ReturnType<typeof setTimeout> | undefined;

    function finish() {
      const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - start));
      hideTimer = setTimeout(() => {
        setPhase("leaving");
        removeTimer = setTimeout(() => setPhase("gone"), FADE_MS);
      }, wait);
    }

    if (document.readyState === "complete") {
      finish();
    } else {
      window.addEventListener("load", finish, { once: true });
    }

    return () => {
      window.removeEventListener("load", finish);
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`taxi-loader ${phase === "leaving" ? "taxi-loader--leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Loading JRajCab"
    >
      <div className="taxi-loader__brand font-display">
        JRaj<span>Cab</span>
      </div>

      <div className="taxi-loader__scene" aria-hidden>
        <div className="taxi-loader__city" />

        <div className="taxi-loader__taxi">
          <svg viewBox="0 0 220 90" className="taxi-loader__taxi-svg" fill="none">
            {/* roof sign */}
            <rect x="92" y="6" width="36" height="12" rx="3" fill="#FACC15" />
            <text
              x="110"
              y="15.5"
              textAnchor="middle"
              fontSize="8"
              fontWeight="800"
              fill="#0F172A"
              fontFamily="sans-serif"
            >
              TAXI
            </text>
            {/* body */}
            <path
              d="M12 62c0-8 4-12 12-14l22-6 20-22c3-3 6-4 10-4h48c5 0 9 2 12 5l18 21 26 6c8 2 12 6 12 14v6c0 3-2 5-5 5H17c-3 0-5-2-5-5v-6z"
              fill="#FACC15"
            />
            {/* checker stripe */}
            <rect x="14" y="52" width="192" height="5" fill="#0F172A" opacity="0.85" />
            <g fill="#FACC15">
              {Array.from({ length: 24 }).map((_, i) => (
                <rect key={i} x={14 + i * 8} y={i % 2 ? 52 : 54.5} width="4" height="2.5" />
              ))}
            </g>
            {/* windows */}
            <path d="M62 44l16-17c1-1 3-2 5-2h24v19H62z" fill="#BAE6FD" />
            <path d="M114 25h14c3 0 5 1 7 3l14 16h-35V25z" fill="#BAE6FD" />
            {/* headlight */}
            <rect x="196" y="56" width="10" height="6" rx="2" fill="#FFF7CD" />
            <path
              className="taxi-loader__beam"
              d="M206 59l70-14v28z"
              fill="url(#taxiBeam)"
            />
            <defs>
              <linearGradient id="taxiBeam" x1="206" y1="59" x2="276" y2="59">
                <stop stopColor="#FFF7CD" stopOpacity="0.7" />
                <stop offset="1" stopColor="#FFF7CD" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* tail light */}
            <rect x="12" y="56" width="6" height="6" rx="2" fill="#EF4444" />
            {/* wheels */}
            <g className="taxi-loader__wheel taxi-loader__wheel--rear">
              <circle cx="56" cy="76" r="13" fill="#0F172A" />
              <circle cx="56" cy="76" r="6" fill="#CBD5E1" />
              <path d="M56 70v12M50 76h12" stroke="#0F172A" strokeWidth="2" />
            </g>
            <g className="taxi-loader__wheel taxi-loader__wheel--front">
              <circle cx="162" cy="76" r="13" fill="#0F172A" />
              <circle cx="162" cy="76" r="6" fill="#CBD5E1" />
              <path d="M162 70v12M156 76h12" stroke="#0F172A" strokeWidth="2" />
            </g>
          </svg>
        </div>

        <div className="taxi-loader__road">
          <div className="taxi-loader__lane" />
        </div>
      </div>

      <p className="taxi-loader__text">
        Finding your ride
        <span className="taxi-loader__dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      </p>

      <div className="taxi-loader__bar" aria-hidden>
        <span />
      </div>
    </div>
  );
}
