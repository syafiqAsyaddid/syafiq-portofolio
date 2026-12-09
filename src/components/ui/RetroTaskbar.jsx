import React, { useEffect, useRef, useState } from 'react';
import {
  IconWindowFlag,
  IconMonitor,
  IconUserCard,
  IconModules,
  IconControlSliders,
  IconVhsTape,
  IconTimeline,
  IconMail,
  IconReboot,
  IconSpeakerOn,
  IconSpeakerMute,
  IconCheck,
} from './RetroIcons';
import { soundEngine } from '../../utils/soundEngine';

const NAV_ITEMS = [
  { id: 'desk', label: 'Desk', href: '#desk', Icon: IconMonitor },
  { id: 'about', label: 'About', href: '#about', Icon: IconUserCard },
  { id: 'services', label: 'Services', href: '#services', Icon: IconModules },
  { id: 'skills', label: 'Skills', href: '#skills', Icon: IconControlSliders },
  { id: 'projects', label: 'Projects', href: '#projects', Icon: IconVhsTape },
  { id: 'experience', label: 'Experience', href: '#experience', Icon: IconTimeline },
  { id: 'contact', label: 'Contact', href: '#contact', Icon: IconMail },
];

export const SECRET_CATALOG = [
  { id: 'cartridge', label: 'Eject/Insert Monitor ROM Cartridge' },
  { id: 'crt_fx', label: 'Trigger Monitor CRT Degauss FX' },
  { id: 'soda_can', label: 'Pop Coca-Copy Soda Can' },
  { id: 'calendar', label: 'Flip Desk Wall Calendar Milestones' },
  { id: 'photo_bg', label: 'Switch Portrait Animated Backdrop' },
  { id: 'service_demo', label: 'Run Service Console Benchmark' },
  { id: 'cord_pluck', label: 'Pluck Detective Board Red Cord' },
];

export default function RetroTaskbar({
  activeSection = 'desk',
  isBooted = true,
  availability = 'OPEN FOR INTERNSHIP',
  unlockedSecrets = [],
  onNavigate,
  onOpenSpecsModal,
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
              <span className="font-pixel text-xs tracking-widest uppercase [writing-mode:vertical-rl] rotate-180">
                RETRO_OS v26
              </span>
            </div>
            <div className="flex-1 p-2 space-y-1 overflow-y-auto">
              <div className="px-2 py-1 text-[11px] font-mono-code font-bold text-[#111111]/75 border-b border-[#111111]/20">
                SYSTEM SHORTCUTS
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
                  <span>Open {label}</span>
                </a>
              ))}

              {/* Interactive Secrets Checklist */}
              <div className="border-t-2 border-[#111111] pt-2 mt-2">
                <div className="px-2 pb-1 flex items-center justify-between text-[10px] font-pixel font-bold text-[#1246B5]">
                  <span>INTERACTIVE SECRETS</span>
                  <span>
                    {unlockedSecrets.length}/{SECRET_CATALOG.length}
                  </span>
                </div>
                <ul className="space-y-1 px-1">
                  {SECRET_CATALOG.map((sec) => {
                    const found = unlockedSecrets.includes(sec.id);
                    return (
                      <li
                        key={sec.id}
                        className={`flex items-center gap-2 px-2 py-1 rounded text-[10px] font-mono-code font-bold ${
                          found ? 'bg-[#1FD655] text-[#111111]' : 'bg-[#EEF2F7] text-[#111111]/65'
                        }`}
                      >
                        {found ? (
                          <IconCheck className="w-3 h-3 shrink-0" />
                        ) : (
                          <span className="w-3 h-3 border border-[#111111] bg-[#FFFFFF] inline-block shrink-0" />
                        )}
                        <span className="truncate">{sec.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="border-t-2 border-[#111111] pt-1 mt-1 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiTick();
                    setStartOpen(false);
                    onOpenSpecsModal?.();
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 min-h-[42px] rounded text-left text-xs font-heading font-bold text-[#111111] hover:bg-[#1FD655] border border-transparent hover:border-[#111111]"
                >
                  <IconModules className="w-4 h-4 shrink-0" />
                  <span>System Architecture &amp; Rationale</span>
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
                  <span>Reboot to Top CRT</span>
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
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[42px] font-pixel text-[10px] sm:text-xs font-bold uppercase shrink-0 ${
                startOpen ? 'retro-bevel-active bg-[#FFD026]' : 'retro-bevel hover:bg-[#FFD026]'
              }`}
            >
              <IconWindowFlag className="w-4 h-4" />
              <span>Start</span>
            </button>

            <div className="h-6 w-[2px] bg-[#111111]/30 mx-0.5 shrink-0" aria-hidden="true" />

            {NAV_ITEMS.map(({ id, label, href, Icon }) => {
              const isActive = activeSection === id;
              const hideOnNarrowMobile = id === 'services' || id === 'skills';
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

          {/* System Status Tray: Secrets Counter + Sound Toggle + Live Clock */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiTick();
                setStartOpen(true);
              }}
              aria-label={`Interactive secrets found: ${unlockedSecrets.length} of ${SECRET_CATALOG.length}`}
              className="hidden sm:flex items-center gap-1.5 px-2 py-1.5 min-h-[42px] bg-[#FFD026] border-2 border-[#111111] text-[10px] font-pixel font-bold text-[#111111] hover:bg-[#1FD655]"
            >
              <span>SECRETS: {unlockedSecrets.length}/{SECRET_CATALOG.length}</span>
            </button>

            <button
              type="button"
              onClick={() => soundEngine.toggleMute()}
              aria-pressed={!isMuted}
              aria-label={isMuted ? 'Unmute system sound effects' : 'Mute system sound effects'}
              className={`flex items-center gap-1.5 px-2 py-1.5 min-h-[42px] border-2 border-[#111111] text-[10px] font-pixel font-bold text-[#111111] ${
                isMuted ? 'bg-[#EEF2F7]' : 'bg-[#19B5FE] hover:bg-[#FFD026]'
              }`}
            >
              {isMuted ? (
                <IconSpeakerMute className="w-4 h-4 shrink-0" />
              ) : (
                <IconSpeakerOn className="w-4 h-4 shrink-0" />
              )}
              <span className="hidden lg:inline">{isMuted ? 'MUTE' : 'SFX ON'}</span>
            </button>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                soundEngine.playUiTick();
                onNavigate('contact');
              }}
              className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 min-h-[42px] bg-[#EEF2F7] border-2 border-[#111111] text-[11px] font-mono-code font-bold text-[#111111] hover:bg-[#1FD655]"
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
