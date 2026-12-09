import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

const CIPHER_GLYPHS = '█▓▒░/#=+*';

// Decodes system labels from retro block glyphs when entering view or on triggerKey change
export function CipherText({
  text = '',
  className = '',
  as: Component = 'span',
  triggerKey = null,
  enableHover = true,
  ...rest
}) {
  const [display, setDisplay] = useState(text);
  const elRef = useRef(null);
  const hasPlayedOnce = useRef(false);
  const rafRef = useRef(null);

  const runDecode = () => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const start = performance.now();
    const duration = 420;
    const chars = text.split('');

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const lockedCount = Math.floor(progress * chars.length);

      const next = chars
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < lockedCount) return ch;
          return CIPHER_GLYPHS[(idx + Math.floor(progress * 18)) % CIPHER_GLYPHS.length];
        })
        .join('');

      setDisplay(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    setDisplay(text);
    const el = elRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayedOnce.current) {
            hasPlayedOnce.current = true;
            runDecode();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [text]);

  useEffect(() => {
    if (triggerKey !== null && triggerKey !== undefined) {
      runDecode();
    }
  }, [triggerKey]);

  return (
    <Component
      ref={elRef}
      aria-label={text}
      onMouseEnter={enableHover ? runDecode : undefined}
      className={className}
      {...rest}
    >
      <span aria-hidden="true">{display}</span>
    </Component>
  );
}

// Left-to-right marker ink-reveal for Caveat script titles
export function HandwrittenText({
  text = '',
  className = '',
  as: Component = 'span',
  ...rest
}) {
  const [revealed, setRevealed] = useState(false);
  const elRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return;
    }

    const el = elRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Component
      ref={elRef}
      aria-label={text}
      className={`relative inline-block ${className}`}
      {...rest}
    >
      <span
        aria-hidden="true"
        style={{
          clipPath: revealed ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
          transition: 'clip-path 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="inline-block"
      >
        {text}
      </span>
    </Component>
  );
}

// Interactive word-safe rubber letter pop for Bungee / Display headlines
export function RubberDisplayText({
  text = '',
  className = '',
  accentColor = '#FFD026',
  as: Component = 'span',
  ...rest
}) {
  const [activeKey, setActiveKey] = useState(null);
  const words = text.split(' ');

  return (
    <Component aria-label={text} className={className} {...rest}>
      <span aria-hidden="true" className="inline-flex flex-wrap justify-center gap-x-[0.28em]">
        {words.map((word, wIdx) => (
          <span key={`${word}-${wIdx}`} className="inline-flex whitespace-nowrap">
            {word.split('').map((char, cIdx) => {
              const key = `${wIdx}-${cIdx}`;
              const isPopped = activeKey === key;
              return (
                <span
                  key={key}
                  onMouseEnter={() => {
                    setActiveKey(key);
                    soundEngine.playUiTick();
                  }}
                  onMouseLeave={() => setActiveKey(null)}
                  onClick={() => {
                    setActiveKey(key);
                    soundEngine.playUiTick();
                    setTimeout(() => setActiveKey((curr) => (curr === key ? null : curr)), 260);
                  }}
                  style={{
                    color: isPopped ? accentColor : undefined,
                    transform: isPopped ? 'translateY(-6px) scale(1.12)' : 'translateY(0) scale(1)',
                    transition: 'transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), color 140ms ease',
                  }}
                  className="inline-block cursor-pointer select-none"
                >
                  {char}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </Component>
  );
}

// Sweeping solid highlighter bar behind verified metric spans
export function HighlightMarker({ children, color = '#FFD026', className = '' }) {
  const [active, setActive] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} className={`relative inline-block px-1 font-extrabold text-[#111111] ${className}`}>
      <span
        aria-hidden="true"
        style={{
          backgroundColor: color,
          transform: active ? 'scaleX(1)' : 'scaleX(0)',
          transformOrigin: 'left center',
          transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="absolute inset-0 -z-0 border border-[#111111] rounded-xs"
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
}

// Mechanical odometer roll-up for verified CV metrics
export function OdometerValue({ value = '', className = '' }) {
  const str = String(value);
  const [display, setDisplay] = useState(str);
  const ref = useRef(null);
  const played = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(str);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !played.current) {
            played.current = true;
            const start = performance.now();
            const duration = 700;

            const tick = (now) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              const next = str.replace(/\d+(\.\d+)?/g, (numStr) => {
                const decimals = (numStr.split('.')[1] || '').length;
                const target = parseFloat(numStr);
                const val = target * eased;
                return decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
              });
              setDisplay(next);
              if (t < 1) {
                requestAnimationFrame(tick);
              } else {
                setDisplay(str);
              }
            };
            requestAnimationFrame(tick);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [str]);

  return (
    <span ref={ref} aria-label={str} className={className}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
