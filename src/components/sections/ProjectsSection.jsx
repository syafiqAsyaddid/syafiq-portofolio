import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconVhsTape,
  IconGlobe,
  IconCodeRepo,
  IconMonitor,
  IconMobile,
  IconCheck,
  IconReboot,
} from '../ui/RetroIcons';
import { OdometerValue } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

const folderEnvelopeVariants = {
  collapsed: {
    opacity: 0,
    rotateX: -45,
    scaleY: 0.4,
    y: -24,
    transformOrigin: 'top center',
  },
  unfolded: {
    opacity: 1,
    rotateX: 0,
    scaleY: 1,
    y: 0,
    transformOrigin: 'top center',
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    rotateX: 30,
    scaleY: 0.75,
    y: -14,
    transformOrigin: 'top center',
    transition: {
      duration: 0.2,
      ease: 'easeIn',
    },
  },
};

export default function ProjectsSection({
  projects,
  requestedProject = null,
  ambientMotionPaused = false,
}) {
  const sectionRef = useRef(null);
  const vhsRackRef = useRef(null);
  const miniTvRef = useRef(null);
  const vcrBridgeRef = useRef(null);
  const tapeRefs = useRef([]);
  const folderArticleRefs = useRef({});
  const isInView = useInViewport(sectionRef, 0.05);

  const [activeProjectId, setActiveProjectId] = useState(projects[0]?.id || 'project-01');
  const [deckStage, setDeckStage] = useState('loaded');
  const [unfoldCycle, setUnfoldCycle] = useState(0);
  const [showAllStacked, setShowAllStacked] = useState(false);
  const [vcrStaticWipe, setVcrStaticWipe] = useState(false);
  const [reelPaused, setReelPaused] = useState(false);
  const [vcrFrames, setVcrFrames] = useState(3240);

  const [hoveredProject, setHoveredProject] = useState(null);
  const [tapeOffsets, setTapeOffsets] = useState(() => projects.map(() => 0));
  const [viewModes, setViewModes] = useState(() =>
    projects.reduce((acc, p) => {
      acc[p.id] = 'desktop';
      return acc;
    }, {})
  );
  const [previewScrolls, setPreviewScrolls] = useState(() =>
    projects.reduce((acc, p) => {
      acc[p.id] = false;
      return acc;
    }, {})
  );
  const [leftTabMap, setLeftTabMap] = useState(() =>
    projects.reduce((acc, p) => {
      acc[p.id] = 'overview';
      return acc;
    }, {})
  );
  const [activeFeatureIdxMap, setActiveFeatureIdxMap] = useState(() =>
    projects.reduce((acc, p) => {
      acc[p.id] = 0;
      return acc;
    }, {})
  );
  const [stackedTops, setStackedTops] = useState({});

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];
  const activeIndex = projects.findIndex((p) => p.id === activeProject.id);

  // Live ticking VCR timecode when section is in view and not paused
  const isReelSpinning = isInView && !ambientMotionPaused && !reelPaused;
  useEffect(() => {
    if (!isReelSpinning) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(() => {
      setVcrFrames((f) => (f + 6) % 216000);
    }, 250);
    return () => clearInterval(timer);
  }, [isReelSpinning]);

  const formatTimecode = (totalFrames) => {
    const mins = Math.floor(totalFrames / 1440) % 60;
    const secs = Math.floor(totalFrames / 24) % 60;
    const frames = totalFrames % 24;
    return `PLAY 00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
  };

  // Compute viewport-clamped stickyTop for every card in STACK ALL mode so cards NEVER clip
  const recalcStackedTops = useCallback(() => {
    if (!showAllStacked || typeof window === 'undefined') return;
    const viewportH = window.innerHeight;
    const taskbarBuffer = 74;
    const availableH = viewportH - taskbarBuffer;

    const nextTops = {};
    projects.forEach((proj, idx) => {
      const el = folderArticleRefs.current[proj.id];
      const desiredTop = 10 + idx * 10;
      if (!el) {
        nextTops[proj.id] = desiredTop;
        return;
      }
      const cardH = el.offsetHeight;
      if (cardH > availableH) {
        nextTops[proj.id] = Math.min(desiredTop, availableH - cardH - 12);
      } else {
        nextTops[proj.id] = desiredTop;
      }
    });
    setStackedTops(nextTops);
  }, [showAllStacked, projects]);

  useEffect(() => {
    if (!showAllStacked) return;
    const rafId = requestAnimationFrame(recalcStackedTops);
    window.addEventListener('resize', recalcStackedTops);

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(recalcStackedTops);
      Object.values(folderArticleRefs.current).forEach((el) => {
        if (el) ro.observe(el);
      });
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', recalcStackedTops);
      ro?.disconnect();
    };
  }, [showAllStacked, recalcStackedTops, leftTabMap, viewModes]);

  // Floating Mini-CRT Follower using gsap.quickTo
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarse || !miniTvRef.current) return;

    const xTo = gsap.quickTo(miniTvRef.current, 'x', { duration: 0.35, ease: 'back.out(1.5)' });
    const yTo = gsap.quickTo(miniTvRef.current, 'y', { duration: 0.35, ease: 'back.out(1.5)' });

    const handleRackMove = (e) => {
      xTo(e.clientX + 26);
      yTo(e.clientY - 70);

      if (window.innerWidth < 768) {
        setTapeOffsets(projects.map(() => 0));
        return;
      }

      const nextOffsets = tapeRefs.current.map((tapeEl) => {
        if (!tapeEl) return 0;
        const rect = tapeEl.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const dist = Math.abs(e.clientY - centerY);
        if (dist < 42) return 24;
        if (dist < 105) return 12;
        if (dist < 165) return 5;
        return 0;
      });
      setTapeOffsets(nextOffsets);
    };

    const rackEl = vhsRackRef.current;
    if (rackEl) {
      rackEl.addEventListener('mousemove', handleRackMove, { passive: true });
    }
    return () => {
      if (rackEl) {
        rackEl.removeEventListener('mousemove', handleRackMove);
      }
    };
  }, [projects]);

  const handleResetWave = () => {
    setHoveredProject(null);
    setTapeOffsets(projects.map(() => 0));
  };

  const loadTapeIntoVcrDeck = (projectId, shouldScrollToDeck = true) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setShowAllStacked(false);
    soundEngine.playVhsLoad();

    setVcrStaticWipe(true);
    setTimeout(() => setVcrStaticWipe(false), 260);

    if (shouldScrollToDeck && vcrBridgeRef.current) {
      vcrBridgeRef.current.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }

    if (prefersReduced) {
      setActiveProjectId(projectId);
      setDeckStage('loaded');
      setUnfoldCycle((c) => c + 1);
      return;
    }

    setDeckStage('inserting');
    setActiveProjectId(projectId);

    setTimeout(() => {
      setDeckStage('unfolding');
      setUnfoldCycle((c) => c + 1);
    }, 260);

    setTimeout(() => {
      setDeckStage('loaded');
    }, 800);
  };

  const handleFolderTabClick = (tabProjectId, isStackedMode) => {
    if (isStackedMode) {
      soundEngine.playUiTick();
      const targetEl = folderArticleRefs.current[tabProjectId];
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    loadTapeIntoVcrDeck(tabProjectId, false);
  };

  const handleStepTape = (direction) => {
    const nextIdx = (activeIndex + direction + projects.length) % projects.length;
    loadTapeIntoVcrDeck(projects[nextIdx].id, false);
  };

  useEffect(() => {
    if (requestedProject?.id && projects.some((p) => p.id === requestedProject.id)) {
      loadTapeIntoVcrDeck(requestedProject.id, false);
    }
  }, [requestedProject?.seq]);

  const renderFolderCaseStudy = (project, index, isAccordionMode = true) => {
    const currentView = viewModes[project.id] || 'desktop';
    const isAutoScrolled = previewScrolls[project.id] || false;
    const leftTab = leftTabMap[project.id] || 'overview';
    const activeFeatureIdx = activeFeatureIdxMap[project.id] || 0;
    const activeScreenshot =
      currentView === 'mobile' && project.mobileImage
        ? project.mobileImage
        : project.desktopImage;

    const computedTop = isAccordionMode
      ? undefined
      : stackedTops[project.id] ?? 10 + index * 10;

    return (
      <article
        key={isAccordionMode ? `${project.id}-${unfoldCycle}` : project.id}
        id={project.id}
        ref={(el) => {
          folderArticleRefs.current[project.id] = el;
        }}
        style={
          !isAccordionMode
            ? { top: `${computedTop}px`, zIndex: 10 + index }
            : undefined
        }
        aria-label={`Project ${project.tabCode}: ${project.title}`}
        className={isAccordionMode ? 'relative z-10' : 'sticky'}
      >
        {/* FOLDER TOP TABS BAR */}
        <div className="flex items-end justify-between gap-2 overflow-x-auto no-scrollbar pr-2">
          <div className="flex items-end gap-1">
            {projects.map((tabProj) => {
              const isCurrent = tabProj.id === project.id;
              return (
                <button
                  key={tabProj.id}
                  type="button"
                  onClick={() => handleFolderTabClick(tabProj.id, !isAccordionMode)}
                  aria-label={`Select Project ${tabProj.tabCode}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  style={{
                    backgroundColor: isCurrent ? project.folderTabColor : '#C7CFDE',
                  }}
                  className={`px-3 sm:px-4 py-2 min-h-[42px] rounded-t-xl border-t-[3px] border-x-[3px] border-[#111111] font-mono-code text-[11px] sm:text-xs font-bold transition-transform shrink-0 ${
                    isCurrent
                      ? 'text-[#111111] translate-y-[3px] z-20'
                      : 'text-[#111111]/80 hover:bg-[#FFD026]'
                  }`}
                >
                  {tabProj.tabCode}
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 pb-1.5 shrink-0">
            <span className="px-3 py-1 bg-[#FFFFFF] border-2 border-[#111111] rounded-md font-mono-code text-[11px] font-bold">
              FILE // {project.tabCode}
            </span>
          </div>
        </div>

        {/* SOLID HIGH-CONTRAST SILVER-SLATE FOLDER JACKET */}
        <motion.div
          variants={isAccordionMode ? folderEnvelopeVariants : undefined}
          initial={isAccordionMode ? 'collapsed' : false}
          animate={isAccordionMode ? 'unfolded' : undefined}
          exit={isAccordionMode ? 'exit' : undefined}
          style={{ perspective: 1400 }}
          className="relative bg-[#D5DBE6] border-[4px] border-[#111111] rounded-b-3xl rounded-tr-3xl shadow-[6px_6px_0px_#111111] sm:shadow-[10px_10px_0px_#111111] overflow-hidden origin-top"
        >
          {/* Colored Binder Top Strip */}
          <div
            style={{ backgroundColor: project.folderTabColor }}
            className="h-3.5 border-b-[3px] border-[#111111] w-full"
            aria-hidden="true"
          />

          {/* VCR Static Tracking Wipe Overlay */}
          {vcrStaticWipe && isAccordionMode && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 vcr-static-bars"
            />
          )}

          {/* 12-COLUMN CASE FILE LAYOUT */}
          <div className="p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            {/* LEFT 6 COLS: Identity + Verified Metrics + Overview/Deliverables Switcher */}
            <div className="lg:col-span-6 bg-[#FFFFFF] border-[3px] border-[#111111] rounded-2xl overflow-hidden shadow-[4px_4px_0px_#111111] flex flex-col justify-between min-w-0">
              <div className="h-2.5 bg-[#FFD026] border-b-[2.5px] border-[#111111]" />

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                {/* Inline Header: App Logo + Title + Clean Status Badge */}
                <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-14 h-14 grid grid-cols-2 grid-rows-2 border-[2.5px] border-[#111111] rounded-xl overflow-hidden shadow-[2px_2px_0px_#111111] shrink-0">
                      <div
                        style={{ backgroundColor: project.logoColors[0] }}
                        className="flex items-center justify-center font-bungee text-sm text-[#FFFFFF] border-r border-b border-[#111111]"
                      >
                        {project.logoText[0]}
                      </div>
                      <div
                        style={{ backgroundColor: project.logoColors[1] }}
                        className="flex items-center justify-center border-b border-[#111111]"
                      >
                        <IconGlobe className="w-3.5 h-3.5" />
                      </div>
                      <div
                        style={{ backgroundColor: project.logoColors[2] }}
                        className="flex items-center justify-center border-r border-[#111111]"
                      >
                        <IconMonitor className="w-3.5 h-3.5" />
                      </div>
                      <div
                        style={{ backgroundColor: project.logoColors[3] }}
                        className="flex items-center justify-center font-bungee text-sm text-[#111111]"
                      >
                        {project.logoText[1]}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-heading text-lg sm:text-2xl font-extrabold text-[#111111] leading-tight">
                        {project.title}
                      </h3>
                      <div className="font-mono-code text-[11px] font-bold text-[#1246B5] mt-0.5">
                        {project.categoryYear}
                      </div>
                    </div>
                  </div>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playUiTick()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1FD655] border-2 border-[#111111] rounded-md font-mono-code text-[10px] font-bold text-[#111111] shrink-0 hover:bg-[#FFD026]"
                    >
                      <span className="w-2 h-2 rounded-xs bg-[#111111]" aria-hidden="true" />
                      <span>LIVE SITE</span>
                    </a>
                  ) : (
                    <span className="inline-block px-2.5 py-1 bg-[#EEF2F7] border-2 border-[#111111] rounded-md font-mono-code text-[10px] font-bold text-[#1246B5] shrink-0">
                      PRIVATE BUILD
                    </span>
                  )}
                </div>

                {/* Tech Stack Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 bg-[#FFD026] border-[1.5px] border-[#111111] rounded font-mono-code text-[11px] font-bold text-[#111111]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Ruled Telemetry Strip (Readable wrapping on mobile, zero ellipsis clipping) */}
                {project.metrics && project.metrics.length > 0 && (
                  <div className="border-2 border-[#111111] rounded-xl bg-[#EEF2F7] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-x divide-y lg:divide-y-0 divide-[#111111]/20 overflow-hidden">
                    {project.metrics.map((metric) => (
                      <div key={metric.label} className="px-2.5 py-2 min-w-0">
                        <div className="font-heading text-xs sm:text-sm font-extrabold text-[#111111] leading-tight">
                          <OdometerValue value={metric.value} />
                        </div>
                        <div className="font-mono-code text-[10px] font-bold text-[#111111]/80 mt-0.5 leading-tight break-words">
                          {metric.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Overview / Deliverables Tab Bar */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-[#111111] pb-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiTick();
                        setLeftTabMap((prev) => ({ ...prev, [project.id]: 'overview' }));
                      }}
                      aria-pressed={leftTab === 'overview'}
                      className={`px-3 py-1.5 min-h-[38px] border-2 border-[#111111] rounded-md font-mono-code text-[11px] font-bold uppercase ${
                        leftTab === 'overview'
                          ? 'bg-[#FFD026] text-[#111111]'
                          : 'bg-[#EEF2F7] text-[#111111] hover:bg-[#E2E6EE]'
                      }`}
                    >
                      OVERVIEW &amp; LINKS
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiTick();
                        setLeftTabMap((prev) => ({ ...prev, [project.id]: 'deliverables' }));
                      }}
                      aria-pressed={leftTab === 'deliverables'}
                      className={`px-3 py-1.5 min-h-[38px] border-2 border-[#111111] rounded-md font-mono-code text-[11px] font-bold uppercase ${
                        leftTab === 'deliverables'
                          ? 'bg-[#1FD655] text-[#111111]'
                          : 'bg-[#EEF2F7] text-[#111111] hover:bg-[#E2E6EE]'
                      }`}
                    >
                      DELIVERABLES ({project.deliverables?.length || 0})
                    </button>
                  </div>

                  {leftTab === 'overview' ? (
                    <div className="space-y-3">
                      <p className="text-xs sm:text-sm text-[#111111] leading-relaxed font-medium">
                        {project.challengeSolution}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => soundEngine.playUiTick()}
                            className="brutalist-btn inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded-lg font-mono-code text-xs font-bold uppercase"
                          >
                            <IconGlobe className="w-3.5 h-3.5" />
                            <span>VISIT LIVE SITE</span>
                          </a>
                        )}

                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => soundEngine.playUiTick()}
                            className={`brutalist-btn inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] border-2 border-[#111111] rounded-lg font-mono-code text-xs font-bold uppercase ${
                              project.liveUrl
                                ? 'bg-[#EEF2F7] text-[#111111]'
                                : 'bg-[#FFD026] text-[#111111]'
                            }`}
                          >
                            <IconCodeRepo className="w-3.5 h-3.5" />
                            <span>{project.liveUrl ? 'GITHUB REPO' : 'VIEW ON GITHUB'}</span>
                          </a>
                        )}

                        {!project.liveUrl && !project.repoUrl && (
                          <span className="px-3 py-2 bg-[#EEF2F7] border-2 border-[#111111] rounded-lg font-mono-code text-[11px] font-bold text-[#111111]">
                            {project.roleContext?.organization} ({project.roleContext?.period})
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <ul className="bg-[#EEF2F7] border-2 border-[#111111] rounded-xl divide-y-2 divide-[#111111]/15">
                      {(project.deliverables || []).map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 px-3 py-2 text-xs font-semibold text-[#111111] leading-snug"
                        >
                          <IconCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT 6 COLS: Interactive Browser Preview */}
            <div className="lg:col-span-6 bg-[#FFFFFF] border-[3px] border-[#111111] rounded-2xl overflow-hidden shadow-[4px_4px_0px_#111111] flex flex-col justify-between min-w-0">
              <div className="bg-[#E2E6EE] border-b-[3px] border-[#111111] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#FF4D38] border border-[#111111] shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#FFD026] border border-[#111111] shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#1FD655] border border-[#111111] shrink-0" />
                  <span className="ml-1 px-2 py-0.5 bg-[#FFFFFF] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold truncate max-w-[160px] sm:max-w-[230px]">
                    {project.previewUrlLabel || project.liveUrl}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiTick();
                      setViewModes((prev) => ({ ...prev, [project.id]: 'desktop' }));
                    }}
                    aria-pressed={currentView === 'desktop'}
                    className={`inline-flex items-center gap-1 px-2 py-1 min-h-[36px] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold uppercase ${
                      currentView === 'desktop'
                        ? 'bg-[#FFD026] text-[#111111]'
                        : 'bg-[#FFFFFF] text-[#111111]'
                    }`}
                  >
                    <IconMonitor className="w-3 h-3" />
                    <span>Desktop</span>
                  </button>

                  {project.mobileImage && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiTick();
                        setViewModes((prev) => ({ ...prev, [project.id]: 'mobile' }));
                      }}
                      aria-pressed={currentView === 'mobile'}
                      className={`inline-flex items-center gap-1 px-2 py-1 min-h-[36px] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold uppercase ${
                        currentView === 'mobile'
                          ? 'bg-[#FFD026] text-[#111111]'
                          : 'bg-[#FFFFFF] text-[#111111]'
                      }`}
                    >
                      <IconMobile className="w-3 h-3" />
                      <span>Mobile</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiTick();
                      setPreviewScrolls((prev) => ({
                        ...prev,
                        [project.id]: !prev[project.id],
                      }));
                    }}
                    aria-pressed={isAutoScrolled}
                    className="px-2 py-1 min-h-[36px] bg-[#1FD655] text-[#111111] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold uppercase hover:bg-[#FFD026]"
                  >
                    {isAutoScrolled ? 'TOP VIEW' : 'SCROLL VIEW'}
                  </button>
                </div>
              </div>

              {/* Browser Stage */}
              <div className="p-3 sm:p-4 bg-[#14181F] flex-1 flex items-center justify-center">
                <div
                  className={`mx-auto bg-[#FFFFFF] border-[3px] border-[#111111] rounded-xl overflow-hidden transition-all duration-300 ${
                    currentView === 'mobile' ? 'w-[280px] max-w-full' : 'w-full'
                  }`}
                >
                  {activeScreenshot ? (
                    <div className="h-[240px] sm:h-[270px] overflow-y-auto relative bg-[#EEF2F7]">
                      <img
                        src={activeScreenshot}
                        alt={`${project.title} ${currentView} screenshot`}
                        loading="lazy"
                        className={`w-full h-auto block object-cover object-top transition-transform duration-1000 ease-in-out ${
                          isAutoScrolled ? '-translate-y-1/3' : 'translate-y-0'
                        }`}
                      />
                    </div>
                  ) : (
                    <div className="h-[240px] sm:h-[270px] overflow-y-auto p-3.5 space-y-3">
                      <div
                        className={`space-y-3 transition-transform duration-700 ease-in-out ${
                          isAutoScrolled ? '-translate-y-20' : 'translate-y-0'
                        }`}
                      >
                        <div
                          style={{ backgroundColor: project.spineBg }}
                          className="p-3.5 border-2 border-[#111111] rounded-xl shadow-[3px_3px_0px_#111111]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="px-2 py-0.5 bg-[#FFFFFF] border border-[#111111] font-mono-code text-[10px] font-bold">
                              {currentView.toUpperCase()} VIEWPORT
                            </span>
                            <span className="font-mono-code text-[10px] font-bold">
                              LIVE ARCHITECTURE
                            </span>
                          </div>
                          <h4 className="font-heading text-sm sm:text-base font-extrabold text-[#111111]">
                            {project.previewScreens.heroHeadline}
                          </h4>
                          <p className="font-sans text-xs text-[#111111] mt-1 font-medium">
                            {project.previewScreens.heroSub}
                          </p>
                        </div>

                        <div className="border-2 border-[#111111] rounded-xl overflow-hidden bg-[#EEF2F7]">
                          <div className="flex flex-wrap border-b-2 border-[#111111] bg-[#D5DBE6]">
                            {project.previewScreens.cards.map((c, cIdx) => (
                              <button
                                key={c.title}
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiTick();
                                  setActiveFeatureIdxMap((prev) => ({
                                    ...prev,
                                    [project.id]: cIdx,
                                  }));
                                }}
                                className={`flex-1 min-w-[85px] px-2 py-1.5 text-[10px] font-mono-code font-bold border-r border-[#111111] last:border-r-0 ${
                                  activeFeatureIdx === cIdx
                                    ? 'bg-[#FFD026] text-[#111111]'
                                    : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E2E6EE]'
                                }`}
                              >
                                {c.title.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                          {project.previewScreens.cards[activeFeatureIdx] && (
                            <div
                              style={{
                                backgroundColor:
                                  project.previewScreens.cards[activeFeatureIdx].bg,
                              }}
                              className="p-3"
                            >
                              <div className="font-heading text-xs sm:text-sm font-extrabold text-[#111111]">
                                {project.previewScreens.cards[activeFeatureIdx].title}
                              </div>
                              <div className="font-mono-code text-[11px] font-bold text-[#111111] mt-0.5">
                                {project.previewScreens.cards[activeFeatureIdx].tag}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Compact Highlight Strip (Never truncates mid-metric on mobile) */}
              <div
                style={{ backgroundColor: project.highlight.mascotColor }}
                className="border-t-[3px] border-[#111111] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-mono-code text-xs font-bold text-[#111111] leading-snug break-words">
                    {project.highlight.title}
                  </div>
                  <div className="font-mono-code text-[10px] font-bold text-[#111111]/85 leading-snug break-words">
                    {project.highlight.badgeText}
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-[#FFFFFF] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold shrink-0">
                  VERIFIED
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </article>
    );
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-vhs-heading"
      className="relative bg-blueprint-grid border-b-[4px] border-[#111111] py-16 sm:py-24 px-3 sm:px-8 overflow-x-clip"
    >
      {/* Floating Mini-CRT Hover Preview */}
      <div
        ref={miniTvRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 w-[260px] transition-opacity duration-200 hidden md:block ${
          hoveredProject ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {hoveredProject && (
          <div className="bg-[#E2E6EE] border-[3px] border-[#111111] rounded-2xl p-2.5 shadow-[8px_8px_0px_#111111]">
            <div className="flex items-center justify-between text-[10px] font-mono-code font-bold text-[#111111] mb-1.5 px-1">
              <span>MINI-CRT // {hoveredProject.tabCode}</span>
              <span className="px-1.5 py-0.5 bg-[#1FD655] border border-[#111111]">
                PREVIEW
              </span>
            </div>
            <div className="relative aspect-[16/10] bg-[#1246B5] border-2 border-[#111111] rounded-lg p-2.5 text-[#FFFFFF] flex flex-col justify-between overflow-hidden">
              <div className="crt-scanlines pointer-events-none absolute inset-0" />
              <div className="relative z-10 flex items-center justify-between">
                <span
                  style={{ backgroundColor: hoveredProject.spineBg }}
                  className="px-1.5 py-0.5 border border-[#111111] font-mono-code text-[10px] font-bold text-[#111111]"
                >
                  {hoveredProject.number}
                </span>
                <span className="font-mono-code text-[10px] text-[#FFD026]">
                  {hoveredProject.techStack.slice(0, 2).join(' / ')}
                </span>
              </div>
              <div className="relative z-10 my-auto">
                <div className="font-heading text-xs font-extrabold leading-snug text-[#FFFFFF]">
                  {hoveredProject.title}
                </div>
                <p className="font-mono-code text-[10px] text-[#E2E6EE] mt-1 line-clamp-2">
                  {hoveredProject.previewScreens.heroHeadline}
                </p>
              </div>
              <div className="relative z-10 text-[10px] font-mono-code font-bold text-[#FFD026]">
                CLICK TO LOAD CASE STUDY
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-[1280px] mx-auto space-y-8 sm:space-y-10">
        {/* Section Title Banner on Continuous Blueprint Grid */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="inline-flex items-center gap-3 px-4 sm:px-5 py-3 bg-[#FFD026] border-[3px] border-[#111111] rounded-xl shadow-[5px_5px_0px_#111111] self-start">
            <IconVhsTape className="w-5 h-5 shrink-0" />
            <h2
              id="projects-vhs-heading"
              className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight"
            >
              Selected Web Projects (6 Shipped Builds)
            </h2>
          </div>
          <p className="font-mono-code text-xs font-bold text-[#111111] bg-[#E2E6EE] px-3.5 py-2 rounded-lg border-2 border-[#111111] self-start sm:self-auto">
            MEDIA_ARCHIVE.EXE // SELECT ANY BUILD TO INSPECT
          </p>
        </div>

        {/* VHS ARCHIVE RACK FRAMED INSIDE A RETRO OS WINDOW (Seamless Blueprint Continuity) */}
        <div
          ref={vhsRackRef}
          onMouseLeave={handleResetWave}
          className="bg-[#D5DBE6] border-[4px] border-[#111111] rounded-2xl shadow-[6px_6px_0px_#111111] sm:shadow-[10px_10px_0px_#111111] overflow-hidden"
        >
          {/* Classic Cobalt OS Titlebar */}
          <div className="bg-[#1246B5] text-[#FFFFFF] border-b-[3px] border-[#111111] px-4 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <IconVhsTape className="w-4 h-4 shrink-0" />
              <span className="font-mono-code text-xs sm:text-sm font-bold tracking-wide truncate">
                C:\PROJECTS\MEDIA_ARCHIVE.EXE
              </span>
            </div>
            <span className="px-2 py-0.5 bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold shrink-0">
              {projects.length} TAPES READY
            </span>
          </div>

          <div className="bg-[#1B2028] p-3.5 sm:p-6">
            <div className="flex flex-col gap-3">
              {projects.map((project, idx) => {
                const isLoadedInDeck = project.id === activeProjectId;
                const waveX = tapeOffsets[idx] || 0;

                return (
                  <button
                    key={project.id}
                    ref={(el) => {
                      tapeRefs.current[idx] = el;
                    }}
                    type="button"
                    data-cursor="vhs"
                    data-cursor-label={`[ LOAD ${project.tabCode} ]`}
                    onMouseEnter={() => setHoveredProject(project)}
                    onFocus={() => setHoveredProject(project)}
                    onClick={() => loadTapeIntoVcrDeck(project.id, true)}
                    style={{
                      transform: `translate3d(${
                        isLoadedInDeck ? Math.max(waveX, 0) : waveX
                      }px, 0, 0)`,
                    }}
                    className={`group relative w-full min-h-[72px] sm:min-h-[82px] border-[3px] rounded-xl p-2 sm:p-2.5 shadow-[4px_4px_0px_#000000] transition-all duration-200 ease-out flex items-center justify-between gap-2 sm:gap-3 text-left ${
                      isLoadedInDeck
                        ? 'bg-[#252D3A] border-[#1FD655] ring-2 ring-[#1FD655]'
                        : 'bg-[#14181F] border-[#111111] hover:border-[#FFD026]'
                    }`}
                  >
                    <div className="hidden sm:flex flex-col items-center justify-center w-11 h-full border-r-2 border-[#FFFFFF]/15 pr-2 shrink-0">
                      <span className="font-mono-code text-[10px] font-bold text-[#E2E6EE] [writing-mode:vertical-rl] rotate-180">
                        {isLoadedInDeck ? 'ACTIVE' : 'BUILD'}
                      </span>
                    </div>

                    <div
                      style={{ backgroundColor: project.spineBg }}
                      className="flex-1 min-w-0 min-h-[54px] border-[2.5px] border-[#111111] rounded-lg px-3 sm:px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <span
                          style={{ backgroundColor: project.spineAccent }}
                          className="px-2 py-1 border-2 border-[#111111] rounded font-mono-code text-xs sm:text-sm font-bold text-[#111111] shrink-0"
                        >
                          {project.number}
                        </span>
                        <div className="min-w-0">
                          <div className="font-heading text-sm sm:text-lg font-extrabold text-[#111111] leading-snug line-clamp-2 sm:line-clamp-1">
                            {project.title}
                          </div>
                          <div className="font-mono-code text-[10px] sm:text-xs font-bold text-[#111111]/85 leading-snug break-words">
                            {project.categoryYear}
                          </div>
                        </div>
                      </div>

                      <div className="hidden md:flex items-center gap-1.5 shrink-0">
                        {project.techStack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 bg-[#FFFFFF] border border-[#111111] rounded font-mono-code text-[10px] font-bold text-[#111111]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-1 shrink-0" aria-hidden="true">
                      {isLoadedInDeck ? (
                        <span className="px-2 py-1 bg-[#1FD655] text-[#111111] border-2 border-[#111111] rounded font-mono-code text-[10px] font-bold">
                          LOADED
                        </span>
                      ) : (
                        <span className="font-mono-code text-[11px] font-bold text-[#FFD026] pr-1">
                          LOAD
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* VCR DECK READER + INTERACTIVE CASE STUDY FOLDER */}
        <div ref={vcrBridgeRef} className="scroll-mt-6 space-y-7">
          <div className="bg-[#D5DBE6] border-[4px] border-[#111111] rounded-2xl p-4 sm:p-5 shadow-[6px_6px_0px_#111111] sm:shadow-[10px_10px_0px_#111111]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-3 bg-[#14181F] text-[#1FD655] border-[3px] border-[#111111] rounded-xl p-3 font-mono-code text-xs space-y-1">
                <div className="flex items-center justify-between gap-2 text-[10px] text-[#FFD026]">
                  <span>{formatTimecode(vcrFrames)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiTick();
                      setReelPaused((p) => !p);
                    }}
                    className="px-2 py-0.5 bg-[#FFFFFF] text-[#111111] border border-[#111111] rounded font-mono-code text-[9px] font-bold shrink-0"
                  >
                    {reelPaused ? 'PLAY REEL' : 'PAUSE REEL'}
                  </button>
                </div>
                <div className="font-mono-code text-xs sm:text-sm font-bold text-[#1FD655] truncate">
                  {deckStage === 'inserting'
                    ? `INSERTING ${activeProject.tabCode}...`
                    : deckStage === 'unfolding'
                    ? `UNFOLDING ${activeProject.tabCode}...`
                    : `${activeProject.tabCode} // READY`}
                </div>
                <div className="text-[10px] text-[#E2E6EE]">
                  {showAllStacked
                    ? 'MODE: ALL FOLDERS STACKED'
                    : 'MODE: SINGLE CASE READER'}
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#1B2028] border-[3px] border-[#111111] rounded-xl p-2.5 relative overflow-hidden">
                <div className="text-[10px] font-mono-code font-bold text-[#E2E6EE]/85 mb-1 flex items-center justify-between gap-2 px-1">
                  <span>CASSETTE READER</span>
                  <span>LOADED: {activeProject.tabCode}</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeProject.id}-${unfoldCycle}`}
                    initial={{ y: -40, scale: 0.94, opacity: 0 }}
                    animate={{ y: 0, scale: 1, opacity: 1 }}
                    exit={{ y: 28, scale: 0.94, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    style={{ backgroundColor: activeProject.spineBg }}
                    className="border-[2.5px] border-[#111111] rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: activeProject.spineAccent }}
                        className="px-2 py-0.5 border-2 border-[#111111] rounded font-mono-code text-xs font-bold text-[#111111] shrink-0"
                      >
                        {activeProject.number}
                      </span>
                      <span className="font-heading text-xs sm:text-sm font-extrabold text-[#111111] leading-snug line-clamp-1">
                        {activeProject.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                      {[0, 1].map((reelIdx) => (
                        <span
                          key={reelIdx}
                          style={{
                            animationDuration: deckStage !== 'loaded' ? '0.6s' : '3.2s',
                          }}
                          className={`w-6 h-6 rounded-full bg-[#14181F] border-2 border-[#FFFFFF] flex items-center justify-center relative ${
                            isReelSpinning || deckStage !== 'loaded' ? 'animate-spin' : ''
                          }`}
                        >
                          <span className="w-2 h-2 rounded-full bg-[#FFD026]" />
                          <span className="absolute top-0.5 w-0.5 h-1.5 bg-[#FFFFFF]" />
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="lg:col-span-4 flex flex-wrap items-center justify-start lg:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleStepTape(-1)}
                  aria-label="Load previous project"
                  className="brutalist-btn px-3 py-2 min-h-[44px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded-xl font-mono-code text-xs font-bold uppercase"
                >
                  PREV
                </button>

                <button
                  type="button"
                  onClick={() => handleStepTape(1)}
                  aria-label="Load next project"
                  className="brutalist-btn px-3 py-2 min-h-[44px] bg-[#FFD026] text-[#111111] border-2 border-[#111111] rounded-xl font-mono-code text-xs font-bold uppercase"
                >
                  NEXT
                </button>

                <button
                  type="button"
                  onClick={() => loadTapeIntoVcrDeck(activeProject.id, false)}
                  aria-label="Replay folder unfold animation"
                  className="brutalist-btn inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] bg-[#1FD655] text-[#111111] border-2 border-[#111111] rounded-xl font-mono-code text-xs font-bold uppercase"
                >
                  <IconReboot className="w-3.5 h-3.5" />
                  <span>UNFOLD</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiTick();
                    setShowAllStacked((prev) => !prev);
                  }}
                  aria-pressed={showAllStacked}
                  className="brutalist-btn px-3 py-2 min-h-[44px] bg-[#FF85B3] text-[#111111] border-2 border-[#111111] rounded-xl font-mono-code text-xs font-bold uppercase"
                >
                  {showAllStacked ? 'DECK VIEW' : 'STACK ALL'}
                </button>
              </div>
            </div>
          </div>

          {!showAllStacked ? (
            <AnimatePresence mode="wait">
              {renderFolderCaseStudy(activeProject, activeIndex, true)}
            </AnimatePresence>
          ) : (
            <div className="space-y-10 sm:space-y-14">
              {projects.map((project, idx) =>
                renderFolderCaseStudy(project, idx, false)
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
