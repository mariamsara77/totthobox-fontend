"use client";

// ব্যবহার: {isTyping && <ThinkingIndicator />}

import { useEffect, useState } from "react";

// ভাবার সময় চোখ যেসব দিকে যায় (x, y)
const SPOTS = [
  [3, -4],
  [-3, -4],
  [0, -5],
  [4, -2],
  [-4, -2],
];

const styles = `
  .tt-ripple  { animation: tt-ripple 2.4s ease-out infinite; }
  .tt-float   { animation: tt-float 3s ease-in-out infinite; }
  .tt-shimmer { animation: tt-shimmer 1.6s ease-in-out infinite; }
  @keyframes tt-ripple {
    from { transform: scale(1); opacity: 1; }
    to   { transform: scale(1.45); opacity: 0; }
  }
  @keyframes tt-float   { 50% { transform: translateY(-3px); } }
  @keyframes tt-shimmer {
    from { transform: translateX(-100%); }
    to   { transform: translateX(100%); }
  }
  @media (prefers-reduced-motion: reduce) {
    .tt-ripple, .tt-float, .tt-shimmer { animation: none; opacity: 0; }
    .tt-float { opacity: 1; }
  }
`;

export default function ThinkingIndicator() {
  const [spot, setSpot] = useState(0);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let moveTimer: ReturnType<typeof setTimeout>;
    let blinkTimer: ReturnType<typeof setTimeout>;

    const move = () => {
      // আগের জায়গা বাদে অন্য যেকোনো একটি
      setSpot(
        (prev) =>
          (prev + 1 + Math.floor(Math.random() * (SPOTS.length - 1))) %
          SPOTS.length,
      );
      moveTimer = setTimeout(move, 900 + Math.random() * 900);
    };

    const doBlink = () => {
      setBlink(true);
      blinkTimer = setTimeout(() => {
        setBlink(false);
        blinkTimer = setTimeout(doBlink, 2000 + Math.random() * 2000);
      }, 120);
    };

    moveTimer = setTimeout(move, 600);
    blinkTimer = setTimeout(doBlink, 2000);

    return () => {
      clearTimeout(moveTimer);
      clearTimeout(blinkTimer);
    };
  }, []);

  const [x, y] = SPOTS[spot];

  return (
    <div
      className="flex w-full justify-start py-1.5"
      role="status"
      aria-live="polite"
      aria-label="AI উত্তর ভাবছে"
    >
      <style>{styles}</style>

      <div aria-hidden="true" className="inline-flex items-center gap-3.5">
        <div className="tt-float relative h-11 w-11 shrink-0">
          {/* ছড়িয়ে পড়া ঢেউ */}
          {[0, 1.2].map((delay) => (
            <span
              key={delay}
              className="tt-ripple absolute inset-0 rounded-full"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}

          {/* মুখ: চোখ যেদিকে যায়, মাথাও সেদিকে একটু কাত হয় */}
          <div
            className="relative flex h-full w-full items-center justify-center rounded-full transition-transform duration-500 ease-in-out"
            style={{ transform: `rotate(${x * 2.5}deg)` }}
          >
            <div
              className="flex gap-2 transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]"
              style={{ transform: `translate(${x}px, ${y}px)` }}
            >
              {[0, 1].map((eye) => (
                <span
                  key={eye}
                  className="h-3 w-2 rounded-full bg-black transition-transform duration-100 dark:bg-white"
                  style={{ transform: `scaleY(${blink ? 0.15 : 1})` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {["w-50", "w-36"].map((width, i) => (
            <div
              key={width}
              className={`relative h-2 overflow-hidden rounded-full bg-zinc-400/10 ${width}`}
            >
              <div
                className="tt-shimmer absolute inset-0 bg-linear-to-r from-transparent via-zinc-400/30 to-transparent"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
