import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { portfolioData } from './data/portfolioData';
import CustomCursor from './components/ui/CustomCursor';
import RetroTaskbar from './components/ui/RetroTaskbar';
import HeroDeskSection from './components/sections/HeroDeskSection';
import AboutSection from './components/sections/AboutSection';
import ProjectsSection from './components/sections/ProjectsSection';
import SkillsSection from './components/sections/SkillsSection';
import ExperienceSection from './components/sections/ExperienceSection';
import ContactSection from './components/sections/ContactSection';
import TravellingCompanion from './components/ui/TravellingCompanion';
import { soundEngine } from './utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [isBooted, setIsBooted] = useState(false);
  const [activeSection, setActiveSection] = useState('desk');
  const [requestedProject, setRequestedProject] = useState(null);
  const [sfxMuted, setSfxMuted] = useState(() => soundEngine.isMuted());
  const [ambientMotionPaused, setAmbientMotionPaused] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const lenisRef = useRef(null);
  const scrollVelocityRef = useRef(0);
  const mainContentRef = useRef(null);

  useEffect(() => {
    return soundEngine.subscribeSoundState((muted) => setSfxMuted(muted));
  }, []);

  // Initialize Lenis Smooth Scroll + Subtle Velocity Skew inside OS Viewport
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const skewSetter = mainContentRef.current
      ? gsap.quickTo(mainContentRef.current, 'skewY', {
          duration: 0.25,
          ease: 'power3.out',
        })
      : null;

    let resetTimeout;
    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      scrollVelocityRef.current = e.velocity || 0;
      if (skewSetter) {
        const clampedSkew = Math.max(-1.4, Math.min(1.4, (e.velocity || 0) * 0.05));
        skewSetter(clampedSkew);
        clearTimeout(resetTimeout);
        resetTimeout = setTimeout(() => {
          skewSetter(0);
          scrollVelocityRef.current = 0;
        }, 120);
      }
    });

    const update = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      clearTimeout(resetTimeout);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  // Track active section in 3-Act order for RetroTaskbar highlight
  useEffect(() => {
    const sectionIds = ['desk', 'about', 'projects', 'skills', 'experience', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.18 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavigate = (sectionId) => {
    setActiveSection(sectionId);

    if (sectionId === 'desk') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const targetEl = document.getElementById(sectionId);
    if (!targetEl) return;

    ScrollTrigger.refresh();
    const duration = sectionId === 'about' && activeSection === 'desk' ? 1.3 : 0.95;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl, { offset: 0, duration });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleInspectProject = (projectId) => {
    setRequestedProject({ id: projectId, seq: Date.now() });
    handleNavigate('projects');
  };

  return (
    <div className="min-h-screen bg-[#2074D4] text-[#111111] relative overflow-x-clip">
      <CustomCursor />

      <RetroTaskbar
        activeSection={activeSection}
        isBooted={isBooted}
        cvUrl={portfolioData.profile.cvUrl}
        availability={portfolioData.profile.availability}
        ambientMotionPaused={ambientMotionPaused}
        onToggleAmbientMotion={() => setAmbientMotionPaused((prev) => !prev)}
        onNavigate={handleNavigate}
      />

      <TravellingCompanion
        isBooted={isBooted}
        activeSection={activeSection}
        ambientMotionPaused={ambientMotionPaused}
        onToggleAmbientMotion={() => setAmbientMotionPaused((prev) => !prev)}
      />

      <main id="main-content">
        {/* ACT 1: PHYSICAL STUDIO DESK & TACTILE CRT HARDWARE */}
        <HeroDeskSection
          profile={{
            ...portfolioData.profile,
            systemVersion: portfolioData.meta.systemVersion,
          }}
          projects={portfolioData.projects}
          isBooted={isBooted}
          sfxEnabled={!sfxMuted}
          onBootComplete={() => setIsBooted(true)}
          onNavigate={handleNavigate}
          ambientMotionPaused={ambientMotionPaused}
        />

        {/* ACT 2: INSIDE THE CRT OS WORKSPACE (Continuous Cobalt Blueprint OS) */}
        <div ref={mainContentRef} className="will-change-transform">
          <AboutSection
            profile={portfolioData.profile}
            scrollVelocityRef={scrollVelocityRef}
            onNavigate={handleNavigate}
            ambientMotionPaused={ambientMotionPaused}
          />

          <ProjectsSection
            projects={portfolioData.projects}
            scrollVelocityRef={scrollVelocityRef}
            requestedProject={requestedProject}
            ambientMotionPaused={ambientMotionPaused}
          />

          <SkillsSection
            capabilities={portfolioData.services}
            skills={portfolioData.skills}
            onInspectProject={handleInspectProject}
            ambientMotionPaused={ambientMotionPaused}
          />
        </div>

        {/* ACT 3A: EXITING SCREEN TO PHYSICAL STUDIO WALL (Corkboard, Medal Hanger & Lanyard) */}
        <ExperienceSection
          experience={portfolioData.experience}
          education={portfolioData.education}
          sfxEnabled={!sfxMuted}
          onNavigate={handleNavigate}
          onInspectProject={handleInspectProject}
          ambientMotionPaused={ambientMotionPaused}
        />
      </main>

      {/* ACT 3B: CLOSING STUDIO TRANSMISSION TERMINAL */}
      <ContactSection
        profile={portfolioData.profile}
        onRebootToTop={() => handleNavigate('desk')}
        ambientMotionPaused={ambientMotionPaused}
      />
    </div>
  );
}
