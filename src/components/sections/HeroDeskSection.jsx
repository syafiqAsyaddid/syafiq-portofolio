import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
  { year: '2026', month: 'DEC', day: '99', title: 'TRACEAI 99.56%' },
  { year: '2026', month: 'OCT', day: '100', title: "D'COOL 100 SEO" },
  { year: '2026', month: 'JUL', day: '85', title: 'EKASARI CMS' },
];

export default function HeroDeskSection({
  profile,
  isBooted,
  onBootComplete,
  onNavigate,
  onUnlockSecret,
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
  const layer4Ref = useRef(null);
  const fijiPropRef = useRef(null);
  const sodaPropRef = useRef(null);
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
  const [pressedKey, setPressedKey] = useState(null); // 'ch' | 'enter' | 'fx' | null
  const [speakerPulse, setSpeakerPulse] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundEngine.isMuted());

  // Interactive Desk Prop States
  const [calendarIdx, setCalendarIdx] = useState(0);
  const [plantRustle, setPlantRustle] = useState(0);
  const [sodaBubbles, setSodaBubbles] = useState(false);
  const [waterTilt, setWaterTilt] = useState(0);
  const [fanSpeed, setFanSpeed] = useState(1); // 0: OFF, 1: LOW, 2: TURBO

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

  // Measure the exact center & dimensions of the CRT Glass Screen relative to the stage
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

  // Preloader 0% to 100% (~1.6s), then Zoom-Out to full desk
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(100);
      onBootComplete?.();
      return;
    }

    let current = 0;
    const interval = setInterval(() => {
      current += 10;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setProgress(100);
      } else {
        setProgress(current);
      }
    }, 140);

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
      duration: 1.15,
      ease: 'expo.inOut',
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
          end: '+=115%',
          pin: true,
          scrub: 0.85,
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

      // Stage 1 (0 -> 0.35): Camera approaches CRT, foreground props part sideways, walls dim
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

      if (fijiPropRef.current) {
        tl.to(
          fijiPropRef.current,
          { x: -200, y: 40, scale: 1.25, autoAlpha: 0, duration: 0.32, ease: 'power2.in' },
          0
        );
      }

      if (sodaPropRef.current) {
        tl.to(
          sodaPropRef.current,
          { x: 200, y: 40, scale: 1.25, autoAlpha: 0, duration: 0.32, ease: 'power2.in' },
          0
        );
      }

      if (vignetteRef.current) {
        tl.to(vignetteRef.current, { opacity: 0.84, duration: 0.35 }, 0);
      }

      // Stage 2 (0.35 -> 0.78): Dissolve home UI, ignite 3D warp portal rings + live OS preview inside glass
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

      // Stage 3 (0.35 -> 1.0): Fly through the glass and push bezel past outer screen edges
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

    // 4-Layer Mouse Parallax + Dangling Keychain Physics
    const l1X = gsap.quickTo(layer1Ref.current, 'x', { duration: 0.45, ease: 'power3.out' });
    const l1Y = gsap.quickTo(layer1Ref.current, 'y', { duration: 0.45, ease: 'power3.out' });
    const l2X = gsap.quickTo(layer2Ref.current, 'x', { duration: 0.4, ease: 'power3.out' });
    const l2Y = gsap.quickTo(layer2Ref.current, 'y', { duration: 0.4, ease: 'power3.out' });
    const l3X = gsap.quickTo(layer3Ref.current, 'x', { duration: 0.35, ease: 'power3.out' });
    const l3Y = gsap.quickTo(layer3Ref.current, 'y', { duration: 0.35, ease: 'power3.out' });
    const l3RotY = gsap.quickTo(layer3Ref.current, 'rotationY', { duration: 0.4, ease: 'power3.out' });
    const l3RotX = gsap.quickTo(layer3Ref.current, 'rotationX', { duration: 0.4, ease: 'power3.out' });
    const l4X = gsap.quickTo(layer4Ref.current, 'x', { duration: 0.3, ease: 'power3.out' });
    const l4Y = gsap.quickTo(layer4Ref.current, 'y', { duration: 0.3, ease: 'power3.out' });
    const chainRot = keychainRef.current
      ? gsap.quickTo(keychainRef.current, 'rotation', { duration: 0.55, ease: 'elastic.out(1, 0.45)' })
      : null;

    const onMouseMove = (e) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      l1X(nx * -8);
      l1Y(ny * -8);
      l2X(nx * -15);
      l2Y(ny * -10);
      l3X(nx * -18);
      l3Y(ny * -12);
      l3RotY(nx * 3.5);
      l3RotX(ny * -3.5);
      l4X(nx * -30);
      l4Y(ny * -20);
      if (chainRot) chainRot(nx * -14);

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
    onUnlockSecret?.('crt_fx');
    setTimeout(() => setDegaussActive(false), 400);
  };

  const handleCartridgeToggle = () => {
    const next = !cartridgeInserted;
    setCartridgeInserted(next);
    soundEngine.playCartridge(next);
    pulseSpeaker();
    onUnlockSecret?.('cartridge');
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

  const handleSodaClick = () => {
    soundEngine.playSodaFizz();
    pulseSpeaker();
    setSodaBubbles(true);
    onUnlockSecret?.('soda_can');
    if (sodaPropRef.current) {
      gsap.fromTo(
        sodaPropRef.current,
        { rotation: -12, y: -10 },
        { rotation: 0, y: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.4)' }
      );
    }
    setTimeout(() => setSodaBubbles(false), 900);
  };

  const handleFijiClick = () => {
    soundEngine.playWaterSlosh();
    pulseSpeaker();
    setWaterTilt((prev) => (prev === 0 ? 12 : -prev));
    setTimeout(() => setWaterTilt(0), 650);
  };

  const handleCalendarFlip = () => {
    soundEngine.playPaperFlip();
    pulseSpeaker();
    setCalendarIdx((prev) => (prev + 1) % CALENDAR_MILESTONES.length);
    onUnlockSecret?.('calendar');
  };

  const handlePlantRustle = () => {
    soundEngine.playPaperFlip();
    setPlantRustle((prev) => (prev === 0 ? 8 : -prev));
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
      aria-label="Creator Desk and Retro Tactile Hardware Monitor"
      className="relative min-h-screen w-full overflow-hidden bg-[#EEF2F7] flex flex-col justify-between select-none"
    >
      {/* Skip Boot button during Preloader */}
      {!isBooted && (
        <div className="fixed top-4 right-4 z-[60]">
          <button
            type="button"
            onClick={handleSkipBoot}
            className="brutalist-btn px-4 py-2 min-h-[44px] bg-[#FFD026] text-[#111111] border-[3px] border-[#111111] rounded-lg font-pixel text-xs font-bold uppercase"
          >
            [ SKIP BOOT ]
          </button>
        </div>
      )}

      {/* 2.5D Camera Stage */}
      <div
        ref={rigRef}
        className="relative w-full min-h-screen flex items-center justify-center overflow-hidden will-change-transform py-14 sm:py-8"
      >
        {/* Portal Ambient Vignette Overlay */}
        <div
          ref={vignetteRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] bg-[#0B1E3D] opacity-0"
        />

        {/* LAYER 1: Window Sky, Clouds, City Skyline & Palm Leaves */}
        <div
          ref={layer1Ref}
          className="absolute inset-0 pointer-events-none z-0"
          aria-hidden="true"
        >
          <div className="absolute inset-y-0 left-0 w-[45%] bg-[#EEF2F7] border-r-[4px] border-[#111111]" />
          <div className="absolute inset-y-0 left-[43.5%] w-5 bg-[#FF7A1A] border-x-[3px] border-[#111111]" />

          <div className="absolute inset-y-0 right-0 left-[45%] bg-[#2074D4] overflow-hidden">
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
                  d="M70 90 C90 50, 160 50, 185 85 C220 75, 250 105, 235 130 L55 130 C35 115, 45 90, 70 90 Z"
                  fill="#FFFFFF"
                  stroke="#111111"
                  strokeWidth="3"
                />
                <path
                  d="M340 165 C360 135, 420 135, 440 162 C470 155, 495 180, 480 200 L325 200 C310 185, 320 165, 340 165 Z"
                  fill="#E2E6EE"
                  stroke="#111111"
                  strokeWidth="3"
                />
              </g>
              <g transform="translate(260, 210)">
                <rect x="0" y="35" width="65" height="120" fill="#B8E1FF" stroke="#111111" strokeWidth="3" />
                <rect x="55" y="10" width="85" height="145" fill="#DDF2FF" stroke="#111111" strokeWidth="3" />
                <rect x="130" y="25" width="75" height="130" fill="#A6D8FF" stroke="#111111" strokeWidth="3" />
                <rect x="195" y="0" width="90" height="155" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
                <path
                  d="M70 25V140M90 25V140M110 25V140M215 15V140M240 15V140M265 15V140"
                  stroke="#111111"
                  strokeWidth="2"
                />
              </g>
              <g stroke="#111111" strokeWidth="3" fill="#1FD655">
                <path d="M600 -10 C510 20, 440 60, 390 120 C445 95, 515 70, 600 50 Z" />
                <path d="M600 10 C520 55, 465 110, 430 175 C480 140, 540 105, 600 80 Z" />
                <path d="M600 35 C545 90, 505 150, 485 215 C525 175, 565 135, 600 110 Z" />
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom Yellow Creator Desk Surface */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[24%] bg-[#FFC700] border-t-[4px] border-[#111111] z-0"
          aria-hidden="true"
        >
          <div className="w-full h-full flex justify-around">
            <div className="w-[3px] h-full bg-[#111111]/25 -skew-x-12" />
            <div className="w-[3px] h-full bg-[#111111]/25 -skew-x-6" />
            <div className="w-[3px] h-full bg-[#111111]/25 skew-x-6" />
            <div className="w-[3px] h-full bg-[#111111]/25 skew-x-12" />
          </div>
        </div>

        {/* LAYER 2: Interactive Wall Calendar, Potted Plant & Stacked Books */}
        <div
          ref={layer2Ref}
          className="pointer-events-none absolute inset-0 mx-auto w-full max-w-[1280px] z-10 hidden md:block"
        >
          {/* Interactive Wall Calendar */}
          <button
            type="button"
            onClick={handleCalendarFlip}
            aria-label={`Flip wall calendar milestone: currently showing ${currentMilestone.title}`}
            className="pointer-events-auto absolute left-[4%] top-[6%] w-48 bg-[#FFFFFF] border-[3px] border-[#111111] rounded-lg shadow-[6px_6px_0px_#111111] p-3 text-left transition-transform hover:-translate-y-1 active:translate-y-0.5"
          >
            <div className="flex justify-between px-1 -mt-5 mb-2" aria-hidden="true">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-2.5 h-5 rounded-full bg-[#D5DBE6] border-2 border-[#111111]"
                />
              ))}
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono-code font-bold text-[#1FD655] mb-0.5">
              <span>{currentMilestone.year}</span>
              <span>CLICK TO FLIP</span>
            </div>
            <div className="font-bungee text-3xl text-[#FF4D38] leading-none tracking-tight mb-1.5">
              {currentMilestone.month}
            </div>
            <div className="px-2 py-1 bg-[#FFD026] border-2 border-[#111111] rounded font-pixel text-[10px] font-bold text-[#111111]">
              {currentMilestone.title}
            </div>
          </button>

          {/* Interactive Potted Leaf Plant */}
          <button
            type="button"
            onClick={handlePlantRustle}
            aria-label="Rustle desk plant leaves"
            style={{ transform: `rotate(${plantRustle}deg)` }}
            className="pointer-events-auto absolute left-[3%] top-[33%] w-32 h-auto transition-transform duration-300 ease-out"
          >
            <svg viewBox="0 0 140 190" className="w-full h-auto drop-shadow-[4px_4px_0px_#111111]">
              <path
                d="M65 95 C20 65, 10 115, 35 145 C55 130, 65 110, 65 95 Z"
                fill="#1FD655"
                stroke="#111111"
                strokeWidth="3"
              />
              <path
                d="M70 85 C95 45, 135 65, 115 110 C95 110, 80 95, 70 85 Z"
                fill="#1FD655"
                stroke="#111111"
                strokeWidth="3"
              />
              <path
                d="M72 45 C45 20, 40 60, 75 72 C105 60, 100 20, 72 45 Z"
                fill="#FF4D38"
                stroke="#111111"
                strokeWidth="3"
              />
              <path d="M72 45 L82 28" stroke="#FFD026" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </button>

          {/* Interactive Spinning Mini Desk Fan (Right Top Midground) */}
          <button
            type="button"
            onClick={handleFanToggle}
            aria-label={`Toggle mini desk fan speed: currently ${
              fanSpeed === 2 ? 'TURBO' : fanSpeed === 1 ? 'LOW' : 'OFF'
            }`}
            className="pointer-events-auto absolute right-[4%] top-[8%] flex flex-col items-center group"
          >
            <div className="w-20 h-20 rounded-full bg-[#E2E6EE] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] flex items-center justify-center relative">
              <div className="w-16 h-16 rounded-full bg-[#14181F] border-2 border-[#111111] flex items-center justify-center overflow-hidden">
                <svg
                  viewBox="0 0 60 60"
                  style={{
                    animationDuration: fanSpeed === 2 ? '0.35s' : '1.1s',
                  }}
                  className={`w-14 h-14 ${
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
            <div className="w-4 h-3 bg-[#111111]" />
            <div className="px-2 py-0.5 bg-[#FFD026] border-2 border-[#111111] rounded font-pixel text-[8px] font-bold text-[#111111] shadow-[2px_2px_0px_#111111]">
              FAN: {fanSpeed === 2 ? 'TURBO' : fanSpeed === 1 ? 'LOW' : 'OFF'}
            </div>
          </button>

          {/* Right Midground Stacked Design Books */}
          <div className="absolute right-[7%] bottom-[22%] flex items-end gap-1.5" aria-hidden="true">
            <div className="w-9 h-44 bg-[#E2E6EE] border-[3px] border-[#111111] rounded-t shadow-[4px_4px_0px_#111111] flex flex-col justify-between p-1.5">
              <div className="w-full h-6 bg-[#111111]" />
              <span className="font-mono-code text-[9px] font-bold [writing-mode:vertical-rl] rotate-180 mx-auto">
                UI SYSTEMS
              </span>
            </div>
            <div className="w-10 h-48 bg-[#FF7A1A] border-[3px] border-[#111111] rounded-t shadow-[4px_4px_0px_#111111] flex flex-col justify-between p-1.5">
              <div className="w-full h-3 bg-[#FFFFFF] border border-[#111111]" />
              <span className="font-mono-code text-[9px] font-bold text-[#FFFFFF] [writing-mode:vertical-rl] rotate-180 mx-auto">
                WEB CRAFT
              </span>
            </div>
            <div className="w-10 h-44 bg-[#1FD655] border-[3px] border-[#111111] rounded-t shadow-[4px_4px_0px_#111111] flex flex-col justify-between p-1.5">
              <div className="w-full h-3 bg-[#FFD026] border border-[#111111]" />
              <span className="font-mono-code text-[9px] font-bold [writing-mode:vertical-rl] rotate-180 mx-auto">
                FULL-STACK
              </span>
            </div>
          </div>
        </div>

        {/* LAYER 3: Odama-Style Tactile Hardware Monitor Console */}
        <div
          ref={layer3Ref}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative z-20 w-[94%] max-w-[680px] flex flex-col items-center px-1 sm:px-0"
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
                <span className="font-pixel text-[10px] sm:text-xs font-bold text-[#111111] tracking-wider">
                  {cartridgeInserted ? 'SYAFIQ // ROM-26' : 'EJECTED (CLICK TO INSERT)'}
                </span>
              </div>
            </button>
          </div>

          {/* UPPER MONITOR CONSOLE BODY (Cool Industrial Slate #E2E6EE) */}
          <div className="relative w-full bg-[#E2E6EE] border-[4px] border-[#111111] rounded-2xl sm:rounded-[26px] p-3 sm:p-5 shadow-[6px_6px_0px_#111111] sm:shadow-[12px_12px_0px_#111111]">
            {/* Dangling Ball-Chain Keychain Charm (Inside safe edge on mobile, hangs right on sm+) */}
            <div
              ref={keychainRef}
              aria-hidden="true"
              style={{ transformOrigin: 'top center' }}
              className="hidden sm:flex flex-col items-center absolute -right-6 top-10 z-30 pointer-events-none"
            >
              <div className="w-3 h-3 rounded-full bg-[#D5DBE6] border-2 border-[#111111]" />
              <div className="w-1 h-8 border-x-2 border-dashed border-[#111111] bg-[#D5DBE6]" />
              <div className="px-1.5 py-2 bg-[#FFD026] border-2 border-[#111111] rounded-md shadow-[2px_2px_0px_#111111] font-pixel text-[8px] font-bold [writing-mode:vertical-rl]">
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

            {/* MAIN MONITOR DECK: CRT Screen (Left) + Hardware Bezel Controls (Right on sm+, Strip on mobile) */}
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_84px] gap-3 sm:gap-4 items-stretch">
              {/* LEFT: CRT Glass Screen + LED Matrix Strip */}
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
                    {/* Variable Scanline Overlay */}
                    {scanMode !== 'CRISP' && (
                      <div
                        className={`pointer-events-none absolute inset-0 z-10 ${
                          scanMode === 'HEAVY' ? 'crt-scanlines-heavy' : 'crt-scanlines'
                        }`}
                      />
                    )}

                    {/* Channel Sync Flash */}
                    {channelFlash && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-40 vcr-static-bars"
                      />
                    )}

                    {/* 3D CRT PORTAL BREACH TUNNEL OVERLAY (Active during Stage 2 Scroll Dive) */}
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
                      <div className="relative z-10 px-3 py-2 bg-[#111111] text-[#FFD026] border-2 border-[#FFFFFF] rounded font-pixel text-[10px] sm:text-xs font-bold tracking-wider text-center">
                        MOUNTING WORKSPACE // SYAFIQ_ID.SYS
                      </div>
                      {/* Diagonal Glass Specular Reflection Sweep */}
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
                          ? 'BIOS BOOT SEQUENCE // CRT_85HZ'
                          : !cartridgeInserted
                          ? 'ERR_NO_ROM // CARTRIDGE EJECTED'
                          : `CH_${activeChannel + 1} // ${
                              activeChannel === 0
                                ? 'OS_HOME'
                                : activeChannel === 1
                                ? 'FEATURED_BUILDS'
                                : 'SYS_BENCHMARK'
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
                          <div className="font-pixel text-base sm:text-2xl text-[#FF4D38] tracking-wider">
                            NO CARTRIDGE DETECTED
                          </div>
                          <p className="font-mono-code text-[11px] sm:text-xs text-[#FFFFFF]">
                            Click the orange ROM cartridge on top of the monitor or press CH MODE to reload OS data.
                          </p>
                          <button
                            type="button"
                            onClick={handleCartridgeToggle}
                            className="brutalist-btn px-3.5 py-2 min-h-[40px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded font-pixel text-[10px] font-bold uppercase"
                          >
                            INSERT ROM CARTRIDGE
                          </button>
                        </div>
                      ) : !isBooted ? (
                        <>
                          <h1 className="font-pixel text-2xl sm:text-4xl md:text-5xl tracking-wider text-[#FFFFFF] drop-shadow-[3px_3px_0px_#111111] mb-2">
                            PORTOFOLIO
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
                            <p className="mt-2 font-pixel text-xs sm:text-sm tracking-widest text-[#FFFFFF]">
                              LOADING... {progress}%
                            </p>
                          </div>
                        </>
                      ) : activeChannel === 0 ? (
                        /* Channel 1: OS HOME */
                        <>
                          <h1 className="font-pixel text-xl sm:text-4xl tracking-wider text-[#FFFFFF] drop-shadow-[3px_3px_0px_#111111] mb-1.5">
                            <CipherText text="PORTOFOLIO" triggerKey={activeChannel} />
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
                                className="brutalist-btn inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded-lg font-pixel text-[9px] sm:text-[10px] font-bold uppercase"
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
                                className="brutalist-btn inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded-lg font-pixel text-[9px] sm:text-[10px] font-bold uppercase"
                              >
                                <IconDocument className="w-3.5 h-3.5" />
                                <span>{profile.cvUrl ? 'OPEN CV' : 'ABOUT ME'}</span>
                              </a>
                            </div>
                          </div>
                        </>
                      ) : activeChannel === 1 ? (
                        /* Channel 2: FEATURED BUILDS TELEMETRY */
                        <div className="w-full max-w-md text-left space-y-2">
                          <div className="flex items-center justify-between border-b border-white/30 pb-1">
                            <span
                              style={{ color: phosphor.accent }}
                              className="font-pixel text-xs font-bold"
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
                                <span className="shrink-0 font-pixel text-[9px] px-1.5 py-0.5 bg-[#1FD655] text-[#111111] rounded">
                                  {proj.tabCode}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        /* Channel 3: SYSTEM BENCHMARK */
                        <div className="w-full max-w-md text-left space-y-2">
                          <div className="flex items-center justify-between border-b border-white/30 pb-1">
                            <span
                              style={{ color: phosphor.accent }}
                              className="font-pixel text-xs font-bold"
                            >
                              SYSTEM TELEMETRY BENCHMARK
                            </span>
                            <span className="font-mono-code text-[10px]">CHANNEL 03</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 font-mono-code text-[10px] sm:text-xs">
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">PAGESPEED SEO</div>
                              <div style={{ color: phosphor.accent }} className="font-pixel text-sm">
                                100 / 100
                              </div>
                            </div>
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">TRACEAI TEST</div>
                              <div style={{ color: phosphor.accent }} className="font-pixel text-sm">
                                99.56%
                              </div>
                            </div>
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">GIS COVERAGE</div>
                              <div style={{ color: phosphor.accent }} className="font-pixel text-sm">
                                40 DISTRICTS
                              </div>
                            </div>
                            <div className="p-2 bg-[#111111]/60 border border-white/30 rounded">
                              <div className="opacity-75">CERTIFICATION</div>
                              <div style={{ color: phosphor.accent }} className="font-pixel text-sm">
                                BNSP 2023
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom CRT Mini Taskbar */}
                    <div className="relative z-20 flex items-center justify-between bg-[#D5DBE6] text-[#111111] border-t-2 border-[#111111] -mx-2.5 sm:-mx-4 -mb-2.5 sm:-mb-4 px-2.5 py-1 text-[9px] sm:text-[10px] font-pixel">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#FFFFFF] border border-[#111111] font-bold">
                          <IconWindowFlag className="w-3 h-3" /> Start
                        </span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#FFD026] border border-[#111111] font-bold">
                          <IconMonitor className="w-3 h-3" /> Folio
                        </span>
                      </div>
                      <span className="font-bold text-[#1246B5] hidden sm:inline">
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

              {/* RIGHT BEZEL CONTROLS (Vertical column on sm+, compact horizontal strip on mobile) */}
              <div className="bg-[#D5DBE6] border-[3px] border-[#111111] rounded-xl p-2 sm:py-3 flex sm:flex-col items-center justify-between gap-2">
                {/* Rotary Scan/Tune Dial */}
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

                {/* 7 Speaker Grille Vents (React visually to SFX pulses) */}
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

                {/* Round Cyan Hardware Audio Toggle Button */}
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
                <span className="px-2 py-0.5 bg-[#FFD026] border-2 border-[#111111] font-bungee text-[9px] sm:text-[10px]">
                  {profile.deskTapeTop}
                </span>
                <span className="hidden xs:inline-block px-2 py-0.5 bg-[#1FD655] border-2 border-[#111111] font-bungee text-[9px] sm:text-[10px]">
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

            {/* Interactive Sticky Note (Safely inside mobile bounds) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playPaperFlip();
                setStickyActive((prev) => !prev);
              }}
              aria-pressed={stickyActive}
              aria-label="Interactive desk sticky note: click to toggle internship availability status"
              className={`hidden sm:block absolute -right-5 -bottom-6 z-30 w-28 min-h-[84px] p-2 bg-[#FF85B3] border-[3px] border-[#111111] shadow-[5px_5px_0px_#111111] transition-transform duration-200 ${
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

          {/* ODAMA-STYLE ANGLED MECHANICAL KEYCAP DECK (3 Big Physical Keys) */}
          <div className="w-[95%] bg-[#CBD2DF] border-x-[4px] border-b-[4px] border-[#111111] rounded-b-2xl px-3 sm:px-6 pt-3 pb-4 shadow-[6px_6px_0px_#111111] sm:shadow-[10px_10px_0px_#111111]">
            <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-center">
              {/* Keycap 1: Cyan CH MODE */}
              <button
                type="button"
                onClick={handleChannelKey}
                aria-label="Cycle CRT monitor screen channel"
                className={`col-span-4 min-h-[48px] sm:min-h-[54px] bg-[#19B5FE] text-[#111111] border-[3px] border-[#111111] rounded-xl font-pixel text-[10px] sm:text-xs font-bold uppercase hardware-keycap ${
                  pressedKey === 'ch' ? 'hardware-keycap-pressed' : ''
                }`}
              >
                CH MODE
              </button>

              {/* Keycap 2: Wide Yellow ENTER OS */}
              <button
                type="button"
                onClick={handleEnterPortalKey}
                aria-label="Enter the OS workspace inside the CRT screen"
                className={`col-span-4 min-h-[48px] sm:min-h-[54px] bg-[#FFD026] text-[#111111] border-[3px] border-[#111111] rounded-xl font-pixel text-[10px] sm:text-xs font-bold uppercase hardware-keycap ${
                  pressedKey === 'enter' ? 'hardware-keycap-pressed' : ''
                }`}
              >
                ENTER OS
              </button>

              {/* Keycap 3: Red CRT FX */}
              <button
                type="button"
                onClick={handleCrtFxKey}
                aria-label="Trigger CRT degauss magnetic shake and switch phosphor tint"
                className={`col-span-4 min-h-[48px] sm:min-h-[54px] bg-[#FF4D38] text-[#FFFFFF] border-[3px] border-[#111111] rounded-xl font-pixel text-[10px] sm:text-xs font-bold uppercase hardware-keycap ${
                  pressedKey === 'fx' ? 'hardware-keycap-pressed' : ''
                }`}
              >
                CRT FX
              </button>
            </div>
          </div>
        </div>

        {/* LAYER 4: Interactive Foreground Props (FIJI Bottle + Coca-Copy Soda Can) */}
        <div
          ref={layer4Ref}
          className="pointer-events-none absolute inset-x-0 bottom-[4%] mx-auto w-full max-w-[1200px] hidden lg:flex items-end justify-between px-8 z-30"
        >
          {/* Clickable FIJI Bottle */}
          <button
            type="button"
            ref={fijiPropRef}
            onClick={handleFijiClick}
            aria-label="Tilt water inside FIJI bottle prop"
            className="pointer-events-auto flex items-end gap-2 group transition-transform hover:-translate-y-1"
          >
            <div className="w-20 h-12 bg-[#1FD655] border-[3px] border-[#111111] rounded shadow-[4px_4px_0px_#111111] flex flex-col justify-center items-center p-1 -rotate-6">
              <span className="font-pixel text-[8px] font-bold bg-[#FFFFFF] px-1 border border-[#111111]">
                MINT.JS
              </span>
            </div>

            <svg viewBox="0 0 110 230" className="w-24 h-auto drop-shadow-[6px_6px_0px_#111111]">
              <rect x="36" y="6" width="38" height="18" rx="3" fill="#19B5FE" stroke="#111111" strokeWidth="3" />
              <path
                d="M28 24 H82 L96 55 V208 C96 216, 89 222, 80 222 H30 C21 222, 14 216, 14 208 V55 Z"
                fill="#DDF2FF"
                stroke="#111111"
                strokeWidth="3.5"
              />
              <g
                style={{
                  transform: `rotate(${waterTilt}deg)`,
                  transformOrigin: '55px 140px',
                  transition: 'transform 350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                <rect x="18" y="72" width="74" height="142" rx="6" fill="#89CFF0" />
              </g>
              <rect x="22" y="86" width="66" height="82" fill="#19B5FE" stroke="#111111" strokeWidth="2.5" />
              <text
                x="55"
                y="128"
                textAnchor="middle"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="1.2"
                fontFamily="Bungee, sans-serif"
                fontSize="22"
              >
                FIJI
              </text>
              <circle cx="70" cy="152" r="9" fill="#FF85B3" stroke="#111111" strokeWidth="2" />
              <circle cx="70" cy="152" r="3" fill="#FFD026" />
            </svg>
          </button>

          {/* Clickable Coca-Copy Soda Can with Fizz Bubbles */}
          <button
            type="button"
            ref={sodaPropRef}
            onClick={handleSodaClick}
            aria-label="Open Coca-Copy soda can prop for fizz effect"
            className="pointer-events-auto relative group transition-transform hover:-translate-y-1"
          >
            {sodaBubbles && (
              <div
                aria-hidden="true"
                className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-1.5"
              >
                <span className="w-2.5 h-2.5 bg-[#FFD026] border border-[#111111] rounded-xs animate-bounce" />
                <span className="w-3 h-3 bg-[#FFFFFF] border border-[#111111] rounded-xs animate-bounce" />
                <span className="w-2 h-2 bg-[#19B5FE] border border-[#111111] rounded-xs animate-bounce" />
              </div>
            )}
            <svg viewBox="0 0 120 200" className="w-24 h-auto drop-shadow-[6px_6px_0px_#111111]">
              <ellipse cx="60" cy="20" rx="42" ry="10" fill="#D5DBE6" stroke="#111111" strokeWidth="3" />
              <path
                d="M18 20 V174 C18 184, 36 192, 60 192 C84 192, 102 184, 102 174 V20 Z"
                fill="#FF4D38"
                stroke="#111111"
                strokeWidth="3.5"
              />
              <ellipse cx="60" cy="20" rx="42" ry="10" fill="#E2E6EE" stroke="#111111" strokeWidth="3" />
              <path d="M78 32 C66 75, 88 125, 74 182" stroke="#FFFFFF" strokeWidth="6" fill="none" />
              <text
                x="56"
                y="112"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Caveat, cursive"
                fontWeight="700"
                fontSize="28"
                transform="rotate(-82 56 112)"
              >
                Coca-Copy
              </text>
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
