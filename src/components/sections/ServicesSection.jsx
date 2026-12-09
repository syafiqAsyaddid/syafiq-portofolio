import React, { useEffect, useRef, useState } from 'react';
import BrutalistCard from '../ui/BrutalistCard';
import { IconModules, IconCheck } from '../ui/RetroIcons';
import { CipherText } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

export default function ServicesSection({
  services,
  onNavigate,
  onUnlockSecret,
  ambientMotionPaused = false,
}) {
  const sectionRef = useRef(null);
  const gearLeftRef = useRef(null);
  const gearRightRef = useRef(null);
  const wavePathRef = useRef(null);
  const isInView = useInViewport(sectionRef, 0.08);
  const [overclocked, setOverclocked] = useState(false);

  const [expandedMap, setExpandedMap] = useState({
    'FullStack_CMS.exe': true,
    'Vision_AI.exe': true,
    'PostGIS_Map.exe': true,
    'SEO_Analytics.exe': true,
  });

  const [demoState, setDemoState] = useState({
    cms: { step: 0, text: 'Click to simulate PHP CMS WebP upload & reorder speed.' },
    vision: { step: 0, text: 'Click to inspect EfficientNet-B0 threshold calibration.' },
    postgis: { step: 0, text: 'Click to run spatial radius query across 40 districts.' },
    analytics: { step: 0, text: 'Click to fire a simulated gtag.js lead conversion.' },
  });

  // Meshing Server Gears + Live Oscilloscope Wave
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || ambientMotionPaused || !isInView) return;

    let rafId;
    let angle = 0;
    let phase = 0;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const mult = overclocked ? 3.2 : 1;
      angle = (angle + 55 * dt * mult) % 360;
      phase = (phase + 4.5 * dt * mult) % (Math.PI * 2);

      if (gearLeftRef.current) {
        gearLeftRef.current.style.transform = `rotate(${angle.toFixed(1)}deg)`;
      }
      if (gearRightRef.current) {
        gearRightRef.current.style.transform = `rotate(${(-angle).toFixed(1)}deg)`;
      }
      if (wavePathRef.current) {
        const amp = overclocked ? 10 : 6.5;
        let d = 'M 0 16';
        for (let x = 0; x <= 96; x += 6) {
          const y = 16 + Math.sin(phase + x * 0.14) * amp;
          d += ` L ${x} ${y.toFixed(1)}`;
        }
        wavePathRef.current.setAttribute('d', d);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, ambientMotionPaused, overclocked]);

  const toggleModule = (id) => {
    soundEngine.playUiTick();
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const runLiveDemo = (demoType) => {
    soundEngine.playChime();
    onUnlockSecret?.('service_demo');
    setOverclocked(true);
    setTimeout(() => setOverclocked(false), 1800);

    setDemoState((prev) => {
      const nextStep = (prev[demoType]?.step || 0) + 1;
      const outputs = {
        cms: [
          'WebP Canvas compression 1440px @ 85% complete in 140ms (vs 18m manual).',
          'CRUD reorder synced to admin/api.php: 85% faster content workflow.',
        ],
        vision: [
          'Scan complete: 99.56% test accuracy, 0.9995 ROC-AUC at threshold 0.12.',
          'Grad-CAM heatmap & EXIF payload extracted in POST /api/v1/scan.',
        ],
        postgis: [
          'ST_DistanceSphere + GIST index matched 40 districts & 99 spots in 12ms.',
          'GeoJSON boundary layer synced with dynamic Emsifa API endpoints.',
        ],
        analytics: [
          'gtag("event", "generate_lead") dispatched: 100/100 SEO & 0.3s LCP.',
          'gclid/UTM parameters persisted across Google Ads, GA4 & Meta Pixel.',
        ],
      };
      const choices = outputs[demoType] || ['Diagnostic pass complete.'];
      return {
        ...prev,
        [demoType]: {
          step: nextStep,
          text: choices[nextStep % choices.length],
        },
      };
    });
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="relative bg-blueprint-grid border-b-[4px] border-[#111111] py-16 sm:py-24 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Rectangular Neo-Brutalist Header + Live Gears & Oscilloscope */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-3 px-4 sm:px-5 py-3 bg-[#1FD655] border-[3px] border-[#111111] rounded-xl shadow-[5px_5px_0px_#111111] self-start">
            <IconModules className="w-5 h-5 shrink-0" />
            <h2
              id="services-heading"
              className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight"
            >
              What I Build (Web Services)
            </h2>
          </div>

          {/* Live Server Gears + Sine-Wave Oscilloscope Module */}
          <div className="flex items-center gap-3 bg-[#14181F] text-[#FFFFFF] px-3.5 py-2 rounded-xl border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] self-start sm:self-auto">
            <div className="flex items-center -space-x-1" aria-hidden="true">
              <svg ref={gearLeftRef} viewBox="0 0 28 28" className="w-6 h-6">
                <circle cx="14" cy="14" r="9" fill="#FFD026" stroke="#111111" strokeWidth="2.5" strokeDasharray="4 2" />
                <circle cx="14" cy="14" r="3.5" fill="#14181F" />
              </svg>
              <svg ref={gearRightRef} viewBox="0 0 28 28" className="w-5 h-5 mt-2">
                <circle cx="14" cy="14" r="9" fill="#19B5FE" stroke="#111111" strokeWidth="2.5" strokeDasharray="4 2" />
                <circle cx="14" cy="14" r="3.5" fill="#14181F" />
              </svg>
            </div>
            <svg viewBox="0 0 96 32" className="w-20 h-7 bg-[#0B3D20] border border-[#1FD655] rounded" aria-hidden="true">
              <path
                ref={wavePathRef}
                d="M 0 16 L 96 16"
                fill="none"
                stroke="#1FD655"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-pixel text-[9px] font-bold text-[#FFD026]">
              {overclocked ? 'OVERCLOCK' : 'SYS ACTIVE'}
            </span>
          </div>
        </div>

        {/* Asymmetric 12-Col Grid (7/5 and 5/7 split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {services.map((service, index) => {
            const colSpan =
              index === 0 || index === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
            const isExpanded = expandedMap[service.id] !== false;
            const currentDemo = demoState[service.demoType];

            return (
              <BrutalistCard
                key={service.id}
                bg=""
                style={{ backgroundColor: service.bg }}
                className={`${colSpan} overflow-hidden p-0 flex flex-col justify-between min-w-0`}
              >
                {/* Classic OS Window Title Bar */}
                <div
                  style={{ backgroundColor: service.headerBg }}
                  className="border-b-[3px] border-[#111111] px-4 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-xs bg-[#111111] inline-block shrink-0" />
                    <CipherText
                      text={service.id}
                      className="font-pixel text-xs font-bold text-[#111111] truncate"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline-block px-2 py-0.5 bg-[#FFFFFF] border border-[#111111] font-mono-code text-[10px] font-bold">
                      {service.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleModule(service.id)}
                      aria-expanded={isExpanded}
                      aria-label={
                        isExpanded
                          ? `Collapse ${service.title} deliverables`
                          : `Expand ${service.title} deliverables`
                      }
                      className="min-w-[44px] min-h-[36px] px-2.5 bg-[#FFFFFF] border-2 border-[#111111] font-mono-code text-xs font-bold hover:bg-[#111111] hover:text-[#FFFFFF]"
                    >
                      {isExpanded ? 'HIDE' : 'SHOW'}
                    </button>
                  </div>
                </div>

                {/* Window Content Body */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#111111] mb-2">
                      {service.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#111111] leading-relaxed font-medium">
                      {service.description}
                    </p>
                  </div>

                  {isExpanded && (
                    <div className="space-y-4 pt-2 border-t-2 border-[#111111]/25">
                      {/* Ruled Specification Checklist (Replaces 3 cards in a row) */}
                      <div>
                        <div className="font-mono-code text-[11px] font-bold uppercase text-[#111111] mb-2">
                          Verified Capabilities:
                        </div>
                        <ul className="bg-[#FFFFFF] border-2 border-[#111111] rounded-xl divide-y-2 divide-[#111111]/15">
                          {service.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 px-3 py-2 font-heading text-xs sm:text-sm font-bold text-[#111111]"
                            >
                              <IconCheck className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Interactive Live Micro-Benchmark Console */}
                      {currentDemo && (
                        <div className="bg-[#14181F] text-[#FFFFFF] border-2 border-[#111111] rounded-xl p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-pixel text-[10px] text-[#1FD655]">
                              CONSOLE_BENCHMARK // PASS #{currentDemo.step}
                            </span>
                            <button
                              type="button"
                              onClick={() => runLiveDemo(service.demoType)}
                              className="px-2.5 py-1 min-h-[36px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded font-pixel text-[9px] font-bold uppercase hover:bg-[#1FD655]"
                            >
                              {service.demoLabel}
                            </button>
                          </div>
                          <p className="font-mono-code text-[11px] text-[#E2E6EE] leading-snug">
                            {currentDemo.text}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </BrutalistCard>
            );
          })}
        </div>

        {/* Bottom Action Prompt */}
        <div className="mt-10 flex justify-end">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              soundEngine.playUiTick();
              onNavigate('contact');
            }}
            className="brutalist-btn inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#FFD026] text-[#111111] border-[3px] border-[#111111] rounded-xl font-pixel text-xs font-bold uppercase"
          >
            <span>Request Custom Web Scope</span>
          </a>
        </div>
      </div>
    </section>
  );
}
