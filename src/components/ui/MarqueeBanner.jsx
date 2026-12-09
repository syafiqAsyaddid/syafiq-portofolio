import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

export default function MarqueeBanner({
  items = ['ABOUT ME', 'DEVELOPER ID CARD', 'RETRO OS SYSTEM'],
  bg = 'bg-[#FF4D38]',
  textColor = 'text-[#FFFFFF]',
  tilt = 'sm:-rotate-1',
  scrollVelocityRef,
}) {
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsPaused(true);
      return;
    }

    let rafId;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isPaused && trackRef.current) {
        const velocity = scrollVelocityRef?.current ? Math.abs(scrollVelocityRef.current) : 0;
        const speedMultiplier = Math.min(2.2, 1 + velocity * 0.025);
        offsetRef.current -= 1.8 * dt * speedMultiplier;
        if (offsetRef.current <= -50) {
          offsetRef.current += 50;
        }
        trackRef.current.style.transform = `translate3d(${offsetRef.current}%, 0, 0)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, scrollVelocityRef]);

  const halfItems = [...items, ...items, ...items];
  const repeatedItems = [...halfItems, ...halfItems];

  return (
    <div className="relative z-20 w-full overflow-x-clip py-1">
      <div
        className={`relative ${bg} ${textColor} border-y-[3px] border-[#111111] py-2.5 overflow-hidden shadow-[0px_4px_0px_#111111] ${tilt}`}
      >
        <div className="flex items-center justify-between">
          <div
            ref={trackRef}
            className="flex items-center whitespace-nowrap will-change-transform w-max"
          >
            {repeatedItems.map((label, idx) => (
              <div key={idx} className="flex items-center gap-4 mx-4">
                <span className="font-bungee text-sm sm:text-xl tracking-wider uppercase">
                  {label}
                </span>
                {/* Geometric Pixel Block Separator (replaces sparkle glyph) */}
                <svg
                  viewBox="0 0 16 16"
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="2"
                    y="2"
                    width="12"
                    height="12"
                    fill="#FFD026"
                    stroke="#111111"
                    strokeWidth="2"
                  />
                  <rect x="6" y="6" width="4" height="4" fill="#111111" />
                </svg>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiTick();
              setIsPaused((prev) => !prev);
            }}
            aria-label={isPaused ? 'Resume marquee ticker animation' : 'Pause marquee ticker animation'}
            aria-pressed={isPaused}
            className="relative z-10 mr-3 px-2.5 py-1 min-h-[36px] min-w-[44px] rounded bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] font-pixel text-[10px] font-bold uppercase shadow-[2px_2px_0px_#111111] hover:bg-[#FFD026] shrink-0"
          >
            {isPaused ? 'PLAY' : 'PAUSE'}
          </button>
        </div>
      </div>
    </div>
  );
}
