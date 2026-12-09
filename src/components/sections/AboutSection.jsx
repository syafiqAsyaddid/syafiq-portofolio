import React, { useEffect, useRef, useState } from 'react';
import BrutalistCard from '../ui/BrutalistCard';
import MarqueeBanner from '../ui/MarqueeBanner';
import { IconCopy, IconCheck } from '../ui/RetroIcons';
import {
  HandwrittenText,
  HighlightMarker,
  OdometerValue,
  RubberDisplayText,
} from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

const BACKDROP_MODES = ['SUNBURST', 'RADAR', 'HALFTONE'];

export default function AboutSection({
  profile,
  experience,
  education,
  skills,
  scrollVelocityRef,
  onNavigate,
  onUnlockSecret,
  ambientMotionPaused = false,
}) {
  const sectionRef = useRef(null);
  const isInView = useInViewport(sectionRef, 0.06);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactMinimized, setContactMinimized] = useState(false);
  const [backdropMode, setBackdropMode] = useState('SUNBURST');
  const [backdropPaused, setBackdropPaused] = useState(false);
  const [bgParallax, setBgParallax] = useState({ x: 0, y: 0 });
  const [radarAngle, setRadarAngle] = useState(0);
  const [sealBoost, setSealBoost] = useState(0);

  const sunburstGroupRef = useRef(null);
  const halftoneGroupRef = useRef(null);
  const sealRef = useRef(null);
  const angleRef = useRef(0);
  const sealAngleRef = useRef(0);

  // Continuous 60fps animation behind the transparent portrait cutout + Spinning OS Seal
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || ambientMotionPaused || !isInView) return;

    let rafId;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const velocity = scrollVelocityRef?.current ? Math.abs(scrollVelocityRef.current) : 0;
      const speedBoost = 1 + Math.min(3.5, velocity * 0.08);
      sealAngleRef.current = (sealAngleRef.current + (28 + sealBoost * 90) * dt * speedBoost) % 360;

      if (sealRef.current) {
        sealRef.current.style.transform = `rotate(${sealAngleRef.current.toFixed(1)}deg)`;
      }

      if (!backdropPaused) {
        angleRef.current = (angleRef.current + 18 * dt * speedBoost) % 360;

        if (sunburstGroupRef.current && backdropMode === 'SUNBURST') {
          sunburstGroupRef.current.setAttribute(
            'transform',
            `rotate(${angleRef.current.toFixed(2)} 200 220)`
          );
        }

        if (backdropMode === 'RADAR') {
          setRadarAngle(angleRef.current * 2.2);
        }

        if (halftoneGroupRef.current && backdropMode === 'HALFTONE') {
          const offset = Math.sin((angleRef.current * Math.PI) / 180) * 14;
          halftoneGroupRef.current.setAttribute(
            'transform',
            `translate(${offset.toFixed(1)}, ${(-offset * 0.6).toFixed(1)})`
          );
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [backdropMode, backdropPaused, ambientMotionPaused, isInView, scrollVelocityRef, sealBoost]);

  const handlePhotoMouseMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setBgParallax({ x: nx * -14, y: ny * -12 });
  };

  const handleCopyEmail = async () => {
    soundEngine.playChime();
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.contact.email}`;
    }
  };

  const handleSelectBackdrop = (mode) => {
    soundEngine.playUiTick();
    setBackdropMode(mode);
    setBackdropPaused(false);
    onUnlockSecret?.('photo_bg');
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative bg-blueprint-grid border-b-[4px] border-[#111111] pb-16 sm:pb-20 overflow-x-clip"
    >
      {/* Tilted Red Marquee Header */}
      <MarqueeBanner
        items={['ABOUT ME', 'DEVELOPER ID CARD', 'ABOUT ME', 'WEB ENGINEER']}
        bg="bg-[#FF4D38]"
        textColor="text-[#FFFFFF]"
        tilt="sm:-rotate-1"
        scrollVelocityRef={scrollVelocityRef}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-10 sm:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
          {/* LEFT COLUMN (4 cols): Animated Multi-Layer Portrait ID + CONTACT Window */}
          <div className="lg:col-span-4 flex flex-col gap-6 min-w-0">
            <BrutalistCard
              bg="bg-[#E2E6EE]"
              className="overflow-hidden p-0 relative"
              enableTilt={true}
            >
              {/* Multi-Layer Animated Backdrop + Transparent Portrait Cutout */}
              <div
                onMouseMove={handlePhotoMouseMove}
                onMouseLeave={() => setBgParallax({ x: 0, y: 0 })}
                className="relative w-full aspect-[4/4.6] bg-[#1246B5] overflow-hidden border-b-[3px] border-[#111111] flex items-end justify-center"
              >
                {/* Layer 1 & 2: Animated Vector Backdrop Behind Cutout */}
                <div
                  style={{
                    transform: `translate3d(${bgParallax.x}px, ${bgParallax.y}px, 0) scale(1.12)`,
                    transition: 'transform 180ms ease-out',
                  }}
                  className="absolute inset-0 pointer-events-none"
                  aria-hidden="true"
                >
                  {backdropMode === 'SUNBURST' && (
                    <svg viewBox="0 0 400 440" className="w-full h-full">
                      <rect width="400" height="440" fill="#EEF2F7" />
                      <g ref={sunburstGroupRef} fill="#FF85B3" transform="rotate(0 200 220)">
                        <polygon points="200,220 -80,-80 30,-80" />
                        <polygon points="200,220 100,-80 200,-80" />
                        <polygon points="200,220 270,-80 370,-80" />
                        <polygon points="200,220 480,0 480,100" />
                        <polygon points="200,220 480,180 480,280" />
                        <polygon points="200,220 480,360 440,480" />
                        <polygon points="200,220 310,480 200,480" />
                        <polygon points="200,220 110,480 0,480" />
                        <polygon points="200,220 -80,360 -80,240" />
                        <polygon points="200,220 -80,140 -80,30" />
                      </g>
                    </svg>
                  )}

                  {backdropMode === 'RADAR' && (
                    <svg viewBox="0 0 400 440" className="w-full h-full">
                      <rect width="400" height="440" fill="#1246B5" />
                      <g stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.5" fill="none">
                        <path d="M0 80H400M0 160H400M0 240H400M0 320H400M0 400H400" />
                        <path d="M80 0V440M160 0V440M240 0V440M320 0V440" />
                      </g>
                      <circle cx="200" cy="230" r="70" fill="none" stroke="#1FD655" strokeWidth="2.5" />
                      <circle cx="200" cy="230" r="130" fill="none" stroke="#FFD026" strokeWidth="2.5" strokeDasharray="8 6" />
                      <circle cx="200" cy="230" r="185" fill="none" stroke="#FFFFFF" strokeWidth="2" />
                      <g transform={`rotate(${radarAngle.toFixed(1)} 200 230)`}>
                        <path
                          d="M200 230 L200 45 A185 185 0 0 1 335 105 Z"
                          fill="#1FD655"
                          fillOpacity="0.32"
                        />
                        <line x1="200" y1="230" x2="200" y2="45" stroke="#1FD655" strokeWidth="3" />
                      </g>
                    </svg>
                  )}

                  {backdropMode === 'HALFTONE' && (
                    <svg viewBox="0 0 400 440" className="w-full h-full">
                      <rect width="400" height="440" fill="#FFD026" />
                      <g ref={halftoneGroupRef}>
                        <circle cx="65" cy="75" r="34" fill="#19B5FE" stroke="#111111" strokeWidth="3" />
                        <circle cx="335" cy="95" r="44" fill="#FF4D38" stroke="#111111" strokeWidth="3" />
                        <rect x="40" y="250" width="52" height="52" rx="8" fill="#1FD655" stroke="#111111" strokeWidth="3" transform="rotate(-14 66 276)" />
                        <polygon points="335,235 375,305 295,305" fill="#FF85B3" stroke="#111111" strokeWidth="3" />
                        <text x="58" y="165" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="24" fill="#111111">
                          &lt;/&gt;
                        </text>
                        <text x="295" y="185" fontFamily="Silkscreen, monospace" fontWeight="700" fontSize="18" fill="#111111">
                          API
                        </text>
                      </g>
                    </svg>
                  )}
                </div>

                {/* Foreground Cutout Portrait (Moves opposite subtly for 3D depth) */}
                <img
                  src={profile.photo.src}
                  alt={profile.photo.alt}
                  width={profile.photo.width}
                  height={profile.photo.height}
                  fetchPriority="high"
                  style={{
                    transform: `translate3d(${(-bgParallax.x * 0.35).toFixed(1)}px, 0, 0)`,
                    transition: 'transform 180ms ease-out',
                  }}
                  className="relative z-10 w-[86%] h-[92%] object-contain object-bottom drop-shadow-[4px_4px_0px_#111111]"
                />
              </div>

              {/* Interactive Photo Backdrop Controls */}
              <div className="bg-[#D5DBE6] border-b-[3px] border-[#111111] px-2.5 py-2 flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  {BACKDROP_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleSelectBackdrop(mode)}
                      aria-pressed={backdropMode === mode}
                      className={`px-2 py-1 min-h-[34px] border-2 border-[#111111] rounded font-pixel text-[9px] font-bold uppercase ${
                        backdropMode === mode
                          ? 'bg-[#FFD026] text-[#111111]'
                          : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiTick();
                    setBackdropPaused((p) => !p);
                  }}
                  aria-pressed={backdropPaused}
                  className="px-2 py-1 min-h-[34px] border-2 border-[#111111] rounded bg-[#111111] text-[#FFFFFF] font-pixel text-[9px] font-bold uppercase hover:bg-[#FF4D38]"
                >
                  {backdropPaused ? 'PLAY' : 'PAUSE'}
                </button>
              </div>

              {/* Interactive Rubber Name Banner */}
              <div className="bg-[#E2E6EE] px-4 py-3 text-center">
                <div className="inline-block px-3.5 py-1 bg-[#111111] text-[#FFFFFF] font-bungee text-2xl sm:text-3xl tracking-wider uppercase sm:-rotate-1 shadow-[3px_3px_0px_#FF4D38]">
                  <RubberDisplayText text={profile.displayName} accentColor="#FFD026" />
                </div>
                <p className="mt-2 font-mono-code text-[11px] font-bold text-[#111111]">
                  {profile.badgeLabel}
                </p>
              </div>
            </BrutalistCard>

            {/* CONTACT Window Card */}
            <div className="bg-[#D5DBE6] border-[3px] border-[#111111] rounded-xl shadow-[5px_5px_0px_#111111] overflow-hidden">
              <div className="bg-[#FFFFFF] border-b-[3px] border-[#111111] px-3 py-2 flex items-center justify-between">
                <span className="font-mono-code text-xs font-bold px-1.5 py-0.5 border border-[#111111] bg-[#E2E6EE]">
                  ID
                </span>
                <span className="font-bungee text-sm tracking-widest text-[#111111]">
                  CONTACT
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiTick();
                    setContactMinimized((prev) => !prev);
                  }}
                  aria-expanded={!contactMinimized}
                  aria-label={contactMinimized ? 'Expand contact card' : 'Minimize contact card'}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center bg-[#FFD026] border-2 border-[#111111] font-mono-code text-xs font-bold hover:bg-[#FF4D38] hover:text-[#FFFFFF]"
                >
                  {contactMinimized ? '+' : '-'}
                </button>
              </div>

              {!contactMinimized && (
                <div className="p-3.5 space-y-2.5 text-xs font-mono-code">
                  <div className="flex items-center justify-between gap-2 p-2 bg-[#FFFFFF] border-2 border-[#111111] rounded-lg">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 bg-[#FFD026] border border-[#111111] font-bold shrink-0">
                        @
                      </span>
                      <span className="truncate font-bold text-[#111111]">
                        {profile.contact.email}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address to clipboard"
                      className="px-2.5 py-1.5 min-h-[36px] bg-[#FFD026] border-2 border-[#111111] rounded font-bold text-[11px] flex items-center gap-1 shrink-0 hover:bg-[#1FD655]"
                    >
                      {copiedEmail ? (
                        <>
                          <IconCheck className="w-3.5 h-3.5" />
                          <span>COPIED</span>
                        </>
                      ) : (
                        <>
                          <IconCopy className="w-3.5 h-3.5" />
                          <span>COPY</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <a
                      href={profile.contact.whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playUiTick()}
                      className="flex items-center justify-between p-2 min-h-[44px] bg-[#FFFFFF] border-2 border-[#111111] rounded-lg font-bold text-[#111111] hover:bg-[#FFD026]"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 bg-[#FF85B3] border border-[#111111] shrink-0">
                          WA
                        </span>
                        <span className="truncate">
                          WhatsApp ({profile.contact.phoneDisplay})
                        </span>
                      </span>
                      <span className="font-pixel text-[9px] text-[#1246B5] shrink-0">OPEN</span>
                    </a>

                    <a
                      href={profile.contact.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playUiTick()}
                      className="flex items-center justify-between p-2 min-h-[44px] bg-[#FFFFFF] border-2 border-[#111111] rounded-lg font-bold text-[#111111] hover:bg-[#FFD026]"
                    >
                      <span className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-[#19B5FE] border border-[#111111]">
                          IN
                        </span>
                        <span>LinkedIn Network</span>
                      </span>
                      <span className="font-pixel text-[9px] text-[#1246B5] shrink-0">OPEN</span>
                    </a>

                    <a
                      href={profile.contact.github}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playUiTick()}
                      className="flex items-center justify-between p-2 min-h-[44px] bg-[#FFFFFF] border-2 border-[#111111] rounded-lg font-bold text-[#111111] hover:bg-[#FFD026]"
                    >
                      <span className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-[#1FD655] border border-[#111111]">
                          GH
                        </span>
                        <span>GitHub Repositories</span>
                      </span>
                      <span className="font-pixel text-[9px] text-[#1246B5] shrink-0">OPEN</span>
                    </a>

                    {profile.cvUrl && (
                      <a
                        href={profile.cvUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => soundEngine.playUiTick()}
                        className="flex items-center justify-between p-2 min-h-[44px] bg-[#FFFFFF] border-2 border-[#111111] rounded-lg font-bold text-[#111111] hover:bg-[#FFD026]"
                      >
                        <span className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 bg-[#FFD026] border border-[#111111]">
                            CV
                          </span>
                          <span>Latest CV (Google Docs)</span>
                        </span>
                        <span className="font-pixel text-[9px] text-[#1246B5] shrink-0">DOCS</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN (8 cols): Handwritten Greeting + Unified Architectural OS Dossier Sheet */}
          <div className="lg:col-span-8 space-y-6 min-w-0">
            <div>
              <h2
                id="about-heading"
                className="font-script text-6xl sm:text-7xl font-bold text-[#FFD026] drop-shadow-[4px_4px_0px_#111111] leading-none inline-block sm:-rotate-2"
              >
                <HandwrittenText text={profile.greeting} />
              </h2>
            </div>

            {/* Unified Architectural OS Dossier Sheet (Replaces nested cards-in-cards & 3-card rows) */}
            <div className="bg-[#FFFFFF] border-[3px] border-[#111111] rounded-2xl shadow-[5px_5px_0px_#111111] sm:shadow-[8px_8px_0px_#111111] overflow-hidden">
              {/* Top Dossier Header Bar with Spinning Engineer Seal */}
              <div className="bg-[#E2E6EE] border-b-[3px] border-[#111111] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono-code text-xs font-bold">
                <span>SYAFIQ_DOSSIER.SYS // {profile.location}</span>
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 bg-[#FFD026] border border-[#111111] rounded-xs">
                    {profile.certificationBadge}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiTick();
                      setSealBoost(4);
                      setTimeout(() => setSealBoost(0), 900);
                    }}
                    aria-label="Spin verified engineer CD seal"
                    title="Spin OS Seal"
                    className="w-9 h-9 rounded-full bg-[#FFFFFF] border-2 border-[#111111] flex items-center justify-center shrink-0 hover:bg-[#FFD026]"
                  >
                    <svg ref={sealRef} viewBox="0 0 32 32" className="w-7 h-7">
                      <circle cx="16" cy="16" r="13" fill="#19B5FE" stroke="#111111" strokeWidth="2" />
                      <path d="M16 3V29M3 16H29M6.8 6.8L25.2 25.2M25.2 6.8L6.8 25.2" stroke="#111111" strokeWidth="1.5" />
                      <circle cx="16" cy="16" r="4.5" fill="#FFD026" stroke="#111111" strokeWidth="2" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Bio Prose with Marker Highlights */}
              <div className="p-5 sm:p-7 space-y-4">
                <p className="text-sm sm:text-base leading-relaxed text-[#111111] font-medium">
                  Applied Bachelor (D4) Software Engineering Technology student at{' '}
                  <HighlightMarker color="#FFD026">IPB University</HighlightMarker> (GPA 3.16/4.00,
                  BSI Scholarship Inspirasi Awardee) and BNSP-certified Junior Web Programmer based
                  in Bogor, West Java, Indonesia.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#111111] font-medium">
                  Delivered 6 web platforms across commercial, institutional, and academic
                  deployments, achieving up to{' '}
                  <HighlightMarker color="#1FD655">100/100 PageSpeed Performance and SEO</HighlightMarker>{' '}
                  scores on live sites, accelerating CMS and PDF reporting workflows by{' '}
                  <HighlightMarker color="#19B5FE">85-99%</HighlightMarker>, and reaching{' '}
                  <HighlightMarker color="#FF85B3">99.56% test accuracy</HighlightMarker> on an
                  AI-integrated web detector. Skilled in Laravel, React, Next.js, Node.js (Express),
                  FastAPI, PostgreSQL/PostGIS, and web analytics.
                </p>
              </div>

              {/* 4-Cell Architectural Telemetry Strip (Not separate floating cards!) */}
              <div className="border-y-[3px] border-[#111111] bg-[#EEF2F7] grid grid-cols-2 sm:grid-cols-4 divide-x-2 divide-y-2 sm:divide-y-0 divide-[#111111]">
                <div className="p-4">
                  <div className="font-pixel text-[10px] font-bold text-[#1246B5]">
                    SHIPPED WORK
                  </div>
                  <div className="mt-1 font-heading text-xl sm:text-2xl font-extrabold text-[#111111]">
                    <OdometerValue value="6 Platforms" />
                  </div>
                  <div className="font-mono-code text-[11px] text-[#111111]/80">
                    Commercial &amp; Campus
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-pixel text-[10px] font-bold text-[#1246B5]">
                    LIGHTHOUSE SEO
                  </div>
                  <div className="mt-1 font-heading text-xl sm:text-2xl font-extrabold text-[#111111]">
                    <OdometerValue value="100 / 100" />
                  </div>
                  <div className="font-mono-code text-[11px] text-[#111111]/80">
                    Verified Live Sites
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-pixel text-[10px] font-bold text-[#1246B5]">
                    IPB D4 GPA
                  </div>
                  <div className="mt-1 font-heading text-xl sm:text-2xl font-extrabold text-[#111111]">
                    <OdometerValue value="3.16 / 4.00" />
                  </div>
                  <div className="font-mono-code text-[11px] text-[#111111]/80">
                    BSI Inspirasi Awardee
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-pixel text-[10px] font-bold text-[#1246B5]">
                    CREDENTIALS
                  </div>
                  <div className="mt-1 font-heading text-xl sm:text-2xl font-extrabold text-[#111111]">
                    <OdometerValue value="BNSP & 570" />
                  </div>
                  <div className="font-mono-code text-[11px] text-[#111111]/80">
                    Web Cert &amp; TOEIC
                  </div>
                </div>
              </div>

              {/* 2-Column Open Directory Ledger: Experience & Academic Track | Core Stack */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y-[3px] md:divide-y-0 md:divide-x-[3px] divide-[#111111]">
                {/* Left Directory Column */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
                    <h3 className="font-script text-3xl font-bold text-[#111111] leading-none">
                      Recent Roles &amp; Track
                    </h3>
                    <span className="font-pixel text-[9px] px-2 py-0.5 bg-[#1FD655] border border-[#111111]">
                      CV LOG
                    </span>
                  </div>

                  <ul className="divide-y-2 divide-[#111111]/15">
                    {experience.slice(0, 3).map((item) => (
                      <li key={item.id} className="py-2.5 first:pt-0">
                        <div className="flex items-center justify-between gap-2 font-mono-code text-[11px] font-bold text-[#1246B5]">
                          <span>{item.period}</span>
                          <span>{item.location}</span>
                        </div>
                        <div className="font-heading text-sm font-extrabold text-[#111111]">
                          {item.role}
                        </div>
                        <div className="font-mono-code text-xs text-[#111111]/80">
                          {item.organization}
                        </div>
                      </li>
                    ))}
                    {education.slice(0, 1).map((edu) => (
                      <li key={edu.id} className="py-2.5">
                        <div className="font-mono-code text-[11px] font-bold text-[#FF4D38]">
                          {edu.period}
                        </div>
                        <div className="font-heading text-sm font-extrabold text-[#111111]">
                          {edu.degree}
                        </div>
                        <div className="font-mono-code text-xs text-[#111111]/80">
                          {edu.institution}
                        </div>
                      </li>
                    ))}
                  </ul>

                  <a
                    href="#experience"
                    onClick={(e) => {
                      e.preventDefault();
                      soundEngine.playUiTick();
                      onNavigate('experience');
                    }}
                    className="brutalist-btn inline-flex items-center justify-center w-full min-h-[44px] px-4 py-2 bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded-lg font-pixel text-[10px] font-bold uppercase"
                  >
                    OPEN DETECTIVE TIMELINE BOARD
                  </a>
                </div>

                {/* Right Directory Column */}
                <div className="p-5 sm:p-6 space-y-4 bg-[#EEF2F7]">
                  <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
                    <h3 className="font-script text-3xl font-bold text-[#111111] leading-none">
                      Engineering Stack
                    </h3>
                    <span className="font-pixel text-[9px] px-2 py-0.5 bg-[#19B5FE] border border-[#111111]">
                      CORE
                    </span>
                  </div>

                  <div className="space-y-3">
                    {skills.stack.slice(0, 4).map((item) => (
                      <div key={item.name} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-heading font-extrabold text-[#111111] truncate">
                            {item.name}
                          </span>
                          <span className="font-mono-code text-[10px] font-bold px-1.5 py-0.5 bg-[#FFFFFF] border border-[#111111] shrink-0">
                            {item.code}
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-xs overflow-hidden">
                          <div
                            style={{ width: item.barWidth, backgroundColor: item.color }}
                            className="h-full border-r-2 border-[#111111]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {skills.stickers.slice(0, 4).map((st) => (
                      <span
                        key={st.id}
                        className="px-2.5 py-1 bg-[#FFFFFF] border-2 border-[#111111] rounded-md font-mono-code text-[10px] font-bold"
                      >
                        {st.text}
                      </span>
                    ))}
                  </div>

                  <a
                    href="#skills"
                    onClick={(e) => {
                      e.preventDefault();
                      soundEngine.playUiTick();
                      onNavigate('skills');
                    }}
                    className="brutalist-btn inline-flex items-center justify-center w-full min-h-[44px] px-4 py-2 bg-[#19B5FE] text-[#111111] border-2 border-[#111111] rounded-lg font-pixel text-[10px] font-bold uppercase"
                  >
                    OPEN SKILLS CONTROL PANEL
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
