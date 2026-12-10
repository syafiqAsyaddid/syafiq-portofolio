import React, { useEffect, useRef, useState } from 'react';
import {
  IconWindowFlag,
  IconMonitor,
  IconUserCard,
  IconControlSliders,
  IconVhsTape,
  IconTimeline,
  IconMail,
  IconReboot,
  IconSpeakerOn,
  IconSpeakerMute,
  IconDocument,
} from './RetroIcons';
import { soundEngine } from '../../utils/soundEngine';

const NAV_ITEMS = [
  { id: 'desk', label: 'Desk', href: '#desk', Icon: IconMonitor },
  { id: 'about', label: 'About', href: '#about', Icon: IconUserCard },
  { id: 'projects', label: 'Projects', href: '#projects', Icon: IconVhsTape },
  { id: 'skills', label: 'Skills', href: '#skills', Icon: IconControlSliders },
  { id: 'experience', label: 'Experience', href: '#experience', Icon: IconTimeline },
  { id: 'contact', label: 'Contact', href: '#contact', Icon: IconMail },
];

export default function RetroTaskbar({
  activeSection = 'desk',
  isBooted = true,
  cvUrl = '',
  availability = 'OPEN FOR INTERNSHIP',
  ambientMotionPaused = false,
  onToggleAmbientMotion,
  onNavigate,
}) {
  const [clock, setClock] = useState('');
  const [startOpen, setStartOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundEngine.isMuted());
  const menuRef = useRef(null);

  useEffect(() => {
    return soundEngine.subscribeSoundState((muted) => setIsMuted(muted));
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && startOpen) {
        setStartOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setStartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [startOpen]);

  return (
    <header
      className={`fixed bottom-0 left-0 right-0 z-50 transition-transform duration-500 ${
        isBooted ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <nav
        aria-label="Retro OS System Taskbar"
        ref={menuRef}
        className="relative bg-[#D5DBE6] border-t-[3px] border-[#111111] px-2 sm:px-4 py-1.5 shadow-[0_-4px_0px_#111111]"
      >
        {/* Start Menu Popup */}
        {startOpen && (
          <div
            role="dialog"
            aria-label="Start Menu"
            className="absolute bottom-full left-2 mb-2 w-[calc(100vw-1rem)] max-w-80 bg-[#D5DBE6] border-[3px] border-[#111111] shadow-[8px_8px_0px_#111111] flex overflow-hidden max-h-[75vh]"
          >
            <div className="w-9 bg-[#1246B5] text-[#FFFFFF] flex items-end justify-center py-3 border-r-[2px] border-[#111111] shrink-0">
              <span className="font-mono-code text-[11px] font-bold tracking-widest uppercase [writing-mode:vertical-rl] rotate-180">
                SYAFIQ_OS v26
              </span>
            </div>
            <div className="flex-1 p-2 space-y-1 overflow-y-auto">
              <div className="px-2 py-1 text-[11px] font-mono-code font-bold text-[#111111]/75 border-b border-[#111111]/20">
                NAVIGATION
              </div>
              {NAV_ITEMS.map(({ id, label, href, Icon }) => (
                <a
                  key={id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    soundEngine.playUiTick();
                    setStartOpen(false);
                    onNavigate(id);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-2 min-h-[42px] rounded text-xs font-heading font-bold text-[#111111] hover:bg-[#FFD026] border border-transparent hover:border-[#111111]"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </a>
              ))}

              <div className="border-t-2 border-[#111111] pt-1.5 mt-1.5 space-y-1">
                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      soundEngine.playUiTick();
                      setStartOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 min-h-[42px] rounded text-left text-xs font-heading font-bold text-[#111111] bg-[#FFFFFF] hover:bg-[#1FD655] border border-[#111111]"
                  >
                    <IconDocument className="w-4 h-4 shrink-0" />
                    <span>Open Resume / CV (Docs)</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiTick();
                    onToggleAmbientMotion?.();
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[42px] rounded text-left text-xs font-heading font-bold text-[#111111] hover:bg-[#FFD026] border border-transparent hover:border-[#111111]"
                >
                  <span>Ambient Motion</span>
                  <span className="font-mono-code text-[10px] px-1.5 py-0.5 bg-[#111111] text-[#FFFFFF] rounded">
                    {ambientMotionPaused ? 'PAUSED' : 'ON'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPortalDive();
                    setStartOpen(false);
                    onNavigate('desk');
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 min-h-[42px] rounded text-left text-xs font-heading font-bold text-[#111111] hover:bg-[#FF4D38] hover:text-[#FFFFFF] border border-transparent hover:border-[#111111]"
                >
                  <IconReboot className="w-4 h-4 shrink-0" />
                  <span>Reboot to Top Desk</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Start Button + Section Tabs */}
          <div className="flex-1 min-w-0 flex items-center gap-1 sm:gap-1.5 py-0.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiTick();
                setStartOpen((prev) => !prev);
              }}
              aria-expanded={startOpen}
              aria-haspopup="dialog"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[42px] font-mono-code text-[11px] sm:text-xs font-bold uppercase shrink-0 ${
                startOpen ? 'retro-bevel-active bg-[#FFD026]' : 'retro-bevel hover:bg-[#FFD026]'
              }`}
            >
              <IconWindowFlag className="w-4 h-4" />
              <span>Start</span>
            </button>

            <div className="h-6 w-[2px] bg-[#111111]/30 mx-0.5 shrink-0" aria-hidden="true" />

            {NAV_ITEMS.map(({ id, label, href, Icon }) => {
              const isActive = activeSection === id;
              const hideOnNarrowMobile = id === 'skills';
              return (
                <a
                  key={id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    soundEngine.playUiTick();
                    onNavigate(id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={label}
                  className={`${
                    hideOnNarrowMobile ? 'hidden sm:flex' : 'flex'
                  } items-center gap-1.5 px-2 sm:px-2.5 py-1.5 min-h-[42px] text-xs font-heading font-bold shrink-0 transition-colors ${
                    isActive
                      ? 'retro-bevel-active bg-[#FFD026] text-[#111111]'
                      : 'retro-bevel hover:bg-[#EEF2F7] text-[#111111]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden lg:inline">{label}</span>
                </a>
              );
            })}
          </div>

          {/* System Status Tray: Direct CV + Motion Toggle + Sound Toggle + Live Clock */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => soundEngine.playUiTick()}
                aria-label="Open Resume / CV"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 min-h-[42px] bg-[#FFD026] border-2 border-[#111111] font-mono-code text-[11px] font-bold text-[#111111] hover:bg-[#1FD655]"
              >
                <IconDocument className="w-3.5 h-3.5 shrink-0" />
                <span>CV</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiTick();
                onToggleAmbientMotion?.();
              }}
              aria-pressed={ambientMotionPaused}
              aria-label={ambientMotionPaused ? 'Resume ambient animations' : 'Pause ambient animations'}
              className={`hidden md:flex items-center gap-1 px-2.5 py-1.5 min-h-[42px] border-2 border-[#111111] font-mono-code text-[10px] font-bold uppercase ${
                ambientMotionPaused
                  ? 'bg-[#FFD026] text-[#111111]'
                  : 'bg-[#EEF2F7] text-[#111111] hover:bg-[#FFFFFF]'
              }`}
            >
              <span>{ambientMotionPaused ? 'MOTION OFF' : 'MOTION ON'}</span>
            </button>

            <button
              type="button"
              onClick={() => soundEngine.toggleMute()}
              aria-pressed={!isMuted}
              aria-label={isMuted ? 'Unmute system sound effects' : 'Mute system sound effects'}
              className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 min-h-[42px] border-2 border-[#111111] font-mono-code text-[10px] sm:text-[11px] font-bold text-[#111111] ${
                isMuted ? 'bg-[#EEF2F7]' : 'bg-[#19B5FE] hover:bg-[#FFD026]'
              }`}
            >
              {isMuted ? (
                <IconSpeakerMute className="w-4 h-4 shrink-0" />
              ) : (
                <IconSpeakerOn className="w-4 h-4 shrink-0" />
              )}
              <span className="hidden lg:inline">{isMuted ? 'SFX OFF' : 'SFX ON'}</span>
            </button>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                soundEngine.playUiTick();
                onNavigate('contact');
              }}
              className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 min-h-[42px] bg-[#1FD655] border-2 border-[#111111] text-[11px] font-mono-code font-bold text-[#111111] hover:bg-[#FFD026]"
            >
              <span>{availability}</span>
            </a>

            <div
              className="retro-bevel-active px-2 py-1.5 min-h-[42px] hidden sm:flex items-center bg-[#FFFFFF] font-mono-code text-[11px] font-bold text-[#111111]"
              aria-label={`System time ${clock}`}
            >
              {clock || '10:30 AM'}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
