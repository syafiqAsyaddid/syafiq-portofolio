import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MedalHanger from '../MedalHanger';
import LanyardIPB from '../LanyardIPB';
import {
  IconVhsTape,
  IconDocument,
  IconWindowFlag,
  IconMonitor,
  IconSpeakerOn,
  IconSpeakerMute,
} from '../ui/RetroIcons';
import { CipherText } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

gsap.registerPlugin(ScrollTrigger);

const PHOSPHOR_THEMES = [
  { id: 'COBALT', label: 'COBALT OS', bg: '#1246B5', accent: '#FFD026', text: '#FFFFFF' },
  { id: 'MATRIX', label: 'PHOSPHOR GREEN', bg: '#0B3D20', accent: '#1FD655', text: '#E2FCEB' },
  { id: 'AMBER', label: 'AMBER CRT', bg: '#4A2508', accent: '#FFD026', text: '#FFE8C2' },
];

const SCANLINE_MODES = ['CRT 85HZ', 'HEAVY', 'CRISP'];

const CALENDAR_MILESTONES = [
  { year: '2026', month: 'DEC', title: 'TRACEAI 99.56%' },
  { year: '2026', month: 'NOV', title: "D'COOL 100 SEO" },
  { year: '2026', month: 'JUL', title: 'EKASARI CMS' },
];

export default function HeroDeskSection({
  profile,
  isBooted,
  sfxEnabled = true,
  onBootComplete,
  onNavigate,
  projects = [],
  ambientMotionPaused = false,
}) {
  const sectionRef = useRef(null);
  const isInView = useInViewport(sectionRef, 0.08);
  const rigRef = useRef(null);
  const crtScreenRef = useRef(null);
  const crtHomeUiRef = useRef(null);
  const portalTunnelRef = useRef(null);
  const portalRing1Ref = useRef(null);
  const portalRing2Ref = useRef(null);
  const portalReflectionRef = useRef(null);
  const vignetteRef = useRef(null);

  const layer1Ref = useRef(null);
  const layer2Ref = useRef(null);
  const layer3Ref = useRef(null);
  const leftDeskPropRef = useRef(null);
  const rightDeskPropRef = useRef(null);
  const keychainRef = useRef(null);
  const leftEyeRef = useRef(null);
  const rightEyeRef = useRef(null);
  const focusMetricsRef = useRef({ scale: 2.35, x: 0, y: 0 });
  const portalSoundFiredRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [stickyActive, setStickyActive] = useState(false);
  const [pupilAngles, setPupilAngles] = useState({ leftX: 0, leftY: 0, rightX: 0, rightY: 0 });
  const [cvNotice, setCvNotice] = useState(false);

  // Odama Tactile Hardware States
  const [cartridgeInserted, setCartridgeInserted] = useState(true);
  const [activeChannel, setActiveChannel] = useState(0); // 0: OS_HOME, 1: FEATURED_BUILDS, 2: SYS_BENCHMARK
  const [channelFlash, setChannelFlash] = useState(false);
  const [phosphorIdx, setPhosphorIdx] = useState(0);
  const [degaussActive, setDegaussActive] = useState(false);
  const [scanModeIdx, setScanModeIdx] = useState(0);
  const [knobAngle, setKnobAngle] = useState(0);
  const [pressedKey, setPressedKey] = useState(null);
  const [speakerPulse, setSpeakerPulse] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundEngine.isMuted());

  // Interactive Desk Prop States
  const [calendarIdx, setCalendarIdx] = useState(0);
  const [plantRustle, setPlantRustle] = useState(0);
  const [fanSpeed, setFanSpeed] = useState(1);

  const phosphor = PHOSPHOR_THEMES[phosphorIdx];
  const scanMode = SCANLINE_MODES[scanModeIdx];
  const currentMilestone = CALENDAR_MILESTONES[calendarIdx];

  useEffect(() => {
    return soundEngine.subscribeSoundState((muted) => setIsMuted(muted));
  }, []);

  const pulseSpeaker = () => {
    setSpeakerPulse(true);
    setTimeout(() => setSpeakerPulse(false), 260);
  };

  // Measure CRT Glass Screen center for boot zoom-out & scroll portal breach
  const computeCrtFocus = () => {
    const rigEl = rigRef.current;
    const screenEl = crtScreenRef.current;
    if (!rigEl || !screenEl) return { scale: 2.35, x: 0, y: 0 };

    gsap.set(rigEl, { scale: 1, x: 0, y: 0 });
    const rigRect = rigEl.getBoundingClientRect();
    const screenRect = screenEl.getBoundingClientRect();

    const screenCenterX = screenRect.left - rigRect.left + screenRect.width / 2;
    const screenCenterY = screenRect.top - rigRect.top + screenRect.height / 2;
    const viewCenterX = rigRect.width / 2;
    const viewCenterY = rigRect.height / 2;

    const scaleX = (rigRect.width * 0.88) / Math.max(1, screenRect.width);
    const scaleY = (rigRect.height * 0.82) / Math.max(1, screenRect.height);
    const targetScale = Math.max(1.75, Math.min(2.75, Math.min(scaleX, scaleY)));

    const focusX = viewCenterX - screenCenterX;
    const focusY = viewCenterY - screenCenterY;

    rigEl.style.transformOrigin = `${screenCenterX}px ${screenCenterY}px`;
    const metrics = { scale: targetScale, x: focusX, y: focusY };
    focusMetricsRef.current = metrics;
    return metrics;
  };

  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const metrics = computeCrtFocus();
    if (!isBooted && rigRef.current) {
      gsap.set(rigRef.current, {
        scale: metrics.scale,
        x: metrics.x,
        y: metrics.y,
      });
    }
  }, []);

  // Fast Preloader (~350ms) + crisp Zoom-Out (~650ms) so total first load is ~1s
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(100);
      onBootComplete?.();
      return;
    }

    let current = 0;
    const interval = setInterval(() => {
      current += 20;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setProgress(100);
      } else {
        setProgress(current);
      }
    }, 70);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rigRef.current) {
      onBootComplete?.();
      return;
    }

    gsap.to(rigRef.current, {
      scale: 1,
      x: 0,
      y: 0,
      duration: 0.65,
      ease: 'expo.out',
      onComplete: () => {
        onBootComplete?.();
      },
    });
  }, [progress]);

  const handleSkipBoot = () => {
    soundEngine.playUiTick();
    setProgress(100);
    if (rigRef.current) {
      gsap.killTweensOf(rigRef.current);
      gsap.set(rigRef.current, { scale: 1, x: 0, y: 0 });
    }
    onBootComplete?.();
  };

  // Multi-Stage 3D CRT Portal Breach Timeline + 2.5D Mouse Parallax + Eye-Tracking
  useEffect(() => {
    if (!isBooted) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const metrics = computeCrtFocus();
    const isMobile = window.innerWidth < 640;
    const portalEndScale = isMobile ? 4.35 : 5.45;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=105%',
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (self.progress > 0.42 && self.direction > 0 && !portalSoundFiredRef.current) {
              portalSoundFiredRef.current = true;
              soundEngine.playPortalDive();
            } else if (self.progress < 0.22) {
              portalSoundFiredRef.current = false;
            }
          },
        },
      });

      // Stage 1: Approach CRT & part desk props subtly
      tl.to(
        rigRef.current,
        {
          scale: metrics.scale * 0.88,
          x: metrics.x * 0.72,
          y: metrics.y * 0.72,
          ease: 'power2.inOut',
          duration: 0.35,
        },
        0
      );

      if (leftDeskPropRef.current) {
        tl.to(
          leftDeskPropRef.current,
          { x: -160, y: 30, autoAlpha: 0, duration: 0.32, ease: 'power2.in' },
          0
        );
      }

      if (rightDeskPropRef.current) {
        tl.to(
          rightDeskPropRef.current,
          { x: 160, y: 30, autoAlpha: 0, duration: 0.32, ease: 'power2.in' },
          0
        );
      }

      if (vignetteRef.current) {
        tl.to(vignetteRef.current, { opacity: 0.84, duration: 0.35 }, 0);
      }

      // Stage 2: CRT warp portal rings inside monitor glass
      if (crtHomeUiRef.current) {
        tl.to(
          crtHomeUiRef.current,
          { scale: 1.28, autoAlpha: 0, duration: 0.28, ease: 'power2.in' },
          0.32
        );
      }

      if (portalTunnelRef.current) {
        tl.fromTo(
          portalTunnelRef.current,
          { autoAlpha: 0, scale: 0.75 },
          { autoAlpha: 1, scale: 1, duration: 0.26, ease: 'power2.out' },
          0.36
        );
      }

      if (portalRing1Ref.current) {
        tl.fromTo(
          portalRing1Ref.current,
          { scale: 0.35, opacity: 0.9 },
          { scale: 2.3, opacity: 0, duration: 0.42, ease: 'power1.in' },
          0.38
        );
      }

      if (portalRing2Ref.current) {
        tl.fromTo(
          portalRing2Ref.current,
          { scale: 0.2, opacity: 0.95 },
          { scale: 1.9, opacity: 0.15, duration: 0.42, ease: 'power1.in' },
          0.44
        );
      }

      if (portalReflectionRef.current) {
        tl.fromTo(
          portalReflectionRef.current,
          { xPercent: -120, opacity: 0 },
          { xPercent: 140, opacity: 0.75, duration: 0.38, ease: 'power1.inOut' },
          0.38
        );
      }

      // Stage 3: Enter OS screen
      tl.to(
        rigRef.current,
        {
          scale: portalEndScale,
          x: metrics.x * 1.12,
          y: metrics.y * 1.08,
          ease: 'power2.in',
          duration: 0.65,
        },
        0.35
      );
    }, sectionRef);

    // Subtle 2.5D Mouse Parallax on background walls & center monitor (wall physics props stay sharp & stable)
    const l1X = gsap.quickTo(layer1Ref.current, 'x', { duration: 0.45, ease: 'power3.out' });
    const l1Y = gsap.quickTo(layer1Ref.current, 'y', { duration: 0.45, ease: 'power3.out' });
    const l3X = gsap.quickTo(layer3Ref.current, 'x', { duration: 0.35, ease: 'power3.out' });
    const l3Y = gsap.quickTo(layer3Ref.current, 'y', { duration: 0.35, ease: 'power3.out' });
    const l3RotY = gsap.quickTo(layer3Ref.current, 'rotationY', { duration: 0.4, ease: 'power3.out' });
    const l3RotX = gsap.quickTo(layer3Ref.current, 'rotationX', { duration: 0.4, ease: 'power3.out' });
    const chainRot = keychainRef.current
      ? gsap.quickTo(keychainRef.current, 'rotation', { duration: 0.55, ease: 'elastic.out(1, 0.45)' })
      : null;

    const onMouseMove = (e) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      l1X(nx * -6);
      l1Y(ny * -6);
      l3X(nx * -12);
      l3Y(ny * -8);
      l3RotY(nx * 2.8);
      l3RotX(ny * -2.8);
      if (chainRot) chainRot(nx * -12);

      if (leftEyeRef.current && rightEyeRef.current) {
        const rectL = leftEyeRef.current.getBoundingClientRect();
        const rectR = rightEyeRef.current.getBoundingClientRect();
        const angleL = Math.atan2(
          e.clientY - (rectL.top + rectL.height / 2),
          e.clientX - (rectL.left + rectL.width / 2)
        );
        const angleR = Math.atan2(
          e.clientY - (rectR.top + rectR.height / 2),
          e.clientX - (rectR.left + rectR.width / 2)
        );
        setPupilAngles({
          leftX: Math.cos(angleL) * 3.2,
          leftY: Math.sin(angleL) * 3.2,
          rightX: Math.cos(angleR) * 3.2,
          rightY: Math.sin(angleR) * 3.2,
        });
      }
    };

    const onResize = () => {
      computeCrtFocus();
      ScrollTrigger.refresh();
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [isBooted]);

  // Tactile Hardware Handlers
  const triggerKeycapAnimation = (keyId, pitchOffset = 0) => {
    setPressedKey(keyId);
    soundEngine.playKeyDown(pitchOffset);
    pulseSpeaker();
    if (keychainRef.current) {
      gsap.fromTo(
        keychainRef.current,
        { rotation: keyId === 'ch' ? -14 : 14 },
        { rotation: 0, duration: 0.85, ease: 'elastic.out(1.2, 0.35)' }
      );
    }
    setTimeout(() => {
      setPressedKey((curr) => (curr === keyId ? null : curr));
      soundEngine.playKeyUp();
    }, 150);
  };

  const handleChannelKey = () => {
    triggerKeycapAnimation('ch', -18);
    if (!cartridgeInserted) {
      setCartridgeInserted(true);
      soundEngine.playCartridge(true);
    }
    setChannelFlash(true);
    setActiveChannel((prev) => (prev + 1) % 3);
    setTimeout(() => setChannelFlash(false), 180);
  };

  const handleEnterPortalKey = () => {
    triggerKeycapAnimation('enter', 10);
    soundEngine.playPortalDive();
    if (!cartridgeInserted) {
      setCartridgeInserted(true);
    }
    onNavigate('about');
  };

  const handleCrtFxKey = () => {
    triggerKeycapAnimation('fx', 24);
    soundEngine.playDegauss();
    setDegaussActive(true);
    setPhosphorIdx((prev) => (prev + 1) % PHOSPHOR_THEMES.length);
    setTimeout(() => setDegaussActive(false), 400);
  };

  const handleCartridgeToggle = () => {
    const next = !cartridgeInserted;
    setCartridgeInserted(next);
    soundEngine.playCartridge(next);
    pulseSpeaker();
  };

  const handleKnobTurn = () => {
    soundEngine.playUiTick();
    pulseSpeaker();
    setKnobAngle((prev) => prev + 90);
    setScanModeIdx((prev) => (prev + 1) % SCANLINE_MODES.length);
  };

  const handleHardwareAudioToggle = () => {
    soundEngine.toggleMute();
    pulseSpeaker();
  };

  const handleCalendarFlip = () => {
    soundEngine.playPaperFlip();
    pulseSpeaker();
    setCalendarIdx((prev) => (prev + 1) % CALENDAR_MILESTONES.length);
  };

  const handlePlantRustle = () => {
    soundEngine.playPaperFlip();
    setPlantRustle((prev) => (prev === 0 ? 7 : -prev));
    setTimeout(() => setPlantRustle(0), 500);
  };

  const handleFanToggle = () => {
    const nextSpeed = (fanSpeed + 1) % 3;
    setFanSpeed(nextSpeed);
    soundEngine.playFanToggle(nextSpeed);
    pulseSpeaker();
  };

  const totalBlocks = 10;
  const filledBlocks = Math.round((progress / 100) * totalBlocks);

  return (
    <section
      id="desk"
      ref={sectionRef}
      aria-label="Creator Studio Desk and Tactile Hardware Monitor"
      className="relative min-h-screen w-full overflow-hidden bg-[#EEF2F7] flex flex-col justify-between select-none"
    >
      {/* Skip Boot button during fast Preloader */}
      {!isBooted && (
        <div className="fixed top-4 right-4 z-[60]">
          <button
            type="button"
            onClick={handleSkipBoot}
            className="brutalist-btn px-4 py-2 min-h-[44px] bg-[#FFD026] text-[#111111] border-[3px] border-[#111111] rounded-lg font-mono-code text-xs font-bold uppercase"
          >
            [ SKIP BOOT ]
          </button>
        </div>
      )}

      {/* 2.5D Studio Room Camera Stage */}
      <div
        ref={rigRef}
        className="relative w-full min-h-screen flex items-center justify-center overflow-hidden will-change-transform pt-8 pb-20 sm:py-10"
      >
        {/* Portal Ambient Vignette Overlay */}
        <div
          ref={vignetteRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] bg-[#0B1E3D] opacity-0"
        />

        {/* LAYER 1: Studio Room Left/Right Light Walls + Framed Center Sky Window */}
        <div
          ref={layer1Ref}
          className="absolute inset-0 pointer-events-none z-0"
          aria-hidden="true"
        >
          {/* Left Studio Wall (#EEF2F7) */}
          <div className="hidden lg:block absolute inset-y-0 left-0 w-[26%] bg-[#EEF2F7] border-r-[4px] border-[#111111]" />
          <div className="hidden lg:block absolute inset-y-0 left-[25.3%] w-3 bg-[#FF7A1A] border-x-[2px] border-[#111111]" />

          {/* Center Window Sky & Minimal Horizon Behind Monitor */}
          <div className="absolute inset-y-0 left-0 right-0 lg:left-[26%] lg:right-[24%] bg-[#2074D4] overflow-hidden">
            <svg
              viewBox="0 0 600 360"
              className="w-full h-full object-cover"
              preserveAspectRatio="xMidYMid slice"
            >
              <g
                className={
                  isInView && !ambientMotionPaused
                    ? 'animate-cloud-drift'
                    : 'animate-cloud-drift motion-paused'
                }
              >
                <path
                  d="M70 80 C90 42, 160 42, 185 75 C220 65, 250 95, 235 120 L55 120 C35 105, 45 80, 70 80 Z"
                  fill="#FFFFFF"
                  stroke="#111111"
                  strokeWidth="3"
                />
                <path
                  d="M360 125 C380 95, 440 95, 460 122 C490 115, 515 140, 500 160 L345 160 C330 145, 340 125, 360 125 Z"
                  fill="#E2E6EE"
                  stroke="#111111"
                  strokeWidth="3"
                />
              </g>
              <g transform="translate(260, 215)">
                <rect x="0" y="35" width="65" height="120" fill="#B8E1FF" stroke="#111111" strokeWidth="3" />
                <rect x="55" y="10" width="85" height="145" fill="#DDF2FF" stroke="#111111" strokeWidth="3" />
                <rect x="130" y="25" width="75" height="130" fill="#A6D8FF" stroke="#111111" strokeWidth="3" />
                <rect x="195" y="0" width="90" height="155" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
              </g>
            </svg>
          </div>

          {/* Right Studio Wall (#EEF2F7) */}
          <div className="hidden lg:block absolute inset-y-0 right-0 w-[24%] bg-[#EEF2F7] border-l-[4px] border-[#111111]" />
          <div className="hidden lg:block absolute inset-y-0 right-[23.3%] w-3 bg-[#FF7A1A] border-x-[2px] border-[#111111]" />
        </div>

        {/* Bottom Creator Studio Desk Surface */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[23%] bg-[#FFC700] border-t-[4px] border-[#111111] z-0"
          aria-hidden="true"
        >
          <div className="w-full h-full flex justify-around">
            <div className="w-[3px] h-full bg-[#111111]/20 -skew-x-12" />
            <div className="w-[3px] h-full bg-[#111111]/20 -skew-x-6" />
            <div className="w-[3px] h-full bg-[#111111]/20 skew-x-6" />
            <div className="w-[3px] h-full bg-[#111111]/20 skew-x-12" />
          </div>
        </div>

        {/* LAYER 2: Interactive Studio Walls & Desk Props (Desktop lg+ so walls stay uncluttered) */}
        <div
          ref={layer2Ref}
          className="pointer-events-none absolute inset-0 mx-auto w-full max-w-[1440px] z-20 hidden lg:block"
        >
          {/* LEFT WALL TOP: Interactive Physics Medal Hanger (100% Original PNG Asset) */}
          <div className="pointer-events-auto absolute left-[1.2%] xl:left-[1.8%] top-[4%]">
            <MedalHanger
              sfxEnabled={sfxEnabled}
              className="w-[215px] xl:w-[270px]"
            />
          </div>

          {/* LEFT WALL LOWER: Interactive Milestone Calendar */}
          <button
            type="button"
            onClick={handleCalendarFlip}
            aria-label={`Flip wall calendar milestone: currently showing ${currentMilestone.title}`}
            className="pointer-events-auto absolute left-[2%] xl:left-[2.8%] top-[36%] xl:top-[39%] w-40 xl:w-44 bg-[#FFFFFF] border-[3px] border-[#111111] rounded-lg shadow-[5px_5px_0px_#111111] p-2.5 text-left transition-transform hover:-translate-y-1 active:translate-y-0.5"
          >
            <div className="flex justify-between px-1 -mt-4 mb-1.5" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-2 h-4 rounded-full bg-[#D5DBE6] border-2 border-[#111111]"
                />
              ))}
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono-code font-bold text-[#1246B5] mb-0.5">
              <span>{currentMilestone.year}</span>
              <span>FLIP</span>
            </div>
            <div className="font-bungee text-2xl text-[#FF4D38] leading-none tracking-tight mb-1">
              {currentMilestone.month}
            </div>
            <div className="px-2 py-1 bg-[#FFD026] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold text-[#111111]">
              {currentMilestone.title}
            </div>
          </button>

          {/* LEFT DESK SURFACE: Complete Potted Plant sitting on desk */}
          <button
            type="button"
            ref={leftDeskPropRef}
            onClick={handlePlantRustle}
            aria-label="Rustle potted desk plant"
            className="pointer-events-auto absolute left-[3%] xl:left-[4%] bottom-[20%] w-24 xl:w-28 group"
          >
            <div
              style={{ transform: `rotate(${plantRustle}deg)`, transformOrigin: 'bottom center' }}
              className="transition-transform duration-300 ease-out"
            >
              <svg viewBox="0 0 130 155" className="w-full h-auto drop-shadow-[4px_4px_0px_#111111]">
                {/* Leaves */}
                <path
                  d="M65 82 C30 55, 22 25, 50 18 C64 38, 65 62, 65 82 Z"
                  fill="#1FD655"
                  stroke="#111111"
                  strokeWidth="3"
                />
                <path
                  d="M66 82 C70 46, 98 22, 114 38 C102 64, 82 76, 66 82 Z"
                  fill="#1FD655"
                  stroke="#111111"
                  strokeWidth="3"
                />
                <path
                  d="M62 84 C40 68, 12 68, 18 92 C38 96, 52 90, 62 84 Z"
                  fill="#1FD655"
                  stroke="#111111"
                  strokeWidth="3"
                />
                {/* Center Stems */}
                <line x1="65" y1="95" x2="65" y2="62" stroke="#111111" strokeWidth="3" />
                {/* Terracotta Pot Rim & Body sitting cleanly on Desk */}
                <rect x="30" y="92" width="70" height="14" rx="3" fill="#FF7A1A" stroke="#111111" strokeWidth="3" />
                <polygon points="36,106 94,106 86,148 44,148" fill="#FF7A1A" stroke="#111111" strokeWidth="3" />
                <line x1="46" y1="126" x2="84" y2="126" stroke="#111111" strokeWidth="2.5" />
              </svg>
            </div>
          </button>

          {/* RIGHT WALL TOP: Interactive Physics Lanyard & IPB KTM (100% Original PNG Asset) */}
          <div className="pointer-events-auto absolute right-[2%] xl:right-[3%] top-[3%]">
            <LanyardIPB
              sfxEnabled={sfxEnabled}
              className="w-[145px] xl:w-[175px]"
            />
          </div>

          {/* RIGHT DESK SURFACE: Mini Desk Fan + Stacked Technical Books */}
          <div
            ref={rightDeskPropRef}
            className="absolute right-[2%] xl:right-[3%] bottom-[20%] flex items-end gap-3"
          >
            <button
              type="button"
              onClick={handleFanToggle}
              aria-label={`Toggle mini desk fan speed: currently ${
                fanSpeed === 2 ? 'TURBO' : fanSpeed === 1 ? 'LOW' : 'OFF'
              }`}
              className="pointer-events-auto flex flex-col items-center group"
            >
              <div className="w-16 h-16 rounded-full bg-[#E2E6EE] border-[3px] border-[#111111] shadow-[3px_3px_0px_#111111] flex items-center justify-center relative">
                <div className="w-12 h-12 rounded-full bg-[#14181F] border-2 border-[#111111] flex items-center justify-center overflow-hidden">
                  <svg
                    viewBox="0 0 60 60"
                    style={{
                      animationDuration: fanSpeed === 2 ? '0.35s' : '1.1s',
                    }}
                    className={`w-10 h-10 ${
                      fanSpeed > 0 && isInView && !ambientMotionPaused
                        ? 'animate-spin'
                        : ''
                    }`}
                  >
                    <path d="M30 30 C24 10, 36 10, 30 30 Z" fill="#19B5FE" stroke="#111111" strokeWidth="1.5" />
                    <path d="M30 30 C48 36, 42 46, 30 30 Z" fill="#FFD026" stroke="#111111" strokeWidth="1.5" />
                    <path d="M30 30 C12 36, 18 46, 30 30 Z" fill="#1FD655" stroke="#111111" strokeWidth="1.5" />
                    <circle cx="30" cy="30" r="6" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
                  </svg>
                </div>
              </div>
              <div className="w-3.5 h-2.5 bg-[#111111]" />
              <div className="px-2 py-0.5 bg-[#FFD026] border-2 border-[#111111] rounded font-mono-code text-[9px] font-bold text-[#111111] shadow-[2px_2px_0px_#111111]">
                FAN: {fanSpeed === 2 ? 'TURBO' : fanSpeed === 1 ? 'LOW' : 'OFF'}
              </div>
            </button>

            <div className="flex items-end gap-1" aria-hidden="true">
              <div className="w-8 h-32 bg-[#E2E6EE] border-[3px] border-[#111111] rounded-t shadow-[3px_3px_0px_#111111] flex flex-col justify-between p-1">
                <div className="w-full h-4 bg-[#111111]" />
                <span className="font-mono-code text-[8px] font-bold [writing-mode:vertical-rl] rotate-180 mx-auto">
                  LARAVEL
                </span>
              </div>
              <div className="w-8 h-36 bg-[#19B5FE] border-[3px] border-[#111111] rounded-t shadow-[3px_3px_0px_#111111] flex flex-col justify-between p-1">
                <div className="w-full h-3 bg-[#FFD026] border border-[#111111]" />
                <span className="font-mono-code text-[8px] font-bold text-[#111111] [writing-mode:vertical-rl] rotate-180 mx-auto">
                  NEXT.JS
                </span>
              </div>
              <div className="w-8 h-32 bg-[#1FD655] border-[3px] border-[#111111] rounded-t shadow-[3px_3px_0px_#111111] flex flex-col justify-between p-1">
                <div className="w-full h-3 bg-[#FFFFFF] border border-[#111111]" />
                <span className="font-mono-code text-[8px] font-bold [writing-mode:vertical-rl] rotate-180 mx-auto">
                  POSTGIS
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* LAYER 3: Odama-Style Tactile Hardware Monitor Console */}
        <div
          ref={layer3Ref}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative z-30 w-[94%] max-w-[600px] xl:max-w-[640px] flex flex-col items-center px-1 sm:px-0"
        >
          {/* TOP REMOVABLE ROM CARTRIDGE SLOT */}
          <div className="relative z-10 w-full flex justify-start pl-6 sm:pl-14 -mb-1.5">
            <button
              type="button"
              onClick={handleCartridgeToggle}
              aria-pressed={cartridgeInserted}
              aria-label={
                cartridgeInserted
                  ? 'Eject top ROM cartridge from monitor'
                  : 'Insert top ROM cartridge into monitor'
              }
              className={`group relative px-4 sm:px-6 pt-2 pb-2.5 bg-[#FF7A1A] border-[3px] border-[#111111] rounded-t-xl shadow-[3px_0px_0px_#111111] transition-transform duration-300 ${
                cartridgeInserted ? 'translate-y-0 hover:-translate-y-1' : '-translate-y-3 bg-[#FF4D38]'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5" aria-hidden="true">
                  <span className="w-1 h-3 bg-[#111111]/30 rounded-xs" />
                  <span className="w-1 h-3 bg-[#111111]/30 rounded-xs" />
                </div>
                <span className="font-mono-code text-[10px] sm:text-xs font-bold text-[#111111] tracking-wider">
                  {cartridgeInserted ? 'SYAFIQ // ROM-26' : 'EJECTED (CLICK TO INSERT)'}
                </span>
              </div>
            </button>
          </div>

          {/* UPPER MONITOR CONSOLE BODY */}
          <div className="relative w-full bg-[#E2E6EE] border-[4px] border-[#111111] rounded-2xl sm:rounded-[26px] p-3 sm:p-5 shadow-[6px_6px_0px_#111111] sm:shadow-[12px_12px_0px_#111111]">
            {/* Dangling Ball-Chain Keychain Charm */}
            <div
              ref={keychainRef}
              aria-hidden="true"
              style={{ transformOrigin: 'top center' }}
              className="hidden sm:flex flex-col items-center absolute -right-5 top-10 z-30 pointer-events-none"
            >
              <div className="w-3 h-3 rounded-full bg-[#D5DBE6] border-2 border-[#111111]" />
              <div className="w-1 h-8 border-x-2 border-dashed border-[#111111] bg-[#D5DBE6]" />
              <div className="px-1.5 py-2 bg-[#FFD026] border-2 border-[#111111] rounded-md shadow-[2px_2px_0px_#111111] font-mono-code text-[9px] font-bold [writing-mode:vertical-rl]">
                IPB 26
              </div>
            </div>

            {/* Top Bezel Hardware Stickers */}
            <div className="flex items-center justify-between gap-2 mb-2.5 px-1" aria-hidden="true">
              <div className="flex items-center gap-1.5">
                {['#FF4D38', '#19B5FE', '#FFD026', '#1FD655'].map((color, idx) => (
                  <span
                    key={idx}
                    style={{ backgroundColor: color }}
                    className="w-3 h-3 rounded-xs border-2 border-[#111111] inline-block"
                  />
                ))}
              </div>
              <span className="font-mono-code text-[10px] font-bold text-[#111111]/80">
                CONSOLE_85HZ // {phosphor.label}
              </span>
            </div>

            {/* MAIN MONITOR DECK: CRT Screen + Bezel Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_84px] gap-3 sm:gap-4 items-stretch">
              <div className="flex flex-col gap-2 min-w-0">
                <div
                  ref={crtScreenRef}
                  className={`relative w-full min-h-[248px] sm:min-h-0 sm:aspect-[16/10] bg-[#14181F] border-[4px] border-[#111111] rounded-xl p-1.5 sm:p-2.5 overflow-hidden flex flex-col ${
                    degaussActive ? 'crt-degauss-shake' : ''
                  }`}
                >
                  <div
                    style={{ backgroundColor: phosphor.bg, color: phosphor.text }}
                    className="relative w-full flex-1 border-[2px] border-[#111111] rounded-lg overflow-hidden flex flex-col justify-between p-2.5 sm:p-4 transition-colors duration-200"
                  >
                    {scanMode !== 'CRISP' && (
                      <div
                        className={`pointer-events-none absolute inset-0 z-10 ${
                          scanMode === 'HEAVY' ? 'crt-scanlines-heavy' : 'crt-scanlines'
                        }`}
                      />
                    )}

                    {channelFlash && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-40 vcr-static-bars"
                      />
                    )}

                    {/* 3D CRT PORTAL BREACH TUNNEL OVERLAY */}
                    <div
                      ref={portalTunnelRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-30 opacity-0 bg-blueprint-grid flex items-center justify-center overflow-hidden"
                    >
                      <div
                        ref={portalRing1Ref}
                        className="absolute w-[75%] h-[75%] border-[4px] border-[#FFD026] rounded-2xl"
                      />
                      <div
                        ref={portalRing2Ref}
                        className="absolute w-[52%] h-[52%] border-[4px] border-[#FFFFFF] rounded-xl"
                      />
                      <div className="relative z-10 px-3 py-2 bg-[#111111] text-[#FFD026] border-2 border-[#FFFFFF] rounded font-mono-code text-[10px] sm:text-xs font-bold tracking-wider text-center">
                        MOUNTING WORKSPACE // SYAFIQ_OS
                      </div>
                      <div
                        ref={portalReflectionRef}
                        className="absolute inset-y-0 w-24 bg-white/30 -skew-x-20"
                      />
                    </div>

                    {/* Top CRT HUD */}
                    <div className="relative z-20 flex items-center justify-between gap-2 text-[9px] sm:text-[11px] font-mono-code">
                      <span
                        style={{ color: phosphor.accent }}
                        className="px-2 py-0.5 bg-[#111111]/70 border border-current rounded font-bold truncate"
                      >
                        {!isBooted
                          ? 'BIOS BOOT // CRT_85HZ'
                          : !cartridgeInserted
                          ? 'ERR_NO_ROM // CARTRIDGE EJECTED'
                          : `CH_${activeChannel + 1} // ${
                              activeChannel === 0
                                ? 'OS_HOME'
                                : activeChannel === 1
                                ? 'FEATURED_BUILDS'
                                : 'BENCHMARK'
                            }`}
                      </span>
                      <span className="hidden sm:inline font-bold opacity-85 shrink-0">
                        {scanMode}
                      </span>
                    </div>

                    {/* Center CRT Content */}
                    <div
                      ref={crtHomeUiRef}
                      className="relative z-20 my-auto flex flex-col items-center text-center px-1 sm:px-2"
                    >
                      {!cartridgeInserted ? (
                        <div className="space-y-2.5 max-w-sm">
                          <div className="font-mono-code text-base sm:text-xl font-bold text-[#FF4D38] tracking-wider">
                            NO CARTRIDGE DETECTED
                          </div>
                          <p className="font-mono-code text-[11px] sm:text-xs text-[#FFFFFF]">
                            Click the orange ROM cartridge on top of the monitor to reload OS data.
                          </p>
                          <button
                            type="button"
                            onClick={handleCartridgeToggle}
                            className="brutalist-btn px-3.5 py-2 min-h-[40px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded font-mono-code text-[11px] font-bold uppercase"
                          >
                            INSERT ROM CARTRIDGE
                          </button>
                        </div>
                      ) : !isBooted ? (
                        <>
                          <h1 className="font-pixel text-2xl sm:text-4xl md:text-5xl tracking-wider text-[#FFFFFF] drop-shadow-[3px_3px_0px_#111111] mb-2">
                            PORTFOLIO
                          </h1>
                          <div className="w-full max-w-[260px] flex flex-col items-center">
                            <div
                              role="progressbar"
                              aria-valuenow={progress}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label="Portfolio system boot progress"
                              className="w-full h-7 bg-[#FFFFFF] border-[3px] border-[#111111] p-1 grid grid-cols-10 gap-1 shadow-[3px_3px_0px_#111111]"
                            >
                              {Array.from({ length: totalBlocks }).map((_, i) => (
                                <div
                                  key={i}
                                  className={`h-full transition-colors duration-100 ${
                                    i < filledBlocks ? 'bg-[#111111]' : 'bg-transparent'
                                  }`}
                                />
                              ))}
                            </div>
                            <p className="mt-2 font-mono-code text-xs sm:text-sm font-bold tracking-widest text-[#FFFFFF]">
                              BOOTING... {progress}%
                            </p>
                          </div>
                        </>
                      ) : activeChannel === 0 ? (
                        <>
                          <h1 className="font-pixel text-xl sm:text-4xl tracking-wider text-[#FFFFFF] drop-shadow-[3px_3px_0px_#111111] mb-1.5">
                            <CipherText text="PORTFOLIO" triggerKey={activeChannel} />
                          </h1>
                          <div className="space-y-2 max-w-md">
                            <p className="font-mono-code text-[10px] sm:text-xs font-bold uppercase tracking-widest opacity-95">
                              {profile.fullName}
                            </p>
                            <p
                              style={{ color: phosphor.accent }}
                              className="font-heading text-xs sm:text-sm md:text-base font-bold tracking-wide"
                            >
                              {profile.role}
                            </p>

                            {cvNotice && (
                              <div
                                role="status"
                                className="px-3 py-1 bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded text-[11px] font-mono-code font-bold"
                              >
                                Jumping to Developer ID Card &amp; Profile.
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                              <a
                                href="#projects"
                                onClick={(e) => {
                                  e.preventDefault();
                                  soundEngine.playUiTick();
                                  onNavigate('projects');
                                }}
                                className="brutalist-btn inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-[10px] sm:text-xs font-bold uppercase"
                              >
                                <IconVhsTape className="w-3.5 h-3.5" />
                                <span>VIEW PROJECTS</span>
                              </a>

                              <a
                                href={profile.cvUrl || '#about'}
                                target={profile.cvUrl ? '_blank' : undefined}
                                rel={profile.cvUrl ? 'noreferrer' : undefined}
                                onClick={(e) => {
                                  soundEngine.playUiTick();
                                  if (!profile.cvUrl) {
                                    e.preventDefault();
                                    setCvNotice(true);
                                    setTimeout(() => setCvNotice(false), 3200);
                                    onNavigate('about');
                                  }
                                }}
                                className="brutalist-btn inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-[10px] sm:text-xs font-bold uppercase"
                              >
                                <IconDocument className="w-3.5 h-3.5" />
                                <span>{profile.cvUrl ? 'OPEN CV' : 'ABOUT ME'}</span>
                              </a>
                            </div>
                          </div>
                        </>
                      ) : activeChannel === 1 ? (
                        <div className="w-full max-w-md text-left space-y-2">
                          <div className="flex items-center justify-between border-b border-white/30 pb-1">
                            <span
                              style={{ color: phosphor.accent }}
                              className="font-mono-code text-xs font-bold"
                            >
                              LIVE PRODUCTION BUILDS
                            </span>
                            <span className="font-mono-code text-[10px]">CHANNEL 02</span>
                          </div>
                          <div className="space-y-1.5">
                            {projects.slice(0, 3).map((proj) => (
                              <button
                                key={proj.id}
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiTick();
                                  onNavigate('projects');
                                }}
                                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#111111]/65 hover:bg-[#FFD026] hover:text-[#111111] border border-white/40 rounded font-mono-code text-[10px] sm:text-xs transition-colors"
                              >
                                <span className="font-bold truncate">{proj.title}</span>
                                <span className="shrink-0 font-mono-code text-[10px] font-bold px-1.5 py-0.5 bg-[#1FD655] text-[#111111] rounded">
                                  {proj.tabCode}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="w-full max-w-md text-left space-y-2">
                          <div className="flex items-center justify-between border-b border-white/30 pb-1">
                            <span
                              style={{ color: phosphor.accent }}
                              className="font-mono-code text-xs font-bold"
                            >
                              VERIFIED ENGINEERING METRICS
                            </span>
                            <span className="font-mono-code text-[10px]">CHANNEL 03</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 font-mono-code text-[10px] sm:text-xs">
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">PAGESPEED SEO</div>
                              <div style={{ color: phosphor.accent }} className="font-mono-code font-bold text-sm">
                                100 / 100
                              </div>
                            </div>
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">TRACEAI TEST</div>
                              <div style={{ color: phosphor.accent }} className="font-mono-code font-bold text-sm">
                                99.56%
                              </div>
                            </div>
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">GIS COVERAGE</div>
                              <div style={{ color: phosphor.accent }} className="font-mono-code font-bold text-sm">
                                40 DISTRICTS
                              </div>
                            </div>
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">CERTIFICATION</div>
                              <div style={{ color: phosphor.accent }} className="font-mono-code font-bold text-sm">
                                BNSP 2023
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom CRT Mini Taskbar */}
                    <div className="relative z-20 flex items-center justify-between bg-[#D5DBE6] text-[#111111] border-t-2 border-[#111111] -mx-2.5 sm:-mx-4 -mb-2.5 sm:-mb-4 px-2.5 py-1 text-[10px] font-mono-code font-bold">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#FFFFFF] border border-[#111111]">
                          <IconWindowFlag className="w-3 h-3" /> Start
                        </span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#FFD026] border border-[#111111]">
                          <IconMonitor className="w-3 h-3" /> Folio
                        </span>
                      </div>
                      <span className="text-[#1246B5] hidden sm:inline">
                        SCROLL OR PRESS ENTER OS
                      </span>
                    </div>
                  </div>
                </div>

                {/* LED Running Hardware Ticker Under Screen */}
                <div
                  aria-hidden="true"
                  className="w-full bg-[#111111] text-[#FFD026] border-2 border-[#111111] rounded-md px-2 py-1 overflow-hidden font-mono-code text-[9px] sm:text-[10px] font-bold tracking-wider"
                >
                  <div className="led-marquee-track">
                    <span className="mr-8">
                      FULL-STACK WEB / LARAVEL &amp; NEXT.JS / POSTGIS &amp; FASTAPI / BOGOR, INDONESIA
                    </span>
                    <span className="mr-8">
                      FULL-STACK WEB / LARAVEL &amp; NEXT.JS / POSTGIS &amp; FASTAPI / BOGOR, INDONESIA
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT BEZEL CONTROLS */}
              <div className="bg-[#D5DBE6] border-[3px] border-[#111111] rounded-xl p-2 sm:py-3 flex sm:flex-col items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleKnobTurn}
                  aria-label={`Turn scanline tuning knob: currently ${scanMode}`}
                  title={`Scan Mode: ${scanMode}`}
                  className="w-11 h-11 rounded-full bg-[#E2E6EE] border-[3px] border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center hover:bg-[#FFD026] transition-colors shrink-0"
                >
                  <span
                    style={{ transform: `rotate(${knobAngle}deg)` }}
                    className="w-5 h-5 rounded-full border-2 border-[#111111] bg-[#FFFFFF] flex items-start justify-center transition-transform duration-200"
                  >
                    <span className="w-1 h-2 bg-[#111111] -mt-0.5 rounded-xs" />
                  </span>
                </button>

                <div
                  className="flex sm:flex-col gap-1 flex-1 justify-center items-center w-full px-1"
                  aria-hidden="true"
                >
                  {Array.from({ length: 7 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`w-2 sm:w-full h-3 sm:h-1.5 rounded-full border border-[#111111] transition-colors duration-150 ${
                        speakerPulse && idx % 2 === 0
                          ? 'bg-[#1FD655]'
                          : speakerPulse
                          ? 'bg-[#FFD026]'
                          : 'bg-[#111111]'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleHardwareAudioToggle}
                  aria-pressed={!isMuted}
                  aria-label={isMuted ? 'Enable retro hardware sound effects' : 'Mute retro hardware sound effects'}
                  className={`w-11 h-11 rounded-full border-[3px] border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center transition-colors shrink-0 ${
                    isMuted ? 'bg-[#E2E6EE]' : 'bg-[#19B5FE] hover:bg-[#FFD026]'
                  }`}
                >
                  {isMuted ? (
                    <IconSpeakerMute className="w-5 h-5" />
                  ) : (
                    <IconSpeakerOn className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Bottom Bezel Bar with Eye-Tracking Stickers */}
            <div className="mt-3 flex items-center justify-between px-2">
              <div
                ref={leftEyeRef}
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[#FFD026] border-[2.5px] border-[#111111] shadow-[2px_2px_0px_#111111] flex flex-col items-center justify-center relative"
              >
                <div className="flex gap-1.5 -mt-0.5">
                  <span
                    style={{ transform: `translate(${pupilAngles.leftX}px, ${pupilAngles.leftY}px)` }}
                    className="w-1.5 h-1.5 rounded-full bg-[#111111] block"
                  />
                  <span
                    style={{ transform: `translate(${pupilAngles.leftX}px, ${pupilAngles.leftY}px)` }}
                    className="w-1.5 h-1.5 rounded-full bg-[#111111] block"
                  />
                </div>
                <div className="w-3.5 h-1.5 border-b-2 border-[#111111] rounded-b-full mt-0.5" />
              </div>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="px-2 py-0.5 bg-[#FFD026] border-2 border-[#111111] font-mono-code font-bold text-[10px]">
                  {profile.deskTapeTop}
                </span>
                <span className="hidden xs:inline-block px-2 py-0.5 bg-[#1FD655] border-2 border-[#111111] font-mono-code font-bold text-[10px]">
                  {profile.deskTapeBottom}
                </span>
              </div>

              <div
                ref={rightEyeRef}
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[#FF85B3] border-[2.5px] border-[#111111] shadow-[2px_2px_0px_#111111] flex flex-col items-center justify-center relative"
              >
                <div className="flex gap-1.5 -mt-0.5">
                  <span
                    style={{ transform: `translate(${pupilAngles.rightX}px, ${pupilAngles.rightY}px)` }}
                    className="w-1.5 h-1.5 rounded-full bg-[#111111] block"
                  />
                  <span
                    style={{ transform: `translate(${pupilAngles.rightX}px, ${pupilAngles.rightY}px)` }}
                    className="w-1.5 h-1.5 rounded-full bg-[#111111] block"
                  />
                </div>
                <div className="w-3.5 h-1.5 border-b-2 border-[#111111] rounded-b-full mt-0.5" />
              </div>
            </div>

            {/* Interactive Sticky Note */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playPaperFlip();
                setStickyActive((prev) => !prev);
              }}
              aria-pressed={stickyActive}
              aria-label="Interactive desk sticky note: click to toggle internship availability status"
              className={`hidden sm:block absolute -right-4 -bottom-5 z-30 w-28 min-h-[82px] p-2 bg-[#FF85B3] border-[3px] border-[#111111] shadow-[5px_5px_0px_#111111] transition-transform duration-200 ${
                stickyActive
                  ? '-rotate-2 -translate-y-1.5 bg-[#1FD655]'
                  : 'rotate-4 hover:rotate-1 hover:-translate-y-1'
              }`}
            >
              <div className="w-9 h-2 bg-[#FFFFFF]/80 border border-[#111111] mx-auto -mt-3.5 mb-1" />
              <p className="font-script text-xl font-bold leading-tight text-[#111111]">
                {stickyActive ? profile.stickyNoteActive : profile.stickyNoteInitial}
              </p>
              <span className="mt-1 block font-mono-code text-[9px] font-bold uppercase text-[#111111]">
                [CLICK NOTE]
              </span>
            </button>
          </div>

          {/* ODAMA-STYLE ANGLED MECHANICAL KEYCAP DECK */}
          <div className="w-[95%] bg-[#CBD2DF] border-x-[4px] border-b-[4px] border-[#111111] rounded-b-2xl px-3 sm:px-6 pt-3 pb-4 shadow-[6px_6px_0px_#111111] sm:shadow-[10px_10px_0px_#111111]">
            <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-center">
              <button
                type="button"
                onClick={handleChannelKey}
                aria-label="Cycle CRT monitor screen channel"
                className={`col-span-4 min-h-[48px] sm:min-h-[54px] bg-[#19B5FE] text-[#111111] border-[3px] border-[#111111] rounded-xl font-mono-code text-xs sm:text-sm font-bold uppercase hardware-keycap ${
                  pressedKey === 'ch' ? 'hardware-keycap-pressed' : ''
                }`}
              >
                CH MODE
              </button>

              <button
                type="button"
                onClick={handleEnterPortalKey}
                aria-label="Enter the OS workspace inside the CRT screen"
                className={`col-span-4 min-h-[48px] sm:min-h-[54px] bg-[#FFD026] text-[#111111] border-[3px] border-[#111111] rounded-xl font-mono-code text-xs sm:text-sm font-bold uppercase hardware-keycap ${
                  pressedKey === 'enter' ? 'hardware-keycap-pressed' : ''
                }`}
              >
                ENTER OS
              </button>

              <button
                type="button"
                onClick={handleCrtFxKey}
                aria-label="Trigger CRT degauss magnetic shake and switch phosphor tint"
                className={`col-span-4 min-h-[48px] sm:min-h-[54px] bg-[#FF4D38] text-[#FFFFFF] border-[3px] border-[#111111] rounded-xl font-mono-code text-xs sm:text-sm font-bold uppercase hardware-keycap ${
                  pressedKey === 'fx' ? 'hardware-keycap-pressed' : ''
                }`}
              >
                CRT FX
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
