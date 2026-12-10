import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import MedalHanger from '../MedalHanger';
import LanyardIPB from '../LanyardIPB';
import {
  IconTimeline,
  IconVhsTape,
  IconCheck,
  IconMagnifier,
  IconReboot,
} from '../ui/RetroIcons';
import { HandwrittenText } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

const STRING_CONNECTIONS = [
  { id: 'conn-1', from: 'exp-1', to: 'edu-1', label: "D'Cool SEO & Analytics to IPB Software Eng." },
  { id: 'conn-2', from: 'exp-1', to: 'exp-2', label: "D'Cool Live Web to Ekasari 100/100 SEO" },
  { id: 'conn-3', from: 'exp-2', to: 'exp-3', label: 'PHP CMS Automation to Laravel School GIS' },
  { id: 'conn-4', from: 'exp-3', to: 'exp-5', label: 'Regional GIS Build to Schoter Portal (500+ Visitors)' },
  { id: 'conn-6', from: 'exp-3', to: 'edu-3', label: 'BNSP Certification to Laravel Production' },
  { id: 'conn-7', from: 'edu-1', to: 'exp-5', label: 'BSI Inspirasi Awardee to Kesmah BEM KM' },
  { id: 'conn-9', from: 'exp-5', to: 'exp-6', label: 'BEM KM Welfare to 11 Campus Committees' },
  { id: 'conn-10', from: 'edu-1', to: 'edu-2', label: 'SMKS Telkom TKJ to IPB University D4' },
  { id: 'conn-11', from: 'edu-2', to: 'edu-3', label: 'High School to BNSP & Dicoding Certs' },
  { id: 'conn-12', from: 'edu-2', to: 'edu-4', label: 'Bandung 2022 to Taekwondo Provincial Medals' },
  { id: 'conn-13', from: 'edu-4', to: 'exp-6', label: 'Martial Arts Discipline to PATRIOT Leadership' },
];

const BOARD_LAYOUT_META = {
  'exp-1': { pinColor: '#FF4D38', tilt: 'lg:-rotate-2', offset: 'lg:mt-0' },
  'exp-2': { pinColor: '#1FD655', tilt: 'lg:rotate-1', offset: 'lg:mt-4' },
  'edu-1': { pinColor: '#FF85B3', tilt: 'lg:-rotate-1', offset: 'lg:mt-1' },
  'edu-3': { pinColor: '#19B5FE', tilt: 'lg:rotate-2', offset: 'lg:mt-5' },
  'exp-3': { pinColor: '#19B5FE', tilt: 'lg:rotate-2', offset: 'lg:mt-2' },
  'exp-5': { pinColor: '#FF85B3', tilt: 'lg:rotate-1', offset: 'lg:mt-3' },
  'edu-2': { pinColor: '#FFD026', tilt: 'lg:-rotate-1', offset: 'lg:mt-1' },
  'exp-6': { pinColor: '#FF7A1A', tilt: 'lg:-rotate-2', offset: 'lg:mt-1' },
  'edu-4': { pinColor: '#1FD655', tilt: 'lg:rotate-2', offset: 'lg:mt-2' },
};

const CLUE_STICKY_NOTES = [
  { id: 'clue-1', text: '100/100 SEO!', bg: '#FFD026', posClass: 'hidden xl:block bottom-5 right-[26%] -rotate-3' },
  { id: 'clue-2', text: '40 DISTRICTS', bg: '#1FD655', posClass: 'hidden xl:block bottom-6 right-[5%] rotate-4' },
  { id: 'clue-3', text: 'GPA 3.16 / 4.00', bg: '#FF85B3', posClass: 'hidden xl:block bottom-20 right-[14%] -rotate-2' },
];

function sampleBezierPoint(x0, y0, cx, cy, x1, y1, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  };
}

export default function ExperienceSection({
  experience = [],
  education = [],
  sfxEnabled = true,
  onNavigate,
  onInspectProject,
  ambientMotionPaused = false,
}) {
  const sectionRef = useRef(null);
  const boardRef = useRef(null);
  const boardZoomLayerRef = useRef(null);
  const loupeRef = useRef(null);
  const travelerBeadRef = useRef(null);
  const isInView = useInViewport(sectionRef, 0.06);
  const cardRefs = useRef({});
  const pinRefs = useRef({});

  const shadowPathRefs = useRef({});
  const mainPathRefs = useRef({});
  const knotCircleRefs = useRef({});
  const pinGroupRefs = useRef({});

  const stringPhysicsRef = useRef(
    STRING_CONNECTIONS.reduce((acc, conn) => {
      acc[conn.id] = { ox: 0, oy: 0, vx: 0, vy: 0, touched: 0 };
      return acc;
    }, {})
  );

  const mouseTrackerRef = useRef({
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
  });

  const allItems = useMemo(() => {
    const mapById = {};
    experience.forEach((item) => {
      mapById[item.id] = {
        ...item,
        category: 'work',
        ...(BOARD_LAYOUT_META[item.id] || { pinColor: '#FF4D38', tilt: 'lg:-rotate-1', offset: '' }),
      };
    });
    education.forEach((item) => {
      mapById[item.id] = {
        ...item,
        category: 'education',
        ...(BOARD_LAYOUT_META[item.id] || { pinColor: '#19B5FE', tilt: 'lg:rotate-1', offset: '' }),
      };
    });

    const orderedIds = ['exp-1', 'exp-2', 'edu-1', 'edu-3', 'exp-3', 'exp-5', 'edu-2', 'exp-6', 'edu-4'];
    return orderedIds.map((id) => mapById[id]).filter(Boolean);
  }, [experience, education]);

  const [activeFilter, setActiveFilter] = useState('all');
  const [hoveredId, setHoveredId] = useState(null);
  const [zoomedId, setZoomedId] = useState(null);
  const [boardHoverActive, setBoardHoverActive] = useState(false);
  const [pluckedConnLabel, setPluckedConnLabel] = useState('');

  const focusId = zoomedId || hoveredId || 'exp-1';
  const focusIdRef = useRef(focusId);
  focusIdRef.current = focusId;
  const zoomedIdRef = useRef(zoomedId);
  zoomedIdRef.current = zoomedId;
  const isInViewRef = useRef(isInView);
  isInViewRef.current = isInView;
  const pausedRef = useRef(ambientMotionPaused);
  pausedRef.current = ambientMotionPaused;

  const visibleItems = allItems.filter((item) =>
    activeFilter === 'all' ? true : item.category === activeFilter
  );

  const zoomedItem = allItems.find((item) => item.id === zoomedId) || null;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && zoomedIdRef.current) {
        soundEngine.playLoupeFocus(false);
        setZoomedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // GSAP Camera Pan & Zoom toward clicked pin on desktop (>= 768px)
  useEffect(() => {
    const zoomLayer = boardZoomLayerRef.current;
    const boardEl = boardRef.current;
    if (!zoomLayer || !boardEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!zoomedId || window.innerWidth < 768) {
      gsap.to(zoomLayer, {
        scale: 1,
        x: 0,
        y: 0,
        duration: prefersReduced ? 0.01 : 0.48,
        ease: 'power3.out',
      });
      return;
    }

    const cardEl = cardRefs.current[zoomedId];
    if (!cardEl) return;

    const boardRect = boardEl.getBoundingClientRect();
    const cardRect = cardEl.getBoundingClientRect();
    const currentScale = gsap.getProperty(zoomLayer, 'scale') || 1;
    const currentX = gsap.getProperty(zoomLayer, 'x') || 0;
    const currentY = gsap.getProperty(zoomLayer, 'y') || 0;

    const boardCenterX = boardRect.left + boardRect.width / 2;
    const boardCenterY = boardRect.top + boardRect.height / 2;
    const cardCenterX = cardRect.left + cardRect.width / 2;
    const cardCenterY = cardRect.top + cardRect.height / 2;

    const rawOffsetX = (cardCenterX - boardCenterX - currentX) / currentScale;
    const rawOffsetY = (cardCenterY - boardCenterY - currentY) / currentScale;

    const targetScale = 1.72;
    const targetX = Math.max(-boardRect.width * 0.4, Math.min(boardRect.width * 0.4, -rawOffsetX * targetScale));
    const targetY = Math.max(-boardRect.height * 0.4, Math.min(boardRect.height * 0.4, -rawOffsetY * targetScale));

    gsap.to(zoomLayer, {
      scale: targetScale,
      x: targetX,
      y: targetY,
      duration: prefersReduced ? 0.01 : 0.55,
      ease: 'expo.out',
    });
  }, [zoomedId]);

  // 60fps Elastic Red Cord Physics + Push-Pin Overlay Tracking
  useEffect(() => {
    let rafId;
    let ambientTime = 0;
    let lastTime = performance.now();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateFrame = (now) => {
      const dt = Math.min(0.05, ((now || performance.now()) - lastTime) / 1000);
      lastTime = now || performance.now();
      const ambientActive = !prefersReduced && !pausedRef.current && isInViewRef.current;

      if (ambientActive) {
        ambientTime += dt;
      }

      const zoomLayer = boardZoomLayerRef.current;
      if (zoomLayer && isInViewRef.current) {
        const layerRect = zoomLayer.getBoundingClientRect();
        const scale = Math.max(0.5, layerRect.width / Math.max(1, zoomLayer.offsetWidth));
        const coords = {};

        Object.entries(pinRefs.current).forEach(([id, pinEl]) => {
          if (!pinEl) return;
          const r = pinEl.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) return;
          coords[id] = {
            x: (r.left - layerRect.left + r.width / 2) / scale,
            y: (r.top - layerRect.top + r.height / 2) / scale,
          };
        });

        Object.entries(pinGroupRefs.current).forEach(([id, groupEl]) => {
          if (!groupEl) return;
          const c = coords[id];
          if (!c) {
            groupEl.style.display = 'none';
            return;
          }
          groupEl.style.display = 'block';
          groupEl.setAttribute('transform', `translate(${c.x.toFixed(1)}, ${c.y.toFixed(1)})`);
        });

        const mouse = mouseTrackerRef.current;
        const currentFocus = focusIdRef.current;

        STRING_CONNECTIONS.forEach((conn) => {
          const shadowEl = shadowPathRefs.current[conn.id];
          const mainEl = mainPathRefs.current[conn.id];
          const knotEl = knotCircleRefs.current[conn.id];
          const start = coords[conn.from];
          const end = coords[conn.to];

          if (!shadowEl || !mainEl || !start || !end) {
            if (shadowEl) shadowEl.style.display = 'none';
            if (mainEl) mainEl.style.display = 'none';
            if (knotEl) knotEl.style.display = 'none';
            return;
          }

          shadowEl.style.display = 'block';
          mainEl.style.display = 'block';

          const dist = Math.hypot(end.x - start.x, end.y - start.y);
          const sag = Math.min(46, Math.max(18, dist * 0.14));
          const baseCx = (start.x + end.x) / 2;
          const baseCy = (start.y + end.y) / 2 + sag;

          const phys = stringPhysicsRef.current[conn.id];

          if (!prefersReduced && mouse.active && !zoomedIdRef.current) {
            let minDist = 9999;
            for (let s = 1; s <= 7; s++) {
              const t = s / 8;
              const pt = sampleBezierPoint(
                start.x,
                start.y,
                baseCx + phys.ox,
                baseCy + phys.oy,
                end.x,
                end.y,
                t
              );
              const d = Math.hypot(mouse.x - pt.x, mouse.y - pt.y);
              if (d < minDist) minDist = d;
            }

            const touchRadius = 40;
            if (minDist < touchRadius) {
              const influence = (1 - minDist / touchRadius) * 0.85;
              phys.vx += mouse.vx * influence * 0.55;
              phys.vy += mouse.vy * influence * 0.55;
              phys.touched = 18;
              setPluckedConnLabel(conn.label);
              soundEngine.playStringPluck(Math.max(0.7, Math.min(1.45, 280 / Math.max(120, dist))));
            }
          }

          if (!prefersReduced) {
            const stiffness = 0.16;
            const damping = 0.83;
            const ax = -stiffness * phys.ox;
            const ay = -stiffness * phys.oy;
            phys.vx = (phys.vx + ax) * damping;
            phys.vy = (phys.vy + ay) * damping;
            phys.ox = Math.max(-80, Math.min(80, phys.ox + phys.vx));
            phys.oy = Math.max(-80, Math.min(80, phys.oy + phys.vy));
            if (phys.touched > 0) phys.touched -= 1;
          } else {
            phys.ox = 0;
            phys.oy = 0;
          }

          const finalCx = baseCx + phys.ox;
          const finalCy = baseCy + phys.oy;
          const pathD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${finalCx.toFixed(1)} ${finalCy.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;

          shadowEl.setAttribute('d', pathD);
          mainEl.setAttribute('d', pathD);

          const isHighlighted =
            conn.from === currentFocus ||
            conn.to === currentFocus ||
            phys.touched > 0;

          shadowEl.setAttribute('stroke-width', isHighlighted ? '6.5' : '4.8');
          mainEl.setAttribute('stroke', isHighlighted ? '#FFD026' : '#FF4D38');
          mainEl.setAttribute('stroke-width', isHighlighted ? '3.8' : '2.6');

          if (knotEl) {
            if (isHighlighted) {
              const midCurve = sampleBezierPoint(start.x, start.y, finalCx, finalCy, end.x, end.y, 0.5);
              knotEl.style.display = 'block';
              knotEl.setAttribute('cx', midCurve.x.toFixed(1));
              knotEl.setAttribute('cy', midCurve.y.toFixed(1));
            } else {
              knotEl.style.display = 'none';
            }
          }
        });

        mouse.vx *= 0.6;
        mouse.vy *= 0.6;

        if (travelerBeadRef.current) {
          if (ambientActive && !zoomedIdRef.current) {
            const totalCycle = STRING_CONNECTIONS.length;
            const rawPos = (ambientTime * 0.42) % totalCycle;
            const connIdx = Math.floor(rawPos);
            const t = rawPos - connIdx;
            const conn = STRING_CONNECTIONS[connIdx];
            const start = conn ? coords[conn.from] : null;
            const end = conn ? coords[conn.to] : null;

            if (start && end) {
              const dist = Math.hypot(end.x - start.x, end.y - start.y);
              const sag = Math.min(46, Math.max(18, dist * 0.14));
              const phys = stringPhysicsRef.current[conn.id];
              const pt = sampleBezierPoint(
                start.x,
                start.y,
                (start.x + end.x) / 2 + phys.ox,
                (start.y + end.y) / 2 + sag + phys.oy,
                end.x,
                end.y,
                t
              );
              travelerBeadRef.current.style.display = 'block';
              travelerBeadRef.current.setAttribute('cx', pt.x.toFixed(1));
              travelerBeadRef.current.setAttribute('cy', pt.y.toFixed(1));
            } else {
              travelerBeadRef.current.style.display = 'none';
            }
          } else {
            travelerBeadRef.current.style.display = 'none';
          }
        }
      }

      rafId = requestAnimationFrame(updateFrame);
    };

    rafId = requestAnimationFrame(updateFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // 60fps Detective Magnifying Glass Loupe Follower
  const loupePosSetters = useRef({ xTo: null, yTo: null });
  useEffect(() => {
    if (!loupeRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    loupePosSetters.current = {
      xTo: gsap.quickTo(loupeRef.current, 'x', { duration: 0.1, ease: 'power3.out' }),
      yTo: gsap.quickTo(loupeRef.current, 'y', { duration: 0.1, ease: 'power3.out' }),
    };
  }, []);

  const handleBoardMouseMove = (e) => {
    const boardEl = boardRef.current;
    if (!boardEl) return;
    const rect = boardEl.getBoundingClientRect();
    const nextX = e.clientX - rect.left;
    const nextY = e.clientY - rect.top;

    const tracker = mouseTrackerRef.current;
    if (tracker.active) {
      tracker.vx = Math.max(-28, Math.min(28, nextX - tracker.x));
      tracker.vy = Math.max(-28, Math.min(28, nextY - tracker.y));
    }
    tracker.x = nextX;
    tracker.y = nextY;
    tracker.active = true;

    if (!window.matchMedia('(pointer: coarse)').matches) {
      setBoardHoverActive(true);
      loupePosSetters.current.xTo?.(nextX);
      loupePosSetters.current.yTo?.(nextY);
    }
  };

  const handleBoardMouseLeave = () => {
    mouseTrackerRef.current.active = false;
    mouseTrackerRef.current.vx = 0;
    mouseTrackerRef.current.vy = 0;
    setBoardHoverActive(false);
    setHoveredId(null);
  };

  const pluckStringsForCard = (cardId) => {
    STRING_CONNECTIONS.forEach((conn, idx) => {
      if (conn.from === cardId || conn.to === cardId) {
        const phys = stringPhysicsRef.current[conn.id];
        if (phys) {
          phys.vx += (idx % 2 === 0 ? 1 : -1) * 14;
          phys.vy += 10;
          phys.touched = 24;
        }
      }
    });
  };

  const handleInspectCard = (id) => {
    soundEngine.playLoupeFocus(true);
    pluckStringsForCard(id);
    setZoomedId(id);
  };

  const handleZoomOut = () => {
    soundEngine.playLoupeFocus(false);
    setZoomedId(null);
  };

  const handleStepFocusPin = (direction) => {
    if (visibleItems.length === 0) return;
    const currIdx = visibleItems.findIndex((i) => i.id === (zoomedId || focusId));
    const nextIdx = (currIdx + direction + visibleItems.length) % visibleItems.length;
    const nextItem = visibleItems[nextIdx];
    soundEngine.playLoupeFocus(true);
    pluckStringsForCard(nextItem.id);
    setZoomedId(nextItem.id);
  };

  const activeConnectionLabels = STRING_CONNECTIONS.filter(
    (conn) => conn.from === focusId || conn.to === focusId
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="experience-heading"
      className="relative bg-[#EEF2F7] border-b-[4px] border-[#111111] overflow-x-clip"
    >
      {/* ACT 3 TRANSITION BRIDGE: Exiting the OS Screen onto the Physical Studio Wall */}
      <div className="bg-[#E2E6EE] border-b-[4px] border-[#111111] px-4 sm:px-8 py-3">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono-code text-xs font-bold text-[#111111]">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#FF7A1A] border border-[#111111]" aria-hidden="true" />
            <span>EXITING SCREEN // STUDIO WALL ARCHIVE</span>
          </div>
          <span className="font-mono-code text-[11px] font-bold text-[#1246B5]">
            CREDENTIALS, MEDALS &amp; CAREER PINBOARD
          </span>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-8">
        {/* Mobile & Tablet Interactive Studio Shelf (renders MedalHanger & LanyardIPB on screens < 1024px) */}
        <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-11 sm:gap-6 items-center justify-items-center bg-[#FFFFFF] border-[3px] border-[#111111] rounded-2xl p-5 pt-6 pb-6 shadow-[5px_5px_0px_#111111]">
          <div className="flex flex-col items-center gap-2 w-full">
            <span className="px-2.5 py-0.5 bg-[#FFD026] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold uppercase">
              TAEKWONDO MEDAL RACK (SWIPE / DRAG)
            </span>
            <MedalHanger
              sfxEnabled={sfxEnabled}
              className="w-full max-w-[330px]"
            />
          </div>

          <div className="flex flex-col items-center gap-2 w-full">
            <span className="px-2.5 py-0.5 bg-[#19B5FE] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold uppercase">
              IPB STUDENT LANYARD (SWIPE / TAP)
            </span>
            <LanyardIPB
              sfxEnabled={sfxEnabled}
              className="w-[170px]"
            />
          </div>
        </div>

        {/* Corkboard Header & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="inline-flex items-center gap-3 px-4 sm:px-5 py-3 bg-[#FFD026] border-[3px] border-[#111111] rounded-xl shadow-[5px_5px_0px_#111111] self-start">
            <IconTimeline className="w-5 h-5 shrink-0" />
            <h2
              id="experience-heading"
              className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight"
            >
              Experience &amp; Education
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Filter corkboard pins" className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: `All Pins (${allItems.length})` },
                { id: 'work', label: 'Work & Org' },
                { id: 'education', label: 'Edu & Awards' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiTick();
                    setZoomedId(null);
                    setActiveFilter(tab.id);
                  }}
                  aria-pressed={activeFilter === tab.id}
                  className={`px-3 py-2 min-h-[44px] border-2 border-[#111111] rounded-lg font-mono-code text-[11px] font-bold uppercase shadow-[3px_3px_0px_#111111] ${
                    activeFilter === tab.id
                      ? 'bg-[#FFD026] text-[#111111]'
                      : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E2E6EE]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {zoomedItem ? (
              <button
                type="button"
                onClick={handleZoomOut}
                className="brutalist-btn inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] bg-[#FF4D38] text-[#FFFFFF] border-2 border-[#111111] rounded-lg font-mono-code text-[11px] font-bold uppercase"
              >
                <IconReboot className="w-3.5 h-3.5" />
                <span>ZOOM OUT BOARD</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStepFocusPin(1)}
                className="brutalist-btn inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] bg-[#19B5FE] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-[11px] font-bold uppercase"
              >
                <IconMagnifier className="w-3.5 h-3.5" />
                <span>INSPECT NEXT PIN</span>
              </button>
            )}
          </div>
        </div>

        {/* WALNUT WOOD FRAME + WARM CORKBOARD MOUNTED ON STUDIO WALL */}
        <div className="bg-[#5C3A1E] border-[4px] border-[#111111] rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-[6px_6px_0px_#111111] sm:shadow-[12px_12px_0px_#111111]">
          {/* Detective Status Strip */}
          <div className="bg-[#14181F] text-[#FFFFFF] border-[3px] border-[#111111] rounded-xl px-3.5 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <IconMagnifier className="w-4 h-4 shrink-0" />
              <span className="font-mono-code text-[11px] sm:text-xs font-bold text-[#FFD026]">
                <span className="sm:hidden">
                  {zoomedItem ? `FOCUS // ${zoomedItem.boardTitle}` : 'TAP ANY PIN TO INSPECT'}
                </span>
                <span className="hidden sm:inline">
                  {zoomedItem
                    ? `OPTICAL LENS FOCUS // ${zoomedItem.boardTitle}`
                    : 'HOVER WITH MAGNIFIER OR CLICK ANY PIN TO ZOOM IN'}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {pluckedConnLabel ? (
                <span className="px-2 py-0.5 bg-[#1FD655] text-[#111111] border border-[#111111] rounded font-mono-code text-[10px] font-bold">
                  CORD: {pluckedConnLabel}
                </span>
              ) : (
                activeConnectionLabels.slice(0, 1).map((conn) => (
                  <span
                    key={conn.id}
                    className="px-2 py-0.5 bg-[#FF4D38] text-[#FFFFFF] border border-[#FFFFFF] rounded font-mono-code text-[10px] font-bold"
                  >
                    LINK: {conn.label}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* INNER CORKBOARD VIEWPORT */}
          <div
            ref={boardRef}
            data-cursor="none"
            onMouseMove={handleBoardMouseMove}
            onMouseLeave={handleBoardMouseLeave}
            className={`relative bg-cork-board border-[3px] border-[#111111] rounded-xl p-4 sm:p-6 lg:p-8 overflow-hidden shadow-[inset_0_0_24px_rgba(17,17,17,0.35)] ${
              !zoomedItem && boardHoverActive ? 'md:cursor-none' : ''
            }`}
          >
            {/* Clue Sticky Notes */}
            {activeFilter === 'all' &&
              !zoomedItem &&
              CLUE_STICKY_NOTES.map((note) => (
                <div
                  key={note.id}
                  aria-hidden="true"
                  style={{ backgroundColor: note.bg }}
                  className={`pointer-events-none absolute z-10 px-2.5 py-1.5 border-2 border-[#111111] shadow-[3px_3px_0px_#111111] font-script text-lg font-bold text-[#111111] ${note.posClass}`}
                >
                  {note.text}
                </div>
              ))}

            {/* ZOOMABLE BOARD LAYER */}
            <div
              ref={boardZoomLayerRef}
              className="relative w-full will-change-transform origin-center"
            >
              <div
                className={`relative z-20 grid grid-cols-1 sm:grid-cols-2 ${
                  activeFilter === 'all' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                } gap-4 lg:gap-5 items-start`}
              >
                {visibleItems.map((item) => {
                  const isEducation = item.category === 'education';
                  const isHovered = hoveredId === item.id;
                  const isZoomedTarget = zoomedId === item.id;
                  const isDimmed = Boolean(zoomedId) && !isZoomedTarget;

                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        cardRefs.current[item.id] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId((curr) => (curr === item.id ? null : curr))}
                      onClick={() => handleInspectCard(item.id)}
                      aria-label={`Inspect ${item.boardTitle}: ${item.boardTagline}`}
                      className={`group relative text-left bg-[#FFFFFF] border-[3px] border-[#111111] rounded-xl overflow-hidden transition-all duration-200 focus-visible:ring-4 focus-visible:ring-[#FFD026] ${
                        item.tilt
                      } ${item.offset} ${
                        isZoomedTarget
                          ? 'z-30 rotate-0 scale-105 shadow-[8px_8px_0px_#111111] ring-4 ring-[#FFD026]'
                          : isHovered
                          ? 'z-30 rotate-0 scale-[1.06] shadow-[8px_8px_0px_#111111] ring-3 ring-[#FFD026]'
                          : isDimmed
                          ? 'opacity-35 shadow-[3px_3px_0px_#111111]'
                          : 'shadow-[5px_5px_0px_#111111] hover:z-30'
                      }`}
                    >
                      <span
                        ref={(el) => {
                          pinRefs.current[item.id] = el;
                        }}
                        aria-hidden="true"
                        style={{ backgroundColor: item.pinColor }}
                        className="absolute top-1.5 right-2 z-20 w-5 h-5 rounded-full border-2 border-[#111111] flex items-center justify-center"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF]" />
                      </span>

                      <div
                        className={`px-3 py-1.5 pr-9 border-b-[2.5px] border-[#111111] flex items-center justify-between gap-2 ${
                          isEducation ? 'bg-[#19B5FE]' : 'bg-[#FFD026]'
                        }`}
                      >
                        <span className="px-1.5 py-0.5 bg-[#111111] text-[#FFFFFF] font-mono-code text-[10px] font-bold">
                          {item.yearKey}
                        </span>
                        <span className="font-mono-code text-[10px] font-bold text-[#111111] uppercase">
                          {item.type}
                        </span>
                      </div>

                      <div className="p-3.5 space-y-1.5">
                        <h3 className="font-bungee text-sm sm:text-base text-[#111111] leading-tight tracking-wide">
                          {item.boardTitle}
                        </h3>
                        <p className="font-mono-code text-[11px] font-bold text-[#111111]/85 leading-snug">
                          {item.boardTagline}
                        </p>
                      </div>

                      <div className="bg-[#EEF2F7] border-t-2 border-[#111111] px-3 py-1.5 flex items-center justify-between font-mono-code text-[10px] font-bold text-[#1246B5]">
                        <span>ZOOM IN TO READ</span>
                        <IconMagnifier className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Elastic Red String Layer */}
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full z-10"
                aria-hidden="true"
              >
                {STRING_CONNECTIONS.map((conn) => (
                  <g key={conn.id}>
                    <path
                      ref={(el) => {
                        shadowPathRefs.current[conn.id] = el;
                      }}
                      fill="none"
                      stroke="#111111"
                      strokeWidth="4.8"
                      strokeLinecap="round"
                    />
                    <path
                      ref={(el) => {
                        mainPathRefs.current[conn.id] = el;
                      }}
                      fill="none"
                      stroke="#FF4D38"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <circle
                      ref={(el) => {
                        knotCircleRefs.current[conn.id] = el;
                      }}
                      r="5"
                      fill="#1FD655"
                      stroke="#111111"
                      strokeWidth="2"
                      style={{ display: 'none' }}
                    />
                  </g>
                ))}
              </svg>

              {/* Push-Pin Heads Overlay */}
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full z-30"
                aria-hidden="true"
              >
                {allItems.map((item) => (
                  <g
                    key={`cap-${item.id}`}
                    ref={(el) => {
                      pinGroupRefs.current[item.id] = el;
                    }}
                  >
                    <circle r="9" fill={item.pinColor} stroke="#111111" strokeWidth="2.2" />
                    <circle cx="-2" cy="-2" r="2.2" fill="#FFFFFF" />
                  </g>
                ))}
                <circle
                  ref={travelerBeadRef}
                  r="5.5"
                  fill="#FFD026"
                  stroke="#111111"
                  strokeWidth="2.2"
                  style={{ display: 'none' }}
                />
              </svg>
            </div>

            {/* CUSTOM DETECTIVE MAGNIFYING GLASS LOUPE */}
            <div
              ref={loupeRef}
              aria-hidden="true"
              className={`pointer-events-none hidden md:flex absolute top-0 left-0 z-40 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 ${
                boardHoverActive && !zoomedItem ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-[5px] border-[#111111] ring-3 ring-[#FFD026] bg-[#FFFFFF]/10 backdrop-brightness-110 shadow-[6px_6px_0px_rgba(17,17,17,0.45)] flex items-center justify-center overflow-hidden relative">
                  <div className="absolute -top-3 -left-3 w-12 h-24 bg-white/30 rotate-25" />
                  {hoveredId && (
                    <span className="relative z-10 px-1.5 py-0.5 bg-[#FFD026] border border-[#111111] rounded font-mono-code text-[9px] font-bold text-[#111111]">
                      CLICK
                    </span>
                  )}
                </div>
                <div className="absolute -bottom-6 -right-5 w-4 h-10 bg-[#111111] border-2 border-[#FFD026] rounded-full -rotate-45 shadow-[2px_2px_0px_#111111]" />
              </div>
            </div>

            {/* CRISP 1:1 CASE FILE INSPECTOR (Portaled to document.body) */}
            {zoomedItem &&
              typeof document !== 'undefined' &&
              createPortal(
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Detailed case file for ${zoomedItem.boardTitle}`}
                  onClick={handleZoomOut}
                  className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-[#111111]/65"
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-2xl bg-[#FFFFFF] border-[4px] border-[#111111] rounded-2xl shadow-[8px_8px_0px_#111111] overflow-hidden max-h-[84vh] flex flex-col"
                  >
                    <div
                      className={`border-b-[3px] border-[#111111] px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 ${
                        zoomedItem.category === 'education' ? 'bg-[#19B5FE]' : 'bg-[#FFD026]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <IconMagnifier className="w-4 h-4 shrink-0" />
                        <span className="font-mono-code text-xs font-bold text-[#111111] truncate">
                          FOCUS // {zoomedItem.boardTitle} ({zoomedItem.yearKey})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleZoomOut}
                        className="px-3 py-1.5 min-h-[38px] bg-[#FF4D38] text-[#FFFFFF] border-2 border-[#111111] rounded font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 hover:bg-[#111111]"
                      >
                        <span className="hidden sm:inline">ZOOM OUT (ESC)</span>
                        <span className="sm:hidden">CLOSE</span>
                      </button>
                    </div>

                    <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
                      <div>
                        <h3 className="font-heading text-lg sm:text-2xl font-extrabold text-[#111111] leading-snug">
                          {zoomedItem.category === 'education' ? zoomedItem.degree : zoomedItem.role}
                        </h3>
                        <p className="font-mono-code text-xs font-bold text-[#1246B5] mt-1 break-words">
                          {zoomedItem.category === 'education'
                            ? zoomedItem.institution
                            : zoomedItem.organization}{' '}
                          | {zoomedItem.period} | {zoomedItem.location}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-[#111111] leading-relaxed font-medium">
                        {zoomedItem.summary}
                      </p>

                      {zoomedItem.deliverables && zoomedItem.deliverables.length > 0 && (
                        <ul className="bg-[#EEF2F7] border-2 border-[#111111] rounded-xl divide-y-2 divide-[#111111]/15">
                          {zoomedItem.deliverables.map((point, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 px-3 py-2.5 text-xs font-bold text-[#111111]"
                            >
                              <IconCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span className="min-w-0 break-words">{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {zoomedItem.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 bg-[#E2E6EE] border-2 border-[#111111] rounded-md font-mono-code text-[11px] font-bold text-[#111111]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#D5DBE6] border-t-[3px] border-[#111111] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStepFocusPin(-1)}
                          className="brutalist-btn px-3 py-1.5 min-h-[40px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-[11px] font-bold uppercase"
                        >
                          PREV PIN
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepFocusPin(1)}
                          className="brutalist-btn px-3 py-1.5 min-h-[40px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-[11px] font-bold uppercase"
                        >
                          NEXT PIN
                        </button>
                      </div>

                      {zoomedItem.relatedProjectId && (
                        <a
                          href={`#${zoomedItem.relatedProjectId}`}
                          onClick={(e) => {
                            e.preventDefault();
                            soundEngine.playUiTick();
                            setZoomedId(null);
                            if (onInspectProject) {
                              onInspectProject(zoomedItem.relatedProjectId);
                            } else {
                              onNavigate?.('projects');
                            }
                          }}
                          className="brutalist-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[40px] bg-[#1FD655] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-[11px] font-bold uppercase"
                        >
                          <IconVhsTape className="w-3.5 h-3.5" />
                          <span>{zoomedItem.relatedProjectLabel || 'OPEN PROJECT'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>,
                document.body
              )}
          </div>
        </div>

        {/* Section Handwritten Sub-Note */}
        <div className="flex justify-end">
          <div className="font-script text-2xl sm:text-3xl font-bold text-[#1246B5]">
            <HandwrittenText text="Follow the red strings across every verified milestone." />
          </div>
        </div>
      </div>
    </section>
  );
}
