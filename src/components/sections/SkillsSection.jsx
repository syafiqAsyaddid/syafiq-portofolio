import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import BrutalistCard from '../ui/BrutalistCard';
import { IconControlSliders, IconReboot } from '../ui/RetroIcons';
import { CipherText } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

export default function SkillsSection({ skills, ambientMotionPaused = false }) {
  const sectionRef = useRef(null);
  const arenaRef = useRef(null);
  const puckRef = useRef(null);
  const vuNeedleRef = useRef(null);
  const isInView = useInViewport(sectionRef, 0.08);
  const puckPhysRef = useRef({ x: 32, y: 36, vx: 115, vy: 88 });

  const [selectedStackCode, setSelectedStackCode] = useState(null);
  const [stickerOffsets, setStickerOffsets] = useState(() =>
    skills.stickers.reduce((acc, item) => {
      acc[item.id] = { x: 0, y: 0 };
      return acc;
    }, {})
  );
  const [resetKey, setResetKey] = useState(0);

  // Autonomous Pinball Puck + Analog VU-Meter Needle
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || ambientMotionPaused || !isInView) return;

    let rafId;
    let last = performance.now();
    let t = 0;

    const tick = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      t += dt;

      if (vuNeedleRef.current) {
        const deg = selectedStackCode ? 40 : 12 + Math.sin(t * 3.8) * 18;
        vuNeedleRef.current.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      }

      const arena = arenaRef.current;
      const puck = puckRef.current;
      if (arena && puck) {
        const maxX = Math.max(40, arena.clientWidth - 46);
        const maxY = Math.max(40, arena.clientHeight - 46);
        const p = puckPhysRef.current;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.x <= 8) {
          p.x = 8;
          p.vx = Math.abs(p.vx);
        } else if (p.x >= maxX) {
          p.x = maxX;
          p.vx = -Math.abs(p.vx);
        }

        if (p.y <= 8) {
          p.y = 8;
          p.vy = Math.abs(p.vy);
        } else if (p.y >= maxY) {
          p.y = maxY;
          p.vy = -Math.abs(p.vy);
        }

        puck.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, ambientMotionPaused, selectedStackCode]);

  // Cursor Repulsion inside Physics Sticker Arena
  const handleStickerMouseEnter = (id, e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    soundEngine.playUiTick();

    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = centerX - e.clientX;
    const dy = centerY - e.clientY;
    const pushX = Math.max(-42, Math.min(42, dx * 0.85 + (Math.random() - 0.5) * 20));
    const pushY = Math.max(-32, Math.min(32, dy * 0.85 + (Math.random() - 0.5) * 20));

    setStickerOffsets((prev) => ({
      ...prev,
      [id]: {
        x: Math.max(-65, Math.min(65, (prev[id]?.x || 0) + pushX)),
        y: Math.max(-55, Math.min(55, (prev[id]?.y || 0) + pushY)),
      },
    }));
  };

  const handleResetStickers = () => {
    soundEngine.playChime();
    setStickerOffsets(
      skills.stickers.reduce((acc, item) => {
        acc[item.id] = { x: 0, y: 0 };
        return acc;
      }, {})
    );
    setResetKey((prev) => prev + 1);
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative bg-blueprint-grid border-b-[4px] border-[#111111] py-16 sm:py-24 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Rectangular OS Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-3 px-4 sm:px-5 py-3 bg-[#FFD026] border-[3px] border-[#111111] rounded-xl shadow-[5px_5px_0px_#111111] self-start">
            <IconControlSliders className="w-5 h-5 shrink-0" />
            <h2
              id="skills-heading"
              className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight"
            >
              Skills &amp; Tech Stack (Control Panel)
            </h2>
          </div>
          <p className="font-mono-code text-xs font-bold text-[#111111] bg-[#E2E6EE] px-3.5 py-2 rounded-lg border-2 border-[#111111] self-start sm:self-auto">
            CONTROL_PANEL.CPL // DRAG OR NUDGE CRAFT STICKERS
          </p>
        </div>

        {/* 3-Column Control Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* PANEL LEFT (5 cols): Front-End & Back-End Stack */}
          <BrutalistCard
            bg="bg-[#E2E6EE]"
            className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between min-w-0"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="px-4 py-1.5 bg-[#1FD655] border-[2.5px] border-[#111111] rounded-lg shadow-[3px_3px_0px_#111111]">
                  <h3 className="font-script text-2xl font-bold text-[#111111]">
                    Front-End &amp; Back-End Stack
                  </h3>
                </div>

                {/* Live Analog VU-Meter Gauge */}
                <div
                  aria-hidden="true"
                  className="w-16 h-10 bg-[#FFFFFF] border-2 border-[#111111] rounded-md relative overflow-hidden flex items-end justify-center shrink-0"
                >
                  <div className="w-12 h-6 border-t-2 border-x-2 border-[#111111] rounded-t-full bg-[#EEF2F7]" />
                  <div
                    ref={vuNeedleRef}
                    style={{ transformOrigin: 'bottom center' }}
                    className="absolute bottom-1 w-0.5 h-6 bg-[#FF4D38]"
                  />
                  <span className="absolute top-0.5 right-1 font-pixel text-[7px] font-bold text-[#111111]">
                    VU
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {skills.stack.map((tech) => {
                  const isHighlighted = selectedStackCode === tech.code;
                  return (
                    <button
                      key={tech.name}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeyDown(10);
                        setSelectedStackCode((prev) =>
                          prev === tech.code ? null : tech.code
                        );
                      }}
                      aria-pressed={isHighlighted}
                      className={`w-full text-left border-[2.5px] border-[#111111] rounded-xl p-3 shadow-[4px_4px_0px_#111111] transition-colors ${
                        isHighlighted ? 'bg-[#FFD026]' : 'bg-[#FFFFFF] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: tech.color }}
                          className="w-10 h-10 rounded-lg border-2 border-[#111111] font-pixel text-xs font-bold flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#111111]"
                        >
                          {tech.code}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading text-sm font-extrabold text-[#111111] truncate">
                              {tech.name}
                            </span>
                            <span className="px-2 py-0.5 bg-[#EEF2F7] border border-[#111111] rounded font-mono-code text-[10px] font-bold shrink-0">
                              {tech.level}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-code text-[#111111]/80 mt-0.5 truncate">
                            {tech.category}
                          </div>
                          <div className="mt-2 w-full h-2.5 bg-[#D5DBE6] border border-[#111111] rounded-xs overflow-hidden">
                            <div
                              style={{
                                width: isHighlighted ? '100%' : tech.barWidth,
                                transition: 'width 260ms ease',
                              }}
                              className="h-full bg-[#1FD655] border-r border-[#111111]"
                            />
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </BrutalistCard>

          {/* PANEL CENTER (3 cols): Design & Dev Tools */}
          <BrutalistCard
            bg="bg-[#E2E6EE]"
            className="lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between min-w-0"
          >
            <div>
              <div className="px-4 py-1.5 bg-[#1FD655] border-[2.5px] border-[#111111] rounded-lg shadow-[3px_3px_0px_#111111] inline-block mb-5">
                <h3 className="font-script text-2xl font-bold text-[#111111]">
                  Design &amp; Dev Tools
                </h3>
              </div>

              <div className="bg-[#FFFFFF] border-[2.5px] border-[#111111] rounded-xl divide-y-2 divide-[#111111]/15 overflow-hidden">
                {skills.tools.map((tool) => (
                  <div
                    key={tool.name}
                    className="p-3 flex items-center justify-between gap-2 hover:bg-[#EEF2F7]"
                  >
                    <div className="min-w-0">
                      <div className="font-heading text-xs sm:text-sm font-extrabold text-[#111111]">
                        {tool.name}
                      </div>
                      <div className="font-mono-code text-[11px] text-[#111111]/75">
                        {tool.role}
                      </div>
                    </div>
                    <span
                      style={{ backgroundColor: tool.bg }}
                      className="px-2 py-1 border-2 border-[#111111] rounded-md font-pixel text-[9px] font-bold uppercase shrink-0"
                    >
                      {tool.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </BrutalistCard>

          {/* PANEL RIGHT (4 cols): 2D Physics Draggable & Repulsive Sticker Box */}
          <div className="lg:col-span-4 bg-[#1B2028] border-[3px] border-[#111111] rounded-xl shadow-[5px_5px_0px_#111111] sm:shadow-[6px_6px_0px_#111111] p-5 sm:p-6 flex flex-col justify-between overflow-hidden min-w-0">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="px-3.5 py-1 bg-[#1FD655] border-2 border-[#111111] rounded-lg shadow-[3px_3px_0px_#111111]">
                <h3 className="font-script text-xl font-bold text-[#111111]">
                  Personal &amp; Web Craft
                </h3>
              </div>

              <button
                type="button"
                onClick={handleResetStickers}
                aria-label="Reset draggable skill stickers to default positions"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[40px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded font-pixel text-[10px] font-bold uppercase hover:bg-[#FFFFFF]"
              >
                <IconReboot className="w-3.5 h-3.5" />
                <span>RESET</span>
              </button>
            </div>

            <p className="font-mono-code text-xs text-[#E2E6EE] mb-3">
              <CipherText text="Interactive Sticker Arena: swipe cursor or drag and throw badges inside." />
            </p>

            {/* Bounded Physics Box */}
            <div
              key={resetKey}
              ref={arenaRef}
              className="relative flex-1 min-h-[300px] sm:min-h-[320px] bg-[#1246B5] border-[3px] border-[#111111] rounded-xl p-4 flex flex-wrap content-center justify-center gap-2.5 sm:gap-3 overflow-hidden"
            >
              <div className="crt-scanlines pointer-events-none absolute inset-0" />

              {/* Autonomous Bouncing Hardware Pinball Puck */}
              <button
                ref={puckRef}
                type="button"
                onClick={() => {
                  soundEngine.playKeyDown(18);
                  puckPhysRef.current.vx = -puckPhysRef.current.vx * 1.15;
                  puckPhysRef.current.vy = -puckPhysRef.current.vy * 1.15;
                }}
                aria-label="Reverse autonomous bouncing puck velocity"
                className="absolute top-0 left-0 z-20 w-9 h-9 rounded-full bg-[#FFD026] border-[2.5px] border-[#111111] shadow-[2px_2px_0px_#111111] font-pixel text-[8px] font-bold text-[#111111] flex items-center justify-center"
              >
                ORB
              </button>

              {skills.stickers.map((sticker) => {
                const offset = stickerOffsets[sticker.id] || { x: 0, y: 0 };
                return (
                  <motion.button
                    key={sticker.id}
                    type="button"
                    drag
                    dragConstraints={arenaRef}
                    dragElastic={0.35}
                    dragTransition={{ bounceStiffness: 380, bounceDamping: 18 }}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95, cursor: 'grabbing' }}
                    animate={{
                      x: offset.x,
                      y: offset.y,
                      rotate: sticker.rotate,
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    onMouseEnter={(e) => handleStickerMouseEnter(sticker.id, e)}
                    onClick={() => {
                      soundEngine.playKeyDown(0);
                      setStickerOffsets((prev) => ({
                        ...prev,
                        [sticker.id]: {
                          x: ((prev[sticker.id]?.x || 0) + 22) % 46,
                          y: ((prev[sticker.id]?.y || 0) - 18) % 36,
                        },
                      }));
                    }}
                    style={{ backgroundColor: sticker.bg }}
                    className="relative z-10 px-3.5 py-2 min-h-[44px] border-[2.5px] border-[#111111] rounded-lg shadow-[3px_3px_0px_#111111] font-heading text-xs sm:text-sm font-extrabold text-[#111111] select-none"
                  >
                    {sticker.text}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
