import React, { useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

const SECTION_CONTEXT = {
  desk: { badge: 'STUDIO', tip: 'CLICK MEDALS, LANYARD & CRT', accent: '#19B5FE' },
  about: { badge: 'ID SCAN', tip: 'SWITCH PHOTO BACKDROP', accent: '#FF85B3' },
  projects: { badge: 'ARCHIVE', tip: 'LOAD ANY PROJECT TAPE', accent: '#1FD655' },
  skills: { badge: 'STACK', tip: 'FILTER BY PROJECT STACK', accent: '#FFD026' },
  experience: { badge: 'WALL', tip: 'INSPECT BOARD PINS', accent: '#FFD026' },
  contact: { badge: 'TX', tip: 'SEND MESSAGE OR COPY EMAIL', accent: '#1FD655' },
};

const VISOR_FACES = ['^ _ ^', 'O _ O', '> _ <'];

export default function TravellingCompanion({
  isBooted = true,
  activeSection = 'desk',
  ambientMotionPaused = false,
  onToggleAmbientMotion,
}) {
  const [collapsed, setCollapsed] = useState(true);
  const [faceIdx, setFaceIdx] = useState(0);
  const [hopSpin, setHopSpin] = useState(false);

  if (!isBooted) return null;

  const ctx = SECTION_CONTEXT[activeSection] || SECTION_CONTEXT.desk;

  const handleCompanionClick = () => {
    soundEngine.playCompanionChirp();
    setFaceIdx((prev) => (prev + 1) % VISOR_FACES.length);
    setHopSpin(true);
    setTimeout(() => setHopSpin(false), 380);
  };

  if (collapsed) {
    return (
      <div className="hidden sm:block fixed bottom-[64px] right-4 z-40">
        <button
          type="button"
          onClick={() => {
            soundEngine.playCompanionChirp();
            setCollapsed(false);
          }}
          aria-label="Expand BIT-26 assistant badge"
          className="brutalist-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] bg-[#E2E6EE] text-[#111111] border-[2px] border-[#111111] rounded-lg font-mono-code text-[11px] font-bold hover:bg-[#FFD026]"
        >
          <span className="w-2 h-2 rounded-xs bg-[#1FD655] border border-[#111111]" aria-hidden="true" />
          <span>BIT-26</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="BIT-26 OS Companion"
      className="hidden sm:block fixed bottom-[64px] right-4 z-40 max-w-[260px]"
    >
      <div className="bg-[#E2E6EE] border-[3px] border-[#111111] rounded-xl p-2 shadow-[4px_4px_0px_#111111] flex items-center gap-2">
        {/* Clickable Drone Character */}
        <button
          type="button"
          onClick={handleCompanionClick}
          aria-label={`BIT-26 companion: ${ctx.tip}. Click to chirp.`}
          className={`relative shrink-0 flex flex-col items-center focus-visible:outline-none ${
            !ambientMotionPaused ? 'animate-drone-bob' : ''
          }`}
        >
          <div className="w-7 h-1.5 flex items-center justify-center mb-0.5" aria-hidden="true">
            <span
              className={`block w-7 h-1 bg-[#111111] rounded-full ${
                !ambientMotionPaused ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '0.45s' }}
            />
          </div>

          <div
            style={{
              transform: hopSpin ? 'translateY(-6px) rotate(12deg)' : 'translateY(0) rotate(0deg)',
              transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
            className="w-11 h-9 bg-[#FFFFFF] border-[2px] border-[#111111] rounded-lg p-1 flex flex-col justify-between"
          >
            <div className="w-full h-full bg-[#14181F] rounded-xs flex items-center justify-center font-mono-code text-[9px] font-bold text-[#1FD655]">
              {VISOR_FACES[faceIdx]}
            </div>
          </div>
        </button>

        {/* Contextual Tip + Collapse / Motion Controls */}
        <div className="min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-1.5">
            <span
              style={{ backgroundColor: ctx.accent }}
              className="px-1.5 py-0.5 border border-[#111111] rounded font-mono-code text-[9px] font-bold text-[#111111]"
            >
              BIT-26 // {ctx.badge}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiTick();
                setCollapsed(true);
              }}
              aria-label="Minimize BIT-26 companion"
              className="w-5 h-5 bg-[#FFFFFF] border border-[#111111] rounded font-mono-code text-[10px] font-bold text-[#111111] hover:bg-[#FF4D38] hover:text-[#FFFFFF]"
            >
              -
            </button>
          </div>

          <div className="font-mono-code text-[10px] font-bold text-[#111111] truncate max-w-[165px]">
            {ctx.tip}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiTick();
              onToggleAmbientMotion?.();
            }}
            aria-pressed={ambientMotionPaused}
            className={`w-full px-2 py-1 min-h-[26px] border-2 border-[#111111] rounded font-mono-code text-[9px] font-bold uppercase ${
              ambientMotionPaused
                ? 'bg-[#FFD026] text-[#111111]'
                : 'bg-[#14181F] text-[#1FD655] hover:bg-[#1246B5] hover:text-[#FFFFFF]'
            }`}
          >
            {ambientMotionPaused ? 'RESUME MOTION' : 'PAUSE MOTION'}
          </button>
        </div>
      </div>
    </aside>
  );
}
