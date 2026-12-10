import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { IconVhsTape, IconPalette, IconGlobe } from './RetroIcons';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const [cursorMode, setCursorMode] = useState('default');
  const [cursorLabel, setCursorLabel] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarse) return;

    const el = cursorRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.12, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.12, ease: 'power3.out' });

    const onMouseMove = (e) => {
      if (!isVisible) setIsVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target.closest('[data-cursor]');
      const mode = target ? target.getAttribute('data-cursor') : 'default';
      const label = target ? target.getAttribute('data-cursor-label') || '' : '';
      setCursorMode(mode);
      setCursorLabel(label);
    };

    const onMouseLeaveWindow = () => setIsVisible(false);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
    };
  }, [isVisible]);

  if (!isVisible || cursorMode === 'none') return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden" aria-hidden="true">
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
      >
        {cursorMode === 'default' ? (
          <div className="w-4 h-4 rounded-sm bg-[#FFD026] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center rotate-45">
            <div className="w-1 h-1 bg-[#111111]" />
          </div>
        ) : (
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border-2 border-[#111111] shadow-[4px_4px_0px_#111111] font-mono-code text-[10px] font-bold tracking-wider uppercase whitespace-nowrap translate-x-4 -translate-y-4 ${
              cursorMode === 'vhs'
                ? 'bg-[#FFD026] text-[#111111]'
                : cursorMode === 'hex'
                ? 'bg-[#1FD655] text-[#111111]'
                : 'bg-[#FF85B3] text-[#111111]'
            }`}
          >
            {cursorMode === 'vhs' && <IconVhsTape className="w-3.5 h-3.5" />}
            {cursorMode === 'hex' && <IconPalette className="w-3.5 h-3.5" />}
            {cursorMode === 'mockup' && <IconGlobe className="w-3.5 h-3.5" />}
            <span>
              {cursorLabel ||
                (cursorMode === 'vhs'
                  ? '[ LOAD PROJECT ]'
                  : cursorMode === 'hex'
                  ? '[ INSPECT ]'
                  : '[ OPEN SITE ]')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
