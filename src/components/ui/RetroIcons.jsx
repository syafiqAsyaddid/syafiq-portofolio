import React from 'react';

export function IconWindowFlag({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="7" height="7" fill="#FF4D38" stroke="#111111" strokeWidth="1.8" />
      <rect x="11" y="2" width="7" height="7" fill="#1FD655" stroke="#111111" strokeWidth="1.8" />
      <rect x="2" y="11" width="7" height="7" fill="#19B5FE" stroke="#111111" strokeWidth="1.8" />
      <rect x="11" y="11" width="7" height="7" fill="#FFD026" stroke="#111111" strokeWidth="1.8" />
    </svg>
  );
}

export function IconMonitor({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="3" width="16" height="11" rx="1.5" fill="#E2E6EE" stroke="#111111" strokeWidth="1.8" />
      <rect x="4.5" y="5" width="11" height="7" fill="#1246B5" stroke="#111111" strokeWidth="1.4" />
      <path d="M7 17H13M10 14V17" stroke="#111111" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

export function IconUserCard({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="3" width="16" height="14" rx="2" fill="#FF85B3" stroke="#111111" strokeWidth="1.8" />
      <circle cx="10" cy="8.5" r="2.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
      <path d="M5.5 15C6.3 12.8 8 12 10 12C12 12 13.7 12.8 14.5 15" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconModules({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="7" height="7" rx="1" fill="#FFD026" stroke="#111111" strokeWidth="1.8" />
      <rect x="11" y="2" width="7" height="7" rx="1" fill="#19B5FE" stroke="#111111" strokeWidth="1.8" />
      <rect x="2" y="11" width="16" height="7" rx="1" fill="#1FD655" stroke="#111111" strokeWidth="1.8" />
    </svg>
  );
}

export function IconControlSliders({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M4 4V16M10 4V16M16 4V16" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
      <rect x="2" y="6" width="4" height="3" fill="#FFD026" stroke="#111111" strokeWidth="1.5" />
      <rect x="8" y="11" width="4" height="3" fill="#FF4D38" stroke="#111111" strokeWidth="1.5" />
      <rect x="14" y="5" width="4" height="3" fill="#1FD655" stroke="#111111" strokeWidth="1.5" />
    </svg>
  );
}

export function IconVhsTape({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="1.5" y="4" width="17" height="12" rx="1.5" fill="#1B2028" stroke="#111111" strokeWidth="1.8" />
      <rect x="4" y="6.5" width="12" height="7" fill="#E2E6EE" stroke="#111111" strokeWidth="1.4" />
      <circle cx="7.2" cy="10" r="1.6" fill="#111111" />
      <circle cx="12.8" cy="10" r="1.6" fill="#111111" />
    </svg>
  );
}

export function IconTimeline({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="3" width="15" height="14" rx="1.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
      <rect x="2.5" y="3" width="15" height="4" fill="#FF4D38" stroke="#111111" strokeWidth="1.8" />
      <rect x="6" y="10" width="3" height="3" fill="#111111" />
      <rect x="11" y="10" width="3" height="3" fill="#FFD026" stroke="#111111" strokeWidth="1.2" />
    </svg>
  );
}

export function IconMail({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="4" width="16" height="12" rx="1.5" fill="#FFD026" stroke="#111111" strokeWidth="1.8" />
      <path d="M2.5 5L10 11L17.5 5" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function IconGlobe({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" fill="#19B5FE" stroke="#111111" strokeWidth="1.8" />
      <ellipse cx="10" cy="10" rx="3.5" ry="7.5" stroke="#111111" strokeWidth="1.6" />
      <path d="M3 10H17M4.2 6.5H15.8M4.2 13.5H15.8" stroke="#111111" strokeWidth="1.5" />
    </svg>
  );
}

export function IconCodeRepo({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="3" width="16" height="14" rx="2" fill="#E2E6EE" stroke="#111111" strokeWidth="1.8" />
      <path d="M7.5 7.5L4.5 10L7.5 12.5M12.5 7.5L15.5 10L12.5 12.5M10.8 6.5L9.2 13.5" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconCopy({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="6" width="11" height="11" rx="1.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
      <path d="M14 6V4.5C14 3.67 13.33 3 12.5 3H4.5C3.67 3 3 3.67 3 4.5V12.5C3 13.33 3.67 14 4.5 14H6" stroke="#111111" strokeWidth="1.8" />
    </svg>
  );
}

export function IconCheck({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="16" height="16" rx="2" fill="#1FD655" stroke="#111111" strokeWidth="1.8" />
      <path d="M5.5 10.2L8.5 13.2L14.5 6.8" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconMobile({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="2" width="10" height="16" rx="2" fill="#E2E6EE" stroke="#111111" strokeWidth="1.8" />
      <rect x="7" y="4.5" width="6" height="9.5" fill="#19B5FE" stroke="#111111" strokeWidth="1.3" />
      <circle cx="10" cy="16" r="1" fill="#111111" />
    </svg>
  );
}

export function IconReboot({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M16 10A6 6 0 1 1 14.2 5.7" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M15 2.5V6.5H11" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconDocument({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M4 2.5H12.5L16 6V17.5H4V2.5Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 2.5V6.5H16" stroke="#111111" strokeWidth="1.8" />
      <path d="M6.5 10H13.5M6.5 13H11.5" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconPalette({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="3" width="4" height="14" fill="#1FD655" stroke="#111111" strokeWidth="1.5" />
      <rect x="6" y="3" width="4" height="14" fill="#FFD026" stroke="#111111" strokeWidth="1.5" />
      <rect x="10" y="3" width="4" height="14" fill="#FF4D38" stroke="#111111" strokeWidth="1.5" />
      <rect x="14" y="3" width="4" height="14" fill="#19B5FE" stroke="#111111" strokeWidth="1.5" />
    </svg>
  );
}

export function IconSend({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M2.5 9.5L17.5 3L12.5 17.5L9 11.5L2.5 9.5Z" fill="#FFD026" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 11.5L17.5 3" stroke="#111111" strokeWidth="1.8" />
    </svg>
  );
}

export function IconSpeakerOn({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M3 8H6.5L11 4V16L6.5 12H3V8Z" fill="#FFD026" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M13.5 7C14.7 8.2 14.7 11.8 13.5 13M16 4.8C18.2 7.4 18.2 12.6 16 15.2" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconSpeakerMute({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M3 8H6.5L11 4V16L6.5 12H3V8Z" fill="#D5DBE6" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 7.5L18 12.5M18 7.5L14 12.5" stroke="#FF4D38" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IconMagnifier({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.5" fill="#19B5FE" fillOpacity="0.35" stroke="#111111" strokeWidth="2" />
      <path d="M12.7 12.7L17.2 17.2" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M6.2 6.8C6.8 6 7.8 5.6 8.8 5.7" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconKeycap({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="4" width="15" height="12" rx="2" fill="#D5DBE6" stroke="#111111" strokeWidth="1.8" />
      <rect x="4.5" y="5" width="11" height="7" rx="1" fill="#FFD026" stroke="#111111" strokeWidth="1.4" />
    </svg>
  );
}
