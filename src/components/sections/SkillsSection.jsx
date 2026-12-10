import React, { useEffect, useRef, useState } from 'react';
import BrutalistCard from '../ui/BrutalistCard';
import { IconControlSliders, IconCheck, IconVhsTape } from '../ui/RetroIcons';
import { CipherText } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

export default function SkillsSection({
  capabilities = [],
  skills,
  onInspectProject,
  ambientMotionPaused = false,
}) {
  const sectionRef = useRef(null);
  const vuNeedleRef = useRef(null);
  const isInView = useInViewport(sectionRef, 0.08);
  const [selectedStackCode, setSelectedStackCode] = useState(skills.stack[0]?.code || 'PH');

  // Subtle Analog VU-Meter Needle responding to active engineering domain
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
        const base = selectedStackCode ? 26 : 12;
        const deg = base + Math.sin(t * 3.2) * 14;
        vuNeedleRef.current.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, ambientMotionPaused, selectedStackCode]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative bg-blueprint-grid border-b-[4px] border-[#111111] py-16 sm:py-24 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="inline-flex items-center gap-3 px-4 sm:px-5 py-3 bg-[#FFD026] border-[3px] border-[#111111] rounded-xl shadow-[5px_5px_0px_#111111] self-start">
            <IconControlSliders className="w-5 h-5 shrink-0" />
            <h2
              id="skills-heading"
              className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight"
            >
              Capabilities &amp; Tech Stack
            </h2>
          </div>
          <p className="font-mono-code text-xs font-bold text-[#111111] bg-[#E2E6EE] px-3.5 py-2 rounded-lg border-2 border-[#111111] self-start sm:self-auto">
            SYSTEM_SPECS.CPL // LINKED TO PRODUCTION BUILDS
          </p>
        </div>

        {/* PART A: 4 Core Engineering Focuses (Disciplined OS Windows Linked to Real Projects) */}
        {capabilities.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
            {capabilities.map((cap, index) => {
              const colSpan =
                index === 0 || index === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
              return (
                <BrutalistCard
                  key={cap.id}
                  bg="bg-[#E2E6EE]"
                  className={`${colSpan} overflow-hidden p-0 flex flex-col justify-between min-w-0`}
                >
                  <div className="bg-[#FFFFFF] border-b-[3px] border-[#111111] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3 h-3 rounded-xs bg-[#FFD026] border border-[#111111] inline-block shrink-0" />
                      <CipherText
                        text={cap.id}
                        className="font-mono-code text-xs font-bold text-[#111111] truncate"
                      />
                    </div>
                    <span className="px-2 py-0.5 bg-[#EEF2F7] border border-[#111111] rounded font-mono-code text-[10px] font-bold text-[#1246B5]">
                      {cap.tag}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-heading text-lg sm:text-xl font-extrabold text-[#111111] mb-1.5">
                        {cap.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#111111] leading-relaxed font-medium">
                        {cap.description}
                      </p>
                    </div>

                    <ul className="bg-[#FFFFFF] border-2 border-[#111111] rounded-xl divide-y-2 divide-[#111111]/15">
                      {cap.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 px-3 py-2 font-heading text-xs sm:text-sm font-bold text-[#111111]"
                        >
                          <IconCheck className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {cap.relatedProjectId && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiTick();
                            onInspectProject?.(cap.relatedProjectId);
                          }}
                          className="brutalist-btn inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-xs font-bold uppercase hover:bg-[#1FD655]"
                        >
                          <IconVhsTape className="w-3.5 h-3.5 shrink-0" />
                          <span>{cap.relatedProjectLabel || 'Inspect Related Build'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </BrutalistCard>
              );
            })}
          </div>
        )}

        {/* PART B: Evidence-Backed Tech Stack + Workflow Tools & Soft Skills */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* LEFT (7 cols): Core Stack with Real Project Proof (No arbitrary % bars) */}
          <BrutalistCard
            bg="bg-[#E2E6EE]"
            className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between min-w-0"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="px-4 py-1.5 bg-[#FFD026] border-[2.5px] border-[#111111] rounded-lg shadow-[3px_3px_0px_#111111]">
                  <h3 className="font-heading text-lg sm:text-xl font-extrabold text-[#111111]">
                    Production Tech Stack
                  </h3>
                </div>

                {/* Subtle Analog VU-Meter Gauge */}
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
                  <span className="absolute top-0.5 right-1 font-mono-code text-[8px] font-bold text-[#111111]">
                    VU
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {skills.stack.map((tech) => {
                  const isHighlighted = selectedStackCode === tech.code;
                  return (
                    <div
                      key={tech.name}
                      onClick={() => {
                        soundEngine.playKeyDown(8);
                        setSelectedStackCode((prev) =>
                          prev === tech.code ? null : tech.code
                        );
                      }}
                      className={`w-full text-left border-[2.5px] border-[#111111] rounded-xl p-3.5 shadow-[4px_4px_0px_#111111] transition-colors cursor-pointer ${
                        isHighlighted ? 'bg-[#FFD026]' : 'bg-[#FFFFFF] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          style={{ backgroundColor: tech.color }}
                          className="w-10 h-10 rounded-lg border-2 border-[#111111] font-mono-code text-xs font-bold flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#111111]"
                        >
                          {tech.code}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-heading text-sm sm:text-base font-extrabold text-[#111111]">
                              {tech.name}
                            </span>
                            <span className="px-2 py-0.5 bg-[#EEF2F7] border border-[#111111] rounded font-mono-code text-[10px] font-bold shrink-0">
                              {tech.level}
                            </span>
                          </div>
                          <div className="text-xs font-mono-code text-[#111111]/85 leading-snug break-words">
                            {tech.category}
                          </div>

                          {/* Verified Project Evidence Links */}
                          {tech.projectsUsed && tech.projectsUsed.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              {tech.projectsUsed.map((proj) => (
                                <button
                                  key={proj.label}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    soundEngine.playUiTick();
                                    onInspectProject?.(proj.projectId);
                                  }}
                                  className="px-2 py-0.5 bg-[#EEF2F7] hover:bg-[#1FD655] border border-[#111111] rounded font-mono-code text-[10px] font-bold text-[#111111]"
                                >
                                  {proj.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </BrutalistCard>

          {/* RIGHT (5 cols): Dev Tools + Soft Skills & Certifications */}
          <div className="lg:col-span-5 flex flex-col gap-6 min-w-0">
            <BrutalistCard
              bg="bg-[#E2E6EE]"
              className="p-5 sm:p-6 min-w-0"
            >
              <div className="px-4 py-1.5 bg-[#FFFFFF] border-[2.5px] border-[#111111] rounded-lg shadow-[3px_3px_0px_#111111] inline-block mb-4">
                <h3 className="font-heading text-lg font-extrabold text-[#111111]">
                  Workflow, Analytics &amp; Dev Tools
                </h3>
              </div>

              <div className="bg-[#FFFFFF] border-[2.5px] border-[#111111] rounded-xl divide-y-2 divide-[#111111]/15 overflow-hidden">
                {skills.tools.map((tool) => (
                  <div
                    key={tool.name}
                    className="p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-heading text-xs sm:text-sm font-extrabold text-[#111111]">
                        {tool.name}
                      </div>
                      <div className="font-mono-code text-[11px] text-[#111111]/75 break-words">
                        {tool.role}
                      </div>
                    </div>
                    <span
                      style={{ backgroundColor: tool.bg }}
                      className="px-2 py-1 border-2 border-[#111111] rounded-md font-mono-code text-[10px] font-bold uppercase shrink-0"
                    >
                      {tool.badge}
                    </span>
                  </div>
                ))}
              </div>
            </BrutalistCard>

            <BrutalistCard
              bg="bg-[#FFFFFF]"
              className="p-5 sm:p-6 min-w-0"
            >
              <h3 className="font-heading text-lg font-extrabold text-[#111111] mb-3">
                Strengths, Languages &amp; Credentials
              </h3>
              <div className="flex flex-wrap gap-2">
                {skills.stickers.map((item) => (
                  <span
                    key={item.id}
                    style={{ backgroundColor: item.bg }}
                    className="px-3 py-1.5 border-2 border-[#111111] rounded-lg shadow-[2px_2px_0px_#111111] font-mono-code text-xs font-bold text-[#111111]"
                  >
                    {item.text}
                  </span>
                ))}
              </div>
            </BrutalistCard>
          </div>
        </div>
      </div>
    </section>
  );
}
